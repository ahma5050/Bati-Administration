// backend/seed.js
import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';
import { UserModel } from './Model/UserModel.js';
import SectorModel from './Model/SectorModel.js';
import { OFFICIAL_20_SECTORS } from './Utils/seedSectors.js';
import dotenv from 'dotenv';

dotenv.config();

const seedAll = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MOGO_URL);
        console.log('Connected to MongoDB successfully.');

        // 1. Seed / verify Master Superadmin (Kentiba Office)
        const superadminEmail = process.env.ADMIN_EMAIL || 'tekisha5050@gmail.com';
        const existingAdmin = await UserModel.findOne({ email: superadminEmail });
        if (!existingAdmin) {
            const hashedPassword = bcryptjs.hashSync(process.env.ADMIN_PASSWORD || 'BatiAdmin2026!', 10);
            const superAdmin = new UserModel({
                userName: process.env.ADMIN_NAME || 'Kentiba Master',
                email: superadminEmail,
                password: hashedPassword,
                role: 'superadmin',
                sector: 'Office of the Mayor (Kentiba Office)',
                status: 'approved',
                termsAccepted: true
            });
            await superAdmin.save();
            console.log('🚀 Master Kentiba Superadmin created successfully!');
        } else {
            existingAdmin.role = 'superadmin';
            existingAdmin.sector = 'Office of the Mayor (Kentiba Office)';
            await existingAdmin.save();
            console.log('✅ Superadmin account verified!');
        }

        // 2. Seed all 20 official sectors
        console.log('Seeding 20 official municipal sectors...');
        for (const sec of OFFICIAL_20_SECTORS) {
            await SectorModel.updateOne(
                { code: sec.code },
                { $set: sec },
                { upsert: true }
            );
        }
        console.log('✅ All 20 official Bati sectors populated successfully!');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error in seed script:', error);
        process.exit(1);
    }
};

seedAll();
