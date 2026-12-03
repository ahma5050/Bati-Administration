import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';
import { UserModel } from '../Model/UserModel.js';
import { seedSectorsIfEmpty } from '../Utils/seedSectors.js';

const seedSuperAdmin = async () => {
    try {
        const existingAdmin = await UserModel.findOne({ role: 'superadmin' });
        if (existingAdmin) return;

        const rawAdminPassword =
            process.env.ADMIN_PASSWORD ||
            (process.env.NODE_ENV === 'production' ? '' : 'BatiAdmin2026!');

        if (!rawAdminPassword) {
            console.warn(
                'Skipping default superadmin seed in production: set ADMIN_PASSWORD in environment variables to initialize master admin.'
            );
            return;
        }

        const hashedPassword = bcryptjs.hashSync(rawAdminPassword, 10);

        const superAdmin = new UserModel({
            userName: process.env.ADMIN_NAME || 'Kentiba Master',
            email: process.env.ADMIN_EMAIL || 'tekisha5050@gmail.com',
            password: hashedPassword,
            role: 'superadmin',
            sector: 'Office of the Mayor (Kentiba Office)',
            status: 'approved',
            termsAccepted: true
        });

        await superAdmin.save();
        console.log('🚀 Default Kentiba Superadmin account initialized successfully.');
    } catch (error) {
        console.error('Failed to auto-seed superadmin:', error.message);
    }
};

export const DBconnection = async () => {
    const mongoUri =
        process.env.MOGO_URL || process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!mongoUri) {
        const msg =
            'Database connection string missing: set MOGO_URL, MONGO_URI, or MONGODB_URI.';
        console.error(msg);
        throw new Error(msg);
    }

    try {
        const conn = await mongoose.connect(mongoUri);
        console.log(`MongoDB connected cleanly on host ${conn.connection.host}`);

        // 1. Auto-check and seed master Superadmin upon connection
        await seedSuperAdmin();

        // 2. Auto-seed 20 official sectors for Bati City Administration
        await seedSectorsIfEmpty();
        return conn;
    } catch (error) {
        console.error('MongoDB connection failed:', error.message);
        throw error;
    }
};
