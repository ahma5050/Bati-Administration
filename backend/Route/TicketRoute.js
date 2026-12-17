import express from 'express';
import {
    createTicket,
    getTickets,
    getTicketById,
    updateTicketStatus,
} from '../Controller/TicketController.js';
import { verifyToken } from '../Utils/veriyUser.js';
import { requireRole } from '../Middleware/rbacMiddleware.js';
import { ticketAndRepostRateLimiter } from '../config/security.js';
import { ticketMediaUpload } from '../config/ticketUpload.js';

import TicketModel from '../Model/TicketModel.js';
import mongoose from 'mongoose';

const resolveTicketSector = async (req) => {
    const { id } = req.params;
    const ticket = await TicketModel.findOne({
        $or: [
            { ticketID: id },
            ...(mongoose.isValidObjectId(id) ? [{ _id: id }] : []),
        ],
    }).select('targetSectorID sectorName');
    return ticket ? { sectorID: ticket.targetSectorID, sector: ticket.sectorName } : null;
};

const TicketRouter = express.Router();

TicketRouter.post(
    '/',
    ticketAndRepostRateLimiter,
    verifyToken,
    requireRole(['CITIZEN', 'SECTOR_STAFF', 'SECTOR_ADMIN', 'SUPER_ADMIN'], { enforceSectorMatch: false }),
    ticketMediaUpload.array('attachments', 5),
    createTicket
);
TicketRouter.get('/', verifyToken, requireRole(['CITIZEN', 'SECTOR_STAFF', 'SECTOR_ADMIN', 'SUPER_ADMIN'], { enforceSectorMatch: false }), getTickets);
TicketRouter.get('/:id', verifyToken, requireRole(['CITIZEN', 'SECTOR_STAFF', 'SECTOR_ADMIN', 'SUPER_ADMIN'], { enforceSectorMatch: false }), getTicketById);
TicketRouter.patch(
    '/:id',
    verifyToken,
    requireRole(['SECTOR_ADMIN', 'SUPER_ADMIN', 'SECTOR_STAFF'], {
        requiredPermission: 'canManageTickets',
        resolveResourceSector: resolveTicketSector,
    }),
    updateTicketStatus
);

export default TicketRouter;
