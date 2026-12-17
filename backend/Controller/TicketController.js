import crypto from 'node:crypto';
import TicketModel from '../Model/TicketModel.js';
import SectorModel from '../Model/SectorModel.js';
import { UserModel } from '../Model/UserModel.js';
import { emitSecurityAudit } from '../Utils/auditQueue.js';
import { normalizeRole } from '../Middleware/rbacMiddleware.js';
import { createNotification, notifySectorAdmins } from '../Utils/notify.js';
import { getTicketMediaType } from '../config/ticketUpload.js';

const VALID_STATUSES = ['Open', 'In Progress', 'Resolved', 'Escalated'];
const VALID_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

function normalizeStatus(input) {
    if (!input) return null;
    const raw = String(input).trim().toUpperCase().replace(/_/g, ' ');
    if (raw === 'OPEN') return 'Open';
    if (raw === 'IN PROGRESS' || raw === 'IN-PROGRESS') return 'In Progress';
    if (raw === 'RESOLVED') return 'Resolved';
    if (raw === 'ESCALATED') return 'Escalated';
    return null;
}

function normalizePriority(input) {
    if (!input) return 'Medium';
    const raw = String(input).trim().toLowerCase();
    const match = VALID_PRIORITIES.find((p) => p.toLowerCase() === raw);
    return match || 'Medium';
}

/**
 * POST /api/tickets
 * Submit a new structured civic grievance ticket.
 */
export const createTicket = async (req, res, next) => {
    try {
        const { targetSectorID, sector, sectorName, title, description, location, priority } = req.body;
        const uploadedFiles = Array.isArray(req.files) ? req.files : [];
        const attachments = uploadedFiles.map((f) => ({
            url: `/uploads/tickets/${f.filename}`,
            mediaType: getTicketMediaType(f.mimetype, f.originalname),
            mimeType: f.mimetype || '',
            originalName: f.originalname || f.filename,
            size: f.size || 0,
        }));

        const cleanDescription = String(description || '').trim();
        if (!cleanDescription && attachments.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'A description or media attachment is required to submit a civic ticket.',
            });
        }
        const finalDescription = cleanDescription || 'Media / voice evidence attached.';

        // Resolve target sector by sectorID, _id, or name
        let resolvedSector = null;
        if (targetSectorID) {
            resolvedSector = await SectorModel.findOne({
                $or: [{ sectorID: targetSectorID }, { _id: targetSectorID.match(/^[0-9a-fA-F]{24}$/) ? targetSectorID : null }],
            });
        }
        if (!resolvedSector && (sectorName || sector)) {
            resolvedSector = await SectorModel.findOne({ name: sectorName || sector });
        }

        const finalSectorID = resolvedSector?.sectorID || targetSectorID || sectorName || sector;
        const finalSectorName = resolvedSector?.name || sectorName || sector;

        if (!finalSectorID || !finalSectorName) {
            return res.status(400).json({
                success: false,
                message: 'targetSectorID or sectorName is required.',
            });
        }

        const citizenId = req.user?.id || req.user?._id;
        if (!citizenId) {
            return res.status(401).json({
                success: false,
                message: 'Authenticated citizen account required to submit a ticket.',
            });
        }

        const trackingCode = `FIX-${new Date().getFullYear()}-${crypto.randomInt(10000, 99999)}`;

        const ticket = await TicketModel.create({
            ticketID: crypto.randomUUID(),
            trackingCode,
            citizenID: citizenId,
            citizenName: req.user?.userName || 'Bati Citizen',
            targetSectorID: String(finalSectorID),
            sectorName: finalSectorName,
            title: String(title || finalDescription.slice(0, 72)).trim(),
            description: finalDescription,
            location: String(location || 'Bati City').trim(),
            priority: normalizePriority(priority),
            attachments,
            status: 'Open',
        });

        emitSecurityAudit({
            eventType: 'TICKET_CREATED',
            severity: 'INFO',
            actorId: citizenId,
            actorRole: normalizeRole(req.user?.role),
            actorSector: finalSectorName,
            targetResource: '/api/tickets',
            targetId: ticket.ticketID,
            ipAddress: req.ip,
            message: `Civic ticket ${ticket.trackingCode} created for ${finalSectorName}.`,
        });

        const notifTitle = `New Ticket: ${ticket.title} (${ticket.trackingCode})`;
        const notifMsg = `${ticket.citizenName} submitted a ${ticket.priority} ticket to ${finalSectorName}${attachments.length > 0 ? ` with ${attachments.length} attachment(s)` : ''}.`;
        const notifUrl = `/dashboard?tab=tickets&ticketId=${encodeURIComponent(ticket.ticketID)}`;

        await notifySectorAdmins({
            sectorName: finalSectorName,
            sectorId: resolvedSector?._id || null,
            excludeUserId: citizenId,
            type: 'TICKET_STATUS',
            title: notifTitle,
            message: notifMsg,
            referenceId: ticket.ticketID,
            referenceUrl: notifUrl,
            actorName: ticket.citizenName,
        });

        // Also notify sector staff with ticket management permission (and superadmin if Mayor's Office)
        const staffOrSuperFilters = [
            {
                role: 'sector_staff',
                'permissions.canManageTickets': true,
                $or: [
                    ...(resolvedSector?._id ? [{ sectorId: resolvedSector._id }] : []),
                    ...(resolvedSector?.sectorID ? [{ sectorID: resolvedSector.sectorID }] : []),
                    { sector: finalSectorName },
                ],
            },
        ];
        if (String(finalSectorName).toLowerCase().includes('mayor')) {
            staffOrSuperFilters.push({ role: 'superadmin' });
        }
        const extraRecipients = await UserModel.find({
            isActive: { $ne: false },
            $or: staffOrSuperFilters,
        }).select('_id');

        await Promise.all(
            extraRecipients
                .filter((u) => String(u._id) !== String(citizenId))
                .map((u) =>
                    createNotification({
                        recipientId: u._id,
                        sectorId: resolvedSector?._id || null,
                        type: 'TICKET_STATUS',
                        title: notifTitle,
                        message: notifMsg,
                        referenceId: ticket.ticketID,
                        referenceUrl: notifUrl,
                        actorName: ticket.citizenName,
                    })
                )
        );

        return res.status(201).json({
            success: true,
            message: 'Civic ticket submitted successfully.',
            ticket,
        });
    } catch (err) {
        return next(err);
    }
};

/**
 * GET /api/tickets
 * Citizens see their own tickets; Sector Admins see their sector's tickets; Super Admin sees all.
 */
export const getTickets = async (req, res, next) => {
    try {
        const role = normalizeRole(req.user?.role);
        const query = {};

        if (role === 'CITIZEN') {
            query.citizenID = req.user.id || req.user._id;
        } else if (role === 'SECTOR_STAFF') {
            if (req.user?.permissions?.canManageTickets === true) {
                const orFilters = [];
                if (req.user?.sectorID) orFilters.push({ targetSectorID: String(req.user.sectorID) });
                if (req.user?.sector) orFilters.push({ sectorName: req.user.sector });
                if (orFilters.length === 0) {
                    query.citizenID = req.user.id || req.user._id;
                } else {
                    query.$or = orFilters;
                }
            } else {
                query.citizenID = req.user.id || req.user._id;
            }
        } else if (role === 'SECTOR_ADMIN') {
            const orFilters = [];
            if (req.user?.sectorID) orFilters.push({ targetSectorID: String(req.user.sectorID) });
            if (req.user?.sector) orFilters.push({ sectorName: req.user.sector });
            if (orFilters.length === 0) {
                return res.status(403).json({
                    success: false,
                    message: 'Sector Admin account has no assigned sector.',
                });
            }
            query.$or = orFilters;
        }

        if (req.query.status && VALID_STATUSES.includes(normalizeStatus(req.query.status))) {
            query.status = normalizeStatus(req.query.status);
        }
        if (req.query.priority && VALID_PRIORITIES.includes(normalizePriority(req.query.priority))) {
            query.priority = normalizePriority(req.query.priority);
        }

        const tickets = await TicketModel.find(query).sort({ createdAt: -1 }).lean();
        return res.status(200).json({
            success: true,
            count: tickets.length,
            tickets,
        });
    } catch (err) {
        return next(err);
    }
};

/**
 * GET /api/tickets/:id
 * Fetch a single ticket by UUID ticketID or Mongo _id, enforcing RBAC visibility.
 */
export const getTicketById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const ticket = await TicketModel.findOne({
            $or: [
                { ticketID: id },
                ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : []),
            ],
        });

        if (!ticket) {
            return res.status(404).json({ success: false, message: 'Ticket not found.' });
        }

        const role = normalizeRole(req.user?.role);
        if (role === 'CITIZEN' && String(ticket.citizenID) !== String(req.user?.id)) {
            return res.status(403).json({ success: false, message: 'Access denied.' });
        }
        if (role === 'SECTOR_STAFF') {
            const canManage = req.user?.permissions?.canManageTickets === true;
            const isOwner = String(ticket.citizenID) === String(req.user?.id);
            const sameSector =
                String(ticket.targetSectorID) === String(req.user?.sectorID) ||
                ticket.sectorName === req.user?.sector;
            if (!isOwner && (!canManage || !sameSector)) {
                return res.status(403).json({ success: false, message: 'Operation restricted to assigned sector.' });
            }
        }
        if (
            role === 'SECTOR_ADMIN' &&
            String(ticket.targetSectorID) !== String(req.user?.sectorID) &&
            ticket.sectorName !== req.user?.sector
        ) {
            return res.status(403).json({ success: false, message: 'Operation restricted to assigned sector.' });
        }

        return res.status(200).json({ success: true, ticket });
    } catch (err) {
        return next(err);
    }
};

/**
 * PATCH /api/tickets/:id
 * Explicit state transition endpoint.
 * Transitioning to 'Resolved' strictly requires a non-empty resolutionNote.
 */
export const updateTicketStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status, priority, resolutionNote } = req.body;

        const ticket = await TicketModel.findOne({
            $or: [
                { ticketID: id },
                ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : []),
            ],
        });

        if (!ticket) {
            return res.status(404).json({ success: false, message: 'Ticket not found.' });
        }

        const role = normalizeRole(req.user?.role);
        if (role === 'CITIZEN') {
            return res.status(403).json({
                success: false,
                message: 'Access denied: Only authorized Sector Personnel or Super Admin can transition ticket state.',
            });
        }

        if (role === 'SECTOR_STAFF' && req.user?.permissions?.canManageTickets !== true) {
            return res.status(403).json({
                success: false,
                message: 'Access denied: Ticket management delegation permission is required.',
            });
        }

        if (
            (role === 'SECTOR_ADMIN' || role === 'SECTOR_STAFF') &&
            String(ticket.targetSectorID) !== String(req.user?.sectorID) &&
            ticket.sectorName !== req.user?.sector
        ) {
            emitSecurityAudit({
                eventType: 'PERMISSION_ESCALATION',
                severity: 'CRITICAL',
                actorId: req.user?.id,
                actorRole: role,
                actorSector: req.user?.sector || req.user?.sectorID,
                targetResource: `/api/tickets/${id}`,
                targetId: ticket.ticketID,
                ipAddress: req.ip,
                message: `Sector Admin attempted cross-sector ticket update on ${ticket.sectorName}.`,
            });
            return res.status(403).json({
                success: false,
                message: 'Operation restricted to assigned sector.',
            });
        }

        const nextStatus = status ? normalizeStatus(status) : ticket.status;
        if (status && !nextStatus) {
            return res.status(400).json({
                success: false,
                message: `Invalid status. Allowed values: ${VALID_STATUSES.join(', ')}`,
            });
        }

        if (nextStatus === 'Resolved') {
            const note = String(resolutionNote || '').trim();
            if (!note) {
                return res.status(400).json({
                    success: false,
                    message: 'Transitioning a ticket to Resolved requires a non-empty resolutionNote.',
                });
            }
            ticket.resolutionNote = note;
            ticket.resolvedBy = req.user?.id || null;
            ticket.resolvedAt = new Date();
        } else if (resolutionNote !== undefined) {
            ticket.resolutionNote = String(resolutionNote).trim();
        }

        const previousStatus = ticket.status;
        ticket.status = nextStatus;
        if (priority) {
            ticket.priority = normalizePriority(priority);
        }

        await ticket.save();

        emitSecurityAudit({
            eventType: 'TICKET_TRANSITION',
            severity: nextStatus === 'Escalated' ? 'WARN' : 'INFO',
            actorId: req.user?.id,
            actorRole: role,
            actorSector: req.user?.sector || ticket.sectorName,
            targetResource: `/api/tickets/${ticket.ticketID}`,
            targetId: ticket.ticketID,
            ipAddress: req.ip,
            message: `Ticket ${ticket.trackingCode} transitioned from ${previousStatus} to ${nextStatus}${role === 'SECTOR_STAFF' ? ` by Staff (${req.user?.userName})` : ''}.`,
            metadata:
                role === 'SECTOR_STAFF'
                    ? {
                          workerId: req.user?.id,
                          workerName: req.user?.userName || '',
                          parentSectorId: req.user?.sectorId || req.user?.sectorID || '',
                          parentSectorName: ticket.sectorName,
                      }
                    : {},
        });

        // Notify citizen when ticket status changes (especially In Progress / Resolved)
        if (ticket.citizenID && previousStatus !== nextStatus) {
            await createNotification({
                recipientId: ticket.citizenID,
                sectorId: req.user?.sectorId || null,
                type: 'TICKET_STATUS',
                title: `Ticket ${ticket.trackingCode}: ${nextStatus}`,
                message:
                    nextStatus === 'Resolved'
                        ? `${ticket.sectorName} resolved your civic ticket: "${ticket.title}".`
                        : `${ticket.sectorName} updated your ticket status to "${nextStatus}".`,
                referenceId: ticket.ticketID,
                referenceUrl: `/tickets?ticketId=${encodeURIComponent(ticket.ticketID)}`,
                actorName: req.user?.userName || ticket.sectorName,
            });
        }

        return res.status(200).json({
            success: true,
            message: `Ticket transitioned to ${nextStatus}.`,
            ticket,
        });
    } catch (err) {
        return next(err);
    }
};
