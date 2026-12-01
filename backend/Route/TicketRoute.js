import express from 'express';
import {
    createTicket,
    getTickets,
    getTicketById,
    updateTicketStatus,
} from '../Controller/TicketController.js';
import { verifyToken } from '../Utils/veriyUser.js';
import { requireRole } from '../Middleware/rbacMiddleware.js';

const TicketRouter = express.Router();

TicketRouter.post('/', verifyToken, requireRole(['CITIZEN', 'SECTOR_ADMIN', 'SUPER_ADMIN'], { enforceSectorMatch: false }), createTicket);
TicketRouter.get('/', verifyToken, requireRole(['CITIZEN', 'SECTOR_ADMIN', 'SUPER_ADMIN'], { enforceSectorMatch: false }), getTickets);
TicketRouter.get('/:id', verifyToken, requireRole(['CITIZEN', 'SECTOR_ADMIN', 'SUPER_ADMIN'], { enforceSectorMatch: false }), getTicketById);
TicketRouter.patch('/:id', verifyToken, requireRole(['SECTOR_ADMIN', 'SUPER_ADMIN']), updateTicketStatus);

export default TicketRouter;
