import SectorModel from '../Model/SectorModel.js';
import { UserModel } from '../Model/UserModel.js';
import { emitSecurityAudit } from '../Utils/auditQueue.js';
import { seedSectorsIfEmpty } from '../Utils/seedSectors.js';

const MAX_ADMIN_SECTORS = 20;

const normalizePersonName = (value) =>
    String(value || '').trim().replace(/\s+/g, ' ').toLowerCase();

const isPlaceholderHeadName = (value) => {
    const norm = normalizePersonName(value);
    return !norm || norm === 'sector director' || norm === 'unassigned';
};

const DEFAULT_OPERATING_HOURS = {
    start: '08:00',
    end: '17:00',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    timezone: 'Africa/Addis_Ababa',
};

const extractUploadedImagePath = (req) => {
    const file =
        req.file ||
        req.files?.profileImage?.[0] ||
        req.files?.profilePic?.[0] ||
        null;
    return file ? `/uploads/${file.filename}` : '';
};

const parseOperatingHours = (raw) => {
    if (!raw) return null;
    let parsed = raw;
    if (typeof raw === 'string') {
        try {
            parsed = JSON.parse(raw);
        } catch {
            return null;
        }
    }
    if (typeof parsed !== 'object' || parsed === null) return null;

    const days = Array.isArray(parsed.days)
        ? parsed.days.map((d) => String(d).trim()).filter(Boolean)
        : DEFAULT_OPERATING_HOURS.days;

    return {
        start: typeof parsed.start === 'string' && parsed.start.trim() ? parsed.start.trim() : DEFAULT_OPERATING_HOURS.start,
        end: typeof parsed.end === 'string' && parsed.end.trim() ? parsed.end.trim() : DEFAULT_OPERATING_HOURS.end,
        days: days.length > 0 ? days : DEFAULT_OPERATING_HOURS.days,
        timezone: typeof parsed.timezone === 'string' && parsed.timezone.trim() ? parsed.timezone.trim() : DEFAULT_OPERATING_HOURS.timezone,
    };
};

// Create New Sector Office
export const createSector = async (req, res, next) => {
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied: Admins only.' });
    }

    try {
        const sectorCount = await SectorModel.countDocuments();
        if (sectorCount >= MAX_ADMIN_SECTORS) {
            return res.status(400).json({
                success: false,
                message: `Maximum limit of ${MAX_ADMIN_SECTORS} dynamic administrative sectors reached.`,
            });
        }

        const { name, code, headName, email, phone, location, description } = req.body;
        const uploadedPath = extractUploadedImagePath(req);
        const resolvedImage = uploadedPath || req.body.profileImage || req.body.profilePic || '';
        const operatingHours = parseOperatingHours(req.body.operatingHours) || DEFAULT_OPERATING_HOURS;

        const existingSector = await SectorModel.findOne({
            $or: [{ name }, { code }]
        });

        if (existingSector) {
            return res.status(400).json({
                success: false,
                message: 'A sector office with this name or code already exists.'
            });
        }

        const assignedAdmin = await UserModel.findOne({
            role: 'admin',
            sector: name,
        }).lean();

        let resolvedHeadName = headName;
        let resolvedHeadUserId = null;

        if (assignedAdmin) {
            if (!isPlaceholderHeadName(headName) && normalizePersonName(headName) !== normalizePersonName(assignedAdmin.userName)) {
                return res.status(409).json({
                    success: false,
                    message: `Sector Head and Sector Admin must be the same person. Assigned Sector Admin for "${name}" is "${assignedAdmin.userName}", which does not match "${headName}".`,
                });
            }
            resolvedHeadName = assignedAdmin.userName;
            resolvedHeadUserId = assignedAdmin._id;
        }

        const newSector = new SectorModel({
            name,
            code,
            sectorHeadUserID: resolvedHeadUserId,
            headName: resolvedHeadName,
            email,
            phone,
            location,
            description,
            profilePic: resolvedImage,
            profileImage: resolvedImage,
            operatingHours,
        });

        await newSector.save();

        res.status(201).json({
            success: true,
            message: 'Sector office created successfully.',
            sector: newSector,
        });
    } catch (error) {
        next(error);
    }
};

// Get All Sector Offices
export const getSectors = async (req, res, next) => {
    try {
        const [sectors, sectorAdmins] = await Promise.all([
            SectorModel.find().sort({ createdAt: -1 }).lean(),
            UserModel.find({ role: 'admin' })
                .select('_id userName email sector sectorId sectorID')
                .lean(),
        ]);

        const enrichedSectors = sectors.map((sec) => {
            const secNameNorm = String(sec.name || '').trim().toLowerCase();
            const matchedAdmin = sectorAdmins.find(
                (adm) =>
                    (sec.sectorHeadUserID && String(adm._id) === String(sec.sectorHeadUserID)) ||
                    (adm.sectorId && String(adm.sectorId) === String(sec._id)) ||
                    (adm.sectorID && sec.sectorID && String(adm.sectorID) === String(sec.sectorID)) ||
                    (adm.sector && String(adm.sector).trim().toLowerCase() === secNameNorm)
            );
            return {
                ...sec,
                assignedAdmin: matchedAdmin
                    ? { _id: matchedAdmin._id, userName: matchedAdmin.userName, email: matchedAdmin.email }
                    : null,
            };
        });

        res.status(200).json({
            success: true,
            sectors: enrichedSectors,
        });
    } catch (error) {
        next(error);
    }
};

// Restore / Seed Missing Official 20 Sectors (Super Admin Only)
export const seedDefaultSectors = async (req, res, next) => {
    if (req.user.role !== 'superadmin') {
        return res.status(403).json({ success: false, message: 'Unauthorized: Super Admin only.' });
    }
    try {
        await seedSectorsIfEmpty();
        const sectors = await SectorModel.find().sort({ createdAt: -1 }).lean();
        return res.status(200).json({
            success: true,
            message: `Sector registry synced (${sectors.length} official sectors available).`,
            sectors,
        });
    } catch (error) {
        return next(error);
    }
};

// Helper: Invalidate active sessions for sector personnel when sector is suspended
async function cascadeSectorSuspension(sectorDoc, actor) {
    if (!sectorDoc) return;
    const scopeFilters = [{ sectorId: sectorDoc._id }];
    if (sectorDoc.sectorID) scopeFilters.push({ sectorID: sectorDoc.sectorID });
    if (sectorDoc.name) scopeFilters.push({ sector: sectorDoc.name });

    await UserModel.updateMany(
        {
            role: { $in: ['admin', 'sector_staff'] },
            $or: scopeFilters,
        },
        {
            $inc: { tokenVersion: 1 },
        }
    );

    emitSecurityAudit({
        eventType: 'SECTOR_SUSPENDED',
        severity: 'CRITICAL',
        actorId: actor?.id,
        actorRole: actor?.role || 'SUPER_ADMIN',
        actorSector: sectorDoc.name,
        targetResource: `/baseApi/SectorRouter/status/${sectorDoc._id}`,
        targetId: sectorDoc.sectorID || String(sectorDoc._id),
        message: `Sector "${sectorDoc.name}" suspended; all admin & staff sessions invalidated immediately.`,
    });
}

// Update Sector Office
export const updateSector = async (req, res, next) => {
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied: Sector Administrators or Super Admin only.' });
    }

    try {
        const sectorId = req.params.id;
        const existingSector = await SectorModel.findById(sectorId);
        if (!existingSector) {
            return res.status(404).json({ success: false, message: 'Sector office not found.' });
        }

        const isSuperAdmin = req.user.role === 'superadmin';
        if (!isSuperAdmin) {
            const matchesId =
                req.user?.sectorId && String(req.user.sectorId) === String(existingSector._id);
            const matchesUuid =
                req.user?.sectorID && String(req.user.sectorID) === String(existingSector.sectorID);
            const matchesName =
                req.user?.sector &&
                String(req.user.sector).trim().toLowerCase() ===
                    String(existingSector.name).trim().toLowerCase();

            if (!matchesId && !matchesUuid && !matchesName) {
                return res.status(403).json({
                    success: false,
                    message: 'Operation restricted to your assigned municipal sector.',
                });
            }
        }

        const { name, code, headName, email, phone, location, description, status } = req.body;
        const updatePayload = {};

        const assignedAdmin = await UserModel.findOne({
            role: 'admin',
            $or: [
                { sectorId: existingSector._id },
                ...(existingSector.sectorID ? [{ sectorID: existingSector.sectorID }] : []),
                { sector: existingSector.name },
            ],
        }).lean();

        // Core bureau name, code, and status can only be mutated by Super Admin
        if (isSuperAdmin) {
            if (name !== undefined && String(name).trim()) updatePayload.name = String(name).trim();
            if (code !== undefined && String(code).trim()) updatePayload.code = String(code).trim().toUpperCase();
            if (status && ['active', 'inactive'].includes(status)) {
                updatePayload.status = status;
            }
        }

        if (headName !== undefined) {
            const trimmedHead = String(headName).trim();
            if (assignedAdmin) {
                if (
                    !trimmedHead ||
                    isPlaceholderHeadName(trimmedHead) ||
                    normalizePersonName(trimmedHead) !== normalizePersonName(assignedAdmin.userName)
                ) {
                    return res.status(409).json({
                        success: false,
                        message: `Sector Head and Sector Admin must be the same person. The assigned Sector Admin for "${existingSector.name}" is "${assignedAdmin.userName}", which does not match "${trimmedHead || 'empty'}".`,
                    });
                }
                updatePayload.headName = assignedAdmin.userName;
                updatePayload.sectorHeadUserID = assignedAdmin._id;
            } else {
                updatePayload.headName = trimmedHead;
            }
        }
        if (email !== undefined) updatePayload.email = String(email).trim().toLowerCase();
        if (phone !== undefined) updatePayload.phone = String(phone).trim();
        if (location !== undefined) updatePayload.location = String(location).trim();
        if (description !== undefined) updatePayload.description = String(description).trim();

        const uploadedPath = extractUploadedImagePath(req);
        if (uploadedPath) {
            updatePayload.profileImage = uploadedPath;
            updatePayload.profilePic = uploadedPath;
        } else if (typeof req.body.profileImage === 'string' && req.body.profileImage.trim()) {
            updatePayload.profileImage = req.body.profileImage.trim();
            updatePayload.profilePic = req.body.profileImage.trim();
        }

        const parsedHours = parseOperatingHours(req.body.operatingHours);
        if (parsedHours) {
            updatePayload.operatingHours = parsedHours;
        }

        const updatedSector = await SectorModel.findByIdAndUpdate(
            sectorId,
            {
                $set: updatePayload,
            },
            { returnDocument: 'after' }
        );

        if (
            isSuperAdmin &&
            updatePayload.status === 'inactive' &&
            existingSector.status !== 'inactive'
        ) {
            await cascadeSectorSuspension(updatedSector, req.user);
        }

        res.status(200).json({
            success: true,
            message: 'Sector office updated successfully.',
            sector: updatedSector,
        });
    } catch (error) {
        next(error);
    }
};

// Toggle Sector Active / Suspended Status (Super Admin Safety Switch + Session Cascade)
export const toggleSectorStatus = async (req, res, next) => {
    if (req.user.role !== 'superadmin') {
        return res.status(403).json({ success: false, message: 'Unauthorized: Super Admin only.' });
    }

    try {
        const sectorDoc = await SectorModel.findById(req.params.id);
        if (!sectorDoc) {
            return res.status(404).json({ success: false, message: 'Sector office not found.' });
        }

        const requestedStatus =
            req.body?.status && ['active', 'inactive'].includes(req.body.status)
                ? req.body.status
                : sectorDoc.status === 'inactive'
                  ? 'active'
                  : 'inactive';

        sectorDoc.status = requestedStatus;
        await sectorDoc.save();

        if (requestedStatus === 'inactive') {
            await cascadeSectorSuspension(sectorDoc, req.user);
        } else {
            emitSecurityAudit({
                eventType: 'SECTOR_UPDATED',
                severity: 'INFO',
                actorId: req.user?.id,
                actorRole: 'SUPER_ADMIN',
                actorSector: sectorDoc.name,
                targetResource: `/baseApi/SectorRouter/status/${sectorDoc._id}`,
                targetId: sectorDoc.sectorID || String(sectorDoc._id),
                message: `Sector "${sectorDoc.name}" reactivated by Super Admin.`,
            });
        }

        return res.status(200).json({
            success: true,
            message:
                requestedStatus === 'inactive'
                    ? `Sector "${sectorDoc.name}" suspended and staff/admin sessions revoked.`
                    : `Sector "${sectorDoc.name}" reactivated.`,
            sector: sectorDoc,
        });
    } catch (error) {
        return next(error);
    }
};

// Delete Sector Office
export const deleteSector = async (req, res, next) => {
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied: Admins only.' });
    }

    try {
        const sectorId = req.params.id;
        const deletedSector = await SectorModel.findByIdAndDelete(sectorId);

        if (!deletedSector) {
            return res.status(404).json({ success: false, message: 'Sector office not found.' });
        }

        res.status(200).json({
            success: true,
            message: 'Sector office permanently deleted.',
        });
    } catch (error) {
        next(error);
    }
};
