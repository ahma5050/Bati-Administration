import express from 'express';
import {
    getSectors,
    createSector,
    updateSector,
    toggleSectorStatus,
    seedDefaultSectors,
    deleteSector
} from '../Controller/SectorController.js';
import { verifyToken } from '../Utils/veriyUser.js';
import { requireRole } from '../Middleware/rbacMiddleware.js';
import { upload } from '../Middleware/upload.js';

const SectorRoute = express.Router();

// Public endpoint: citizens and guests need to see the 20 municipal sectors
SectorRoute.get('/getsectors', getSectors);

const sectorImageUpload = upload.fields([
    { name: 'profileImage', maxCount: 1 },
    { name: 'profilePic', maxCount: 1 },
]);

// Restricted administrative endpoints (Superadmin / Admin with RBAC)
SectorRoute.post('/create', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), sectorImageUpload, createSector);
SectorRoute.post('/seed-defaults', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), seedDefaultSectors);
SectorRoute.put('/update/:id', verifyToken, requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN'], { enforceSectorMatch: false }), sectorImageUpload, updateSector);
SectorRoute.patch('/status/:id', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), toggleSectorStatus);
SectorRoute.delete('/delete/:id', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), deleteSector);

export default SectorRoute;
