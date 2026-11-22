import SectorModel from '../Model/SectorModel.js';


// 2. Create New Sector Office
export const createSector = async (req, res, next) => {
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied: Admins only.' });
    }

    try {
        const { name, code, headName, email, phone, location, description } = req.body;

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

// 1. Get All Sector Offices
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

// 3. Update Sector Office
export const updateSector = async (req, res, next) => {
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied: Admins only.' });
    }

    try {
        const sectorId = req.params.id;
        const { name, code, headName, email, phone, location, description } = req.body;

        const updatedSector = await SectorModel.findByIdAndUpdate(
            sectorId,
            {
                $set: {
                    name,
                    code,
                    headName,
                    email,
                    phone,
                    location,
                    description,
                },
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

// 4. Delete Sector Office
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