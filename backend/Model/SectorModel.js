import mongoose from 'mongoose';

const sectorSchema = new mongoose.Schema(
    {
        name: { 
            type: String, 
            required: true, 
            unique: true, 
            trim: true 
        },
        code: { 
            type: String, 
            required: true, 
            unique: true, 
            uppercase: true, 
            trim: true 
        },
        headName: { 
            type: String, 
            default: 'Sector Director',
            trim: true 
        },
        email: { 
            type: String, 
            trim: true,
            lowercase: true,
            default: ''
        },
        phone: { 
            type: String, 
            trim: true,
            default: '+251 33 666 0100'
        },
        location: { 
            type: String, 
            trim: true,
            default: 'Bati Municipal Administrative Complex'
        },
        description: { 
            type: String, 
            trim: true,
            default: ''
        },
        category: {
            type: String,
            default: 'Public Administration'
        },
        status: {
            type: String,
            enum: ['active', 'inactive'],
            default: 'active'
        }
    }, 
    { timestamps: true }
);

const SectorModel = mongoose.model('Sector', sectorSchema);

export default SectorModel;
