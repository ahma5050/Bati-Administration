import express from 'express';
import {
    getSectors,
    createSector,
    updateSector,
    deleteSector
} from '../Controller/SectorController.js';
import { verifyToken } from '../Utils/veriyUser.js';

const SectorRoute = express.Router();

// Public endpoint: citizens and guests need to see the 20 municipal sectors
SectorRoute.get('/getsectors', getSectors);

// Restricted administrative endpoints (Superadmin / Admin)
SectorRoute.post('/create', verifyToken, createSector);
SectorRoute.put('/update/:id', verifyToken, updateSector);
SectorRoute.delete('/delete/:id', verifyToken, deleteSector);

export default SectorRoute;
