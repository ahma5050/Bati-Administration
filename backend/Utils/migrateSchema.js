import crypto from 'node:crypto';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { DBconnection } from '../Lib/DB.js';
import { UserModel } from '../Model/UserModel.js';
import SectorModel from '../Model/SectorModel.js';

dotenv.config();

/**
 * Transactional Data Migration Protocol (Section 6.2)
 * - Assigns UUID sectorID to all existing Sectors lacking one.
 * - For existing users without an assigned sector, defaults sectorID to null
 *   and ensures role is 'user' (CITIZEN) to prevent privilege escalation.
 * - Initializes isVerified=false, verificationHash=null if missing.
 */
export async function runSchemaMigration() {
    await DBconnection();

    let session = null;
    try {
        session = await mongoose.startSession();
        session.startTransaction();
    } catch {
        // Standalone MongoDB instances without replica sets do not support multi-doc transactions;
        // proceed safely with atomic per-document updates.
        session = null;
    }

    const opts = session ? { session } : {};

    try {
        const sectors = await SectorModel.find({}, null, opts);
        const sectorMap = new Map();

        for (const s of sectors) {
            if (!s.sectorID) {
                s.sectorID = crypto.randomUUID();
                await s.save(opts);
            }
            sectorMap.set(s.name.trim().toLowerCase(), s.sectorID);
        }

        const users = await UserModel.find({}, null, opts);
        let migratedUsers = 0;

        for (const u of users) {
            let dirty = false;
            if (!u.userID) {
                u.userID = crypto.randomUUID();
                dirty = true;
            }
            if (typeof u.isVerified !== 'boolean') {
                u.isVerified = false;
                dirty = true;
            }
            if (u.verificationHash === undefined) {
                u.verificationHash = null;
                dirty = true;
            }

            if (!u.sector || !u.sector.trim()) {
                if (u.sectorID !== null) {
                    u.sectorID = null;
                    dirty = true;
                }
                if (u.role !== 'superadmin' && u.role !== 'user') {
                    u.role = 'user';
                    dirty = true;
                }
            } else if (!u.sectorID) {
                const matchedId = sectorMap.get(u.sector.trim().toLowerCase()) || null;
                u.sectorID = matchedId;
                dirty = true;
            }

            if (dirty) {
                await u.save(opts);
                migratedUsers += 1;
            }
        }

        if (session) {
            await session.commitTransaction();
        }
        console.log(`[Migration] Completed. Sectors checked: ${sectors.length}, Users migrated: ${migratedUsers}`);
    } catch (err) {
        if (session) {
            await session.abortTransaction();
        }
        console.error('[Migration] Failed & rolled back:', err.message);
        throw err;
    } finally {
        if (session) {
            session.endSession();
        }
    }
}

if (process.argv[1] && process.argv[1].endsWith('migrateSchema.js')) {
    runSchemaMigration()
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
}
