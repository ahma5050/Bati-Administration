import express from 'express';
import {
    listSectorStaff,
    registerSectorStaff,
    updateWorkerPermissions,
    toggleWorkerStatus,
    deleteSectorStaff,
} from '../Controller/sectorStaffController.js';
import { verifyToken } from '../Utils/veriyUser.js';
import { requireRole } from '../Middleware/rbacMiddleware.js';

const SectorStaffRoute = express.Router();

// Hard security boundary: ONLY Sector Admins and Super Admins may access staff management.
// sector_staff and citizen accounts are blocked at middleware level.
SectorStaffRoute.use(
    verifyToken,
    requireRole(['SECTOR_ADMIN', 'SUPER_ADMIN'], { enforceSectorMatch: false })
);

SectorStaffRoute.get('/', listSectorStaff);
SectorStaffRoute.post('/', registerSectorStaff);
SectorStaffRoute.patch('/:id/permissions', updateWorkerPermissions);
SectorStaffRoute.patch('/:id/status', toggleWorkerStatus);
SectorStaffRoute.delete('/:id', deleteSectorStaff);

export default SectorStaffRoute;
