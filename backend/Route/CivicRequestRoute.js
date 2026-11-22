import express from 'express';
import {
    createCivicRequest,
    getAdminRequests,
    trackRequest,
    updateRequestStatus,
    getActiveIncidents,
} from '../Controller/CivicRequestController.js';
import { verifyToken } from '../Utils/veriyUser.js';

const civicRequestRouter = express.Router();

// Public citizen endpoints
civicRequestRouter.post('/submit', createCivicRequest);
civicRequestRouter.get('/track/:trackingId', trackRequest);
civicRequestRouter.get('/incidents/active', getActiveIncidents);

// Protected Sector Admin / Kentiba endpoints
civicRequestRouter.get('/admin/all', verifyToken, getAdminRequests);
civicRequestRouter.put('/admin/update/:requestId', verifyToken, updateRequestStatus);

export default civicRequestRouter;
