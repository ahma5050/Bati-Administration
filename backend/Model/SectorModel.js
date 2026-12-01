import mongoose from 'mongoose';
import crypto from 'node:crypto';

const sectorSchema = new mongoose.Schema(
    {
        sectorID: {
            type: String,
            default: () => crypto.randomUUID(),
            unique: true,
            index: true,
        },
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
        sectorHeadUserID: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'UserModel',
            default: null,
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
        },
        profilePic: {
            type: String,
            default: '',
            trim: true
        },
        profileImage: {
            type: String,
            default: '',
            trim: true
        },
        operatingHours: {
            start: {
                type: String,
                default: '08:00',
                trim: true
            },
            end: {
                type: String,
                default: '17:00',
                trim: true
            },
            days: {
                type: [String],
                default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
            },
            timezone: {
                type: String,
                default: 'Africa/Addis_Ababa',
                trim: true
            }
        }
    }, 
    { timestamps: true }
);

const SectorModel = mongoose.model('Sector', sectorSchema);

export default SectorModel;
