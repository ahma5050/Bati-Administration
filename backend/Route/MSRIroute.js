import express from 'express';
import {
    submitSectorRating,
    getSectorLeaderboard,
    getSectorRatings,
    moderateRating,
    getMSRIConfig,
    updateMSRIConfig,
} from '../Controller/MSRIController.js';
import { verifyToken } from '../Utils/veriyUser.js';
import { requireRole } from '../Middleware/rbacMiddleware.js';

const MSRIRouter = express.Router();

MSRIRouter.get('/leaderboard', getSectorLeaderboard);
MSRIRouter.get('/ratings', getSectorRatings);
MSRIRouter.post('/rate', verifyToken, requireRole(['CITIZEN', 'SECTOR_ADMIN', 'SUPER_ADMIN'], { enforceSectorMatch: false }), submitSectorRating);

// Super Admin supervisory controls
MSRIRouter.patch('/moderate/:ratingId', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), moderateRating);
MSRIRouter.get('/config', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), getMSRIConfig);
MSRIRouter.put('/config', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), updateMSRIConfig);

export default MSRIRouter;
