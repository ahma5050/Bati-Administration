import CivicRequest from '../Model/CivicRequestModel.js';

const generateTrackingId = (type) => {
    const prefix = type === 'incident' ? 'BATI-EMG' : 'BATI-INQ';
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const year = new Date().getFullYear();
    return `${prefix}-${year}-${randomNum}`;
};

// 1. Submit Citizen Message / Inquiry OR Report Emergency Incident
export const createCivicRequest = async (req, res, next) => {
    try {
        const {
            type,
            sector,
            title,
            description,
            location,
            severity,
            citizenName,
            citizenEmail,
            citizenPhone,
        } = req.body;

        if (!sector || !title || !description) {
            return res.status(400).json({
                success: false,
                message: 'Sector, title, and detailed description are required.',
            });
        }

        const trackingId = generateTrackingId(type);

        const newRequest = new CivicRequest({
            trackingId,
            type: type || 'inquiry',
            sector,
            title,
            description,
            location: location || 'Bati City',
            severity: severity || (type === 'incident' ? 'high' : 'medium'),
            citizenName: citizenName || req.user?.userName || 'Resident',
            citizenEmail: citizenEmail || req.user?.email || '',
            citizenPhone: citizenPhone || '',
            userId: req.user?.id || null,
        });

        const saved = await newRequest.save();

        return res.status(201).json({
            success: true,
            message: type === 'incident' 
                ? 'Emergency incident reported to Bati Dispatch & Sector Command.' 
                : 'Citizen inquiry successfully transmitted to sector administrator.',
            trackingId,
            request: saved,
        });
    } catch (err) {
        console.error('Civic request creation error:', err);
        return res.status(500).json({ success: false, message: err.message });
    }
};

// 2. Track Request by Unique Tracking Code (Public for all Citizens)
export const trackRequest = async (req, res, next) => {
    try {
        const { trackingId } = req.params;
        if (!trackingId) {
            return res.status(400).json({ success: false, message: 'Tracking code is required.' });
        }

        const request = await CivicRequest.findOne({ 
            trackingId: trackingId.trim().toUpperCase() 
        });

        if (!request) {
            return res.status(404).json({
                success: false,
                message: `No record found for tracking ID "${trackingId}". Please verify the reference code.`,
            });
        }

        return res.status(200).json({
            success: true,
            request,
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

// 3. Get Sector Inquiries & Incidents (RBAC Protected for Admins)
export const getAdminRequests = async (req, res, next) => {
    try {
        const isSuperAdmin = req.user?.role === 'superadmin';
        const userSector = req.user?.sector;

        let query = {};

        // Sector Admin only sees requests assigned to their sector
        if (!isSuperAdmin) {
            if (!userSector) {
                return res.status(403).json({ success: false, message: 'No municipal sector assigned.' });
            }
            query.sector = userSector;
        }

        const requests = await CivicRequest.find(query).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: requests.length,
            requests,
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

// 4. Update Request Status & Official Resolution Note
export const updateRequestStatus = async (req, res, next) => {
    try {
        const { requestId } = req.params;
        const { status, officialResponse } = req.body;

        const request = await CivicRequest.findById(requestId);
        if (!request) {
            return res.status(404).json({ success: false, message: 'Civic record not found.' });
        }

        const isSuperAdmin = req.user?.role === 'superadmin';
        const isSectorAdmin = req.user?.role === 'admin' && req.user?.sector === request.sector;

        if (!isSuperAdmin && !isSectorAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized: You do not manage this sector.',
            });
        }

        if (status) request.status = status;
        if (officialResponse !== undefined) {
            request.officialResponse = officialResponse;
            request.respondedBy = req.user?.userName || 'Sector Officer';
        }
        if (status === 'resolved') {
            request.resolvedAt = new Date();
        }

        await request.save();

        return res.status(200).json({
            success: true,
            message: 'Status and official resolution updated.',
            request,
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

// 5. Get Active Emergency / Accident Incidents (Public alert ticker)
export const getActiveIncidents = async (req, res, next) => {
    try {
        const incidents = await CivicRequest.find({
            type: 'incident',
            status: { $in: ['pending', 'in-progress'] },
        }).sort({ createdAt: -1 }).limit(5);

        return res.status(200).json({
            success: true,
            incidents,
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};
