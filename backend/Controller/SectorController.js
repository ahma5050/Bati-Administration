import SectorModel from '../Model/SectorModel.js';

const MAX_ADMIN_SECTORS = 20;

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

        const newSector = new SectorModel({
            name,
            code,
            headName,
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
        const sectors = await SectorModel.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            sectors,
        });
    } catch (error) {
        next(error);
    }
};

// Update Sector Office
export const updateSector = async (req, res, next) => {
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied: Admins only.' });
    }

    try {
        const sectorId = req.params.id;
        const { name, code, headName, email, phone, location, description } = req.body;
        const updatePayload = {
            name,
            code,
            headName,
            email,
            phone,
            location,
            description,
        };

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

        if (!updatedSector) {
            return res.status(404).json({ success: false, message: 'Sector office not found.' });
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
