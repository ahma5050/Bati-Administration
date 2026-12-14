import mongoose from 'mongoose';
import { UserModel } from '../Model/UserModel.js';
import SectorModel from '../Model/SectorModel.js';
import bcryptjs, { genSalt } from 'bcryptjs';
import { generetToken } from '../Middleware/Tokengenereter.js';
import { ErrorHandller } from '../Utils/Error.js';
import { emitSecurityAudit } from '../Utils/auditQueue.js';
import { signUserVerification, getPublicVerificationKey } from '../Utils/cryptoVerification.js';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';

const FIREBASE_PROJECT_ID =
    process.env.FIREBASE_PROJECT_ID || 'file-managment-system-1e7a2';
const GOOGLE_SECURETOKEN_CERTS_URL =
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let firebaseCertCache = { certs: null, expiresAt: 0 };

async function getFirebasePublicCerts() {
    const now = Date.now();
    if (firebaseCertCache.certs && now < firebaseCertCache.expiresAt) {
        return firebaseCertCache.certs;
    }
    const res = await fetch(GOOGLE_SECURETOKEN_CERTS_URL);
    if (!res.ok) {
        throw new Error('Failed to fetch Firebase verification certificates.');
    }
    const cacheControl = res.headers.get('cache-control') || '';
    const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
    const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600 * 1000;
    const certs = await res.json();
    firebaseCertCache = { certs, expiresAt: now + maxAgeMs };
    return certs;
}

async function verifyFirebaseIdToken(idToken) {
    if (!idToken || typeof idToken !== 'string') {
        throw new Error('Missing Firebase authentication token.');
    }
    const decodedComplete = jwt.decode(idToken, { complete: true });
    const kid = decodedComplete?.header?.kid;
    if (!kid) {
        throw new Error('Invalid Firebase token header.');
    }
    const certs = await getFirebasePublicCerts();
    let pem = certs?.[kid];
    if (!pem) {
        firebaseCertCache.expiresAt = 0;
        const freshCerts = await getFirebasePublicCerts();
        pem = freshCerts?.[kid];
    }
    if (!pem) {
        throw new Error('Unrecognized Firebase signing key.');
    }
    return jwt.verify(idToken, pem, {
        algorithms: ['RS256'],
        audience: FIREBASE_PROJECT_ID,
        issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
    });
}

const isAllowedResetOrigin = (originCandidate) => {
    if (!originCandidate || typeof originCandidate !== 'string') return false;
    const normalized = originCandidate.trim().replace(/\/$/, '');
    const allowlist = [
        process.env.FRONTEND_URL,
        ...(process.env.CORS_ORIGINS || '').split(','),
    ]
        .map((o) => String(o || '').trim().replace(/\/$/, ''))
        .filter(Boolean);
    if (allowlist.includes(normalized)) return true;
    if (process.env.NODE_ENV !== 'production') {
        return /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/i.test(normalized);
    }
    return false;
};




export const signup = async (req, res, next) => {
    const { userName, email, password, role, termsAccepted } = req.body;

    try {
        // Ensure termsAccepted is explicitly true
        if (
            typeof userName !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !userName.trim() ||
            !email.trim() ||
            password.length < 6 ||
            !role ||
            termsAccepted !== true
        ) {
            return next(ErrorHandller(400, 'All valid fields and agreement to terms are required (min 6 char password).'));
        }

        const normalizedEmail = email.trim().toLowerCase();
        const user = await UserModel.findOne({ email: normalizedEmail });
        if (user) {
            return next(ErrorHandller(400, 'The user already exists!'));
        }

        const salt = await bcryptjs.genSalt(10);
        const hashedpassword = await bcryptjs.hash(password, salt);

        // Public signup strictly creates Verified Citizen (civilian) accounts;
        // Municipal Personnel must be provisioned by administrative heads.
        const newuser = {
            userName: userName.trim(),
            email: normalizedEmail,
            password: hashedpassword,
            role: 'user',
            accountClass: 'CITIZEN',
            sector: '',
            sectorID: null,
            termsAccepted
        };

        const usercreated = new UserModel(newuser);
        await usercreated.save();

        const { password: _, ...rest } = usercreated._doc;

        return res.status(201).json({
            success: true,
            message: "User registered successfully!",
            user: rest
        });

    } catch (error) {
        console.log('Internal server error:', error.message);
        return next(error);
    }
};

const buildAuthCookieOptions = (req) => {
    const isProd = process.env.NODE_ENV === 'production';
    const isHttps =
        Boolean(req?.secure) ||
        String(req?.headers?.['x-forwarded-proto'] || '').toLowerCase() === 'https';
    const crossSite = isProd && process.env.CROSS_SITE_COOKIES === 'true';
    return {
        httpOnly: true,
        secure: isProd && isHttps,
        sameSite: crossSite ? 'none' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    };
};

export const login = async (req, res, next) => { // FIXED: Added 'next' here
    try {
        const { email, password } = req.body;

        if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
            return next(ErrorHandller(400, 'Valid email and password are required.'));
        }

        const normalizedEmail = email.trim().toLowerCase();
        const user = await UserModel.findOne({ email: normalizedEmail });
        // FIXED: Changed message because !user means they DO NOT exist
        if (!user) {
            emitSecurityAudit({
                eventType: 'AUTH_FAILURE',
                severity: 'WARN',
                targetResource: '/baseApi/UserRouter/login',
                ipAddress: req.ip,
                message: `Failed login attempt for unknown email: ${email}`,
            });
            return next(ErrorHandller(400, 'User does not exist...'));
        }

        const testedpassword = await bcryptjs.compare(password, user.password);
        if (!testedpassword) {
            emitSecurityAudit({
                eventType: 'AUTH_FAILURE',
                severity: 'WARN',
                actorId: user._id,
                actorRole: user.role,
                actorSector: user.sector,
                targetResource: '/baseApi/UserRouter/login',
                ipAddress: req.ip,
                message: `Invalid password attempt for ${email}`,
            });
            return next(ErrorHandller(401, 'Invalid password...'));
        }

        if (user.isActive === false || user.status === 'rejected') {
            emitSecurityAudit({
                eventType: 'AUTH_FAILURE',
                severity: 'HIGH',
                actorId: user._id,
                actorRole: user.role,
                actorSector: user.sector,
                targetResource: '/baseApi/UserRouter/login',
                ipAddress: req.ip,
                message: `Suspended or deactivated user ${email} blocked at login.`,
            });
            return next(ErrorHandller(403, 'Account suspended or deactivated by administration.'));
        }

        if (user.role !== 'superadmin' && (user.sectorId || user.sectorID || user.sector)) {
            const sectorMatch = [];
            if (user.sectorId) sectorMatch.push({ _id: user.sectorId });
            if (user.sectorID) sectorMatch.push({ sectorID: user.sectorID });
            if (user.sector) sectorMatch.push({ name: user.sector });

            if (sectorMatch.length > 0) {
                const assignedSector = await SectorModel.findOne({ $or: sectorMatch });
                if (assignedSector?.status === 'inactive') {
                    return next(
                        ErrorHandller(
                            403,
                            `Department "${assignedSector.name}" is currently suspended.`
                        )
                    );
                }
                if (assignedSector && (!user.sectorId || !user.sectorID)) {
                    user.sectorId = assignedSector._id;
                    user.sectorID = user.sectorID || assignedSector.sectorID;
                    await user.save();
                }
            }
        }

        const token = generetToken(user);
        const { password: AHMED, ...rest } = user._doc; //=const rest={username ,email, role role} from user document

        emitSecurityAudit({
            eventType: 'AUTH_SUCCESS',
            severity: 'INFO',
            actorId: user._id,
            actorRole: user.role,
            actorSector: user.sector,
            targetResource: '/baseApi/UserRouter/login',
            ipAddress: req.ip,
            message: `User ${user.email} authenticated successfully.`,
        });


        return res.status(200)
            .cookie('FMStoken', token, buildAuthCookieOptions(req))
            .json({
                success: true,
                message: "User loged in successfully!",
                user: rest
            });

    } catch (error) {
        // FIXED: Handled errors so the request doesn't hang forever
        console.log('Login server error:', error.message);
        return next(error);
    }
};

export const logout = async (req, res, next) => {
    try {
        const myCookie = req.cookies.FMStoken;
        if (!myCookie) {
            return next(ErrorHandller(400, 'you are not logged in'));
        }
        const { maxAge: _maxAge, ...clearOpts } = buildAuthCookieOptions(req);
        res.clearCookie('FMStoken', { ...clearOpts, path: '/' });
        return res.status(200).json({
            success: true,
            message: 'logout successfully'
        })

    } catch (error) {
        return next(error)
    }
}

// Assuming you have this utility

export const updetProfile = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const { userName, email } = req.body;
        const actorId = req.user?.id;
        const actorRole = String(req.user?.role || '').toLowerCase();

        if (!actorId || (String(actorId) !== String(userId) && actorRole !== 'superadmin')) {
            return next(ErrorHandller(403, 'You can only update your own profile'));
        }

        // Prepare the updates object
        const updateFields = {
            userName,
            email,
        };

        // Check if a new file was uploaded
        if (req.file) {
            // Save file path into database
            updateFields.profilepic = `/uploads/${req.file.filename}`;
        }



        // Update user record in MongoDB
        const updatedUser = await UserModel.findByIdAndUpdate(
            userId,
            { $set: updateFields },
            { returnDocument: 'after', runValidators: true } // returnDocument ment it is to updatedUser to send to frontend
        ).select('-password');

        if (!updatedUser) {
            return next(ErrorHandller(404, 'User not found'));
        }
        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user: updatedUser,
        });

    } catch (error) {
        // Pass the error to Express error middleware instead of mixing res.json and next(error)
        next(error);
    }
};

export const updatePassword = async (req, res, next) => {
    try {
        const { password, newPassword } = req.body;
        const { userId } = req.params;
        const actorId = req.user?.id;
        const actorRole = String(req.user?.role || '').toLowerCase();

        if (!actorId || (String(actorId) !== String(userId) && actorRole !== 'superadmin')) {
            return next(ErrorHandller(403, 'You can only change your own password'));
        }

        // 1. Validate fields
        if (!password || !newPassword) {
            return next(ErrorHandller(400, 'All fields are required'));
        }

        // 2. Find user
        const user = await UserModel.findById(userId);
        if (!user) {
            return next(ErrorHandller(400, "User doesn't exist"));
        }

        // 3. Verify current password
        const validatePassword = await bcryptjs.compare(password, user.password);
        if (!validatePassword) {
            return next(ErrorHandller(400, 'The current password is not correct'));
        }

        // 4. Hash the new password
        const hashedPassword = await bcryptjs.hash(newPassword, 10);

        // 5. Update user password in database & invalidate existing JWT sessions
        const updatedUser = await UserModel.findByIdAndUpdate(
            userId,
            {
                $set: { password: hashedPassword },
                $inc: { tokenVersion: 1 },
            },
            { returnDocument: 'after', runValidators: true }
        );

        // 6. Remove password from response object for security
        const { password: _, ...rest } = updatedUser._doc;

        // 7. Send success response with the clean user object (`rest`)
        res.status(200).json({
            success: true,
            message: 'Password updated successfully!',
            user: rest // ✅ Use 'rest' instead of 'res'
        });

    } catch (error) {
        next(error);
    }
};

export const forgetPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (typeof email !== 'string' || !email.trim()) {
            return res.status(400).json({ message: "Valid email is required" });
        }

        const normalizedEmail = email.trim().toLowerCase();
        // Find user by email
        const user = await UserModel.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(404).json({ message: "User with this email does not exist." });
        }

        // 1. Generate a random secure reset token & store only its SHA-256 hash
        const resetToken = crypto.randomBytes(32).toString('hex');
        const hashedResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');

        // 2. Set token hash and expiration (15 minutes)
        user.resetPasswordToken = hashedResetToken;
        user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;
        await user.save();

        // 3. Configure Nodemailer with Brevo SMTP Credentials
        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST, // smtp-relay.brevo.com
            port: Number(process.env.EMAIL_PORT), // 587
            secure: false, // false for port 587 (TLS/STARTTLS)
            auth: {
                user: process.env.EMAIL_USER, // Brevo SMTP Login (c0260c001@smtp-brevo.com)
                pass: process.env.EMAIL_PASS  // Brevo SMTP Key (xsmtpsib-...)
            }
        });

        // 4. Create the frontend link strictly from configured FRONTEND_URL or allowlisted Origin
        const headerOrigin = isAllowedResetOrigin(req.headers.origin) ? req.headers.origin : '';
        const clientBaseUrl = (
            process.env.FRONTEND_URL ||
            headerOrigin ||
            'http://localhost:5173'
        )
            .trim()
            .replace(/\/$/, '');
        const resetUrl = `${clientBaseUrl}/reset-password/${resetToken}`;

        const message = `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                <h2>Password Reset Request</h2>
                <p>You requested a password reset for your account. Click the button below to reset it:</p>
                <a href="${resetUrl}" target="_blank" style="background-color: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 10px;">Reset Password</a>
                <p style="margin-top: 20px; font-size: 12px; color: #666;">This link is valid for only 15 minutes. If you didn't request this, please ignore this email.</p>
            </div>
        `;

        // 5. Send the email using your verified sender address
        await transporter.sendMail({
            from: `Bati City Administration <${process.env.EMAIL_FROM}>`,
            to: user.email,
            subject: 'Password Reset Link',
            html: message
        });

        res.status(200).json({ message: "Password reset link sent to your email successfully!" });

    } catch (error) {
        console.error("Forgot password error:", error);
        res.status(500).json({ message: "Server error. Please try again later." });
    }
};

export const resetPassword = async (req, res, next) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        // 1. Basic validation
        if (typeof token !== 'string' || !token || typeof password !== 'string' || password.length < 6) {
            return res.status(400).json({ message: 'Valid token and password (min 6 characters) are required.' });
        }

        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        // 2. Find user with matching unexpired hashed token
        const user = await UserModel.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: Date.now() } // Token must still be valid (not expired)
        });

        if (!user) {
            return res.status(400).json({
                message: 'Invalid or expired password reset token. Please request a new one.'
            });
        }

        // 3. Hash the new password
        const hashedPassword = await bcryptjs.hash(password, 10);

        // 4. Update password, invalidate the reset token fields, and rotate session version
        user.password = hashedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        user.tokenVersion = (user.tokenVersion || 0) + 1;

        await user.save();

        // 5. Respond to frontend
        return res.status(200).json({
            success: true,
            message: 'Password reset successful!'
        });

    } catch (error) {
        console.error("Reset password error:", error);
        return res.status(500).json({ message: 'Server error. Please try again later.' });
    }
};
export const googleSignin = async (req, res, next) => {
    try {
        const { idToken, userName, email, profilepic } = req.body;

        let verifiedPayload;
        try {
            verifiedPayload = await verifyFirebaseIdToken(idToken);
        } catch (verifyErr) {
            emitSecurityAudit({
                eventType: 'AUTH_FAILURE',
                severity: 'CRITICAL',
                targetResource: '/baseApi/UserRouter/googleSignin',
                ipAddress: req.ip,
                message: `Blocked unverified Google Sign-In attempt: ${verifyErr.message}`,
            });
            return next(ErrorHandller(401, 'Invalid or unverified Google authentication token.'));
        }

        const verifiedEmail = String(verifiedPayload?.email || '').trim().toLowerCase();
        if (!verifiedEmail || verifiedPayload?.email_verified !== true) {
            return next(ErrorHandller(401, 'Google account email must be verified.'));
        }
        if (typeof email === 'string' && email.trim() && email.trim().toLowerCase() !== verifiedEmail) {
            return next(ErrorHandller(401, 'Token email mismatch.'));
        }

        const user = await UserModel.findOne({ email: verifiedEmail });
        if (user) {
            if (user.isActive === false || user.status === 'rejected') {
                return next(ErrorHandller(403, 'Account suspended or deactivated by administration.'));
            }

            if (user.role !== 'superadmin' && (user.sectorId || user.sectorID || user.sector)) {
                const sectorMatch = [];
                if (user.sectorId) sectorMatch.push({ _id: user.sectorId });
                if (user.sectorID) sectorMatch.push({ sectorID: user.sectorID });
                if (user.sector) sectorMatch.push({ name: user.sector });
                if (sectorMatch.length > 0) {
                    const assignedSector = await SectorModel.findOne({ $or: sectorMatch });
                    if (assignedSector?.status === 'inactive') {
                        return next(ErrorHandller(403, `Department "${assignedSector.name}" is currently suspended.`));
                    }
                }
            }

            const token = generetToken(user);
            const { password: _, ...rest } = user._doc;
            return res.status(200).cookie('FMStoken', token, buildAuthCookieOptions(req)).json({
                success: true,
                message: 'Google sign-in was successful',
                user: rest
            });
        } else {
            const safeName =
                (typeof userName === 'string' && userName.trim()) ||
                verifiedPayload?.name ||
                verifiedEmail.split('@')[0];
            const safePic =
                (typeof profilepic === 'string' && profilepic.trim()) ||
                verifiedPayload?.picture ||
                '';

            const generatedPassword = crypto.randomBytes(24).toString('hex');
            const salt = await bcryptjs.genSalt(10);
            const hashedPassword = await bcryptjs.hash(generatedPassword, salt);

            const newUser = new UserModel({
                userName: safeName,
                email: verifiedEmail,
                password: hashedPassword,
                profilepic: safePic,
                role: 'user',
                accountClass: 'CITIZEN',
                termsAccepted: true,
            });

            const savedUser = await newUser.save();
            const { password: _, ...rest } = savedUser._doc;
            const token = generetToken(savedUser);
            return res.status(200).cookie('FMStoken', token, buildAuthCookieOptions(req)).json({
                success: true,
                message: 'the signUp with Google is successfully',
                user: rest
            });
        }
    } catch (error) {
        next(error);
    }
}


// 1b. Lightweight Safe Contacts for Facebook-Style Quick Share Strip
export const getShareContacts = async (req, res, next) => {
    try {
        const excludeId = req.query?.excludeId || req.user?.id || '';
        const filter = { isActive: { $ne: false } };
        if (excludeId && mongoose.isValidObjectId(String(excludeId))) {
            filter._id = { $ne: excludeId };
        }

        const contacts = await UserModel.find(filter)
            .select('_id userName profilepic role sector isVerified')
            .sort({ isVerified: -1, updatedAt: -1 })
            .limit(24)
            .lean();

        res.status(200).json({ success: true, contacts });
    } catch (error) {
        next(error);
    }
};

// 1. Fetch all users (Restricted to 'admin' and 'superadmin')
export const getUsers = async (req, res, next) => {
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied: Admins only.' });
    }

    try {
        // 👇 Exclude the currently logged-in user using $ne (not equal)
        const users = await UserModel.find({ _id: { $ne: req.user.id } })
            .select('-password')
            .sort({ createdAt: -1 });

        const totalUsers = await UserModel.countDocuments({ _id: { $ne: req.user.id } });

        res.status(200).json({
            success: true,
            users,
            totalUsers,
        });
    } catch (error) {
        next(error);
    }
};

// 2. Update user role (Strictly restricted to 'superadmin' + One-Head-Per-Department rule)
export const updateUserRole = async (req, res, next) => {
    if (req.user.role !== 'superadmin') {
        return res.status(403).json({ success: false, message: 'Unauthorized: Only Superadmin (Kentiba Office) can change user roles and sector assignments.' });
    }

    let session = null;
    try {
        session = await mongoose.startSession();
        session.startTransaction();
    } catch {
        session = null;
    }
    const opts = session ? { session } : {};

    try {
        const { role, sector, sectorID } = req.body;
        const targetUserId = req.params.userId;

        if (!['user', 'admin', 'superadmin'].includes(role)) {
            if (session) await session.abortTransaction();
            return res.status(400).json({ success: false, message: 'Invalid role specified.' });
        }

        const targetUser = await UserModel.findById(targetUserId, null, opts);
        if (!targetUser) {
            if (session) await session.abortTransaction();
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        let resolvedSectorName = '';
        let resolvedSectorID = null;
        let sectorDoc = null;

        const normalizePersonName = (value) =>
            String(value || '').trim().replace(/\s+/g, ' ').toLowerCase();
        const isPlaceholderHeadName = (value) => {
            const norm = normalizePersonName(value);
            return !norm || norm === 'sector director' || norm === 'unassigned';
        };

        if (role === 'admin') {
            sectorDoc = await SectorModel.findOne(
                sectorID ? { $or: [{ sectorID }, { name: sector }] } : { name: sector },
                null,
                opts
            );

            resolvedSectorName = sectorDoc?.name || sector || '';
            resolvedSectorID = sectorDoc?.sectorID || sectorID || null;

            if (!resolvedSectorName) {
                if (session) await session.abortTransaction();
                return res.status(400).json({
                    success: false,
                    message: 'A valid sector is required when promoting a user to Sector Admin.',
                });
            }

            // Transactional check enforcing strict one-head-per-department rule
            const existingHead = await UserModel.findOne(
                {
                    _id: { $ne: targetUserId },
                    role: 'admin',
                    $or: [
                        ...(resolvedSectorID ? [{ sectorID: resolvedSectorID }] : []),
                        { sector: resolvedSectorName },
                    ],
                },
                null,
                opts
            );

            if (existingHead) {
                if (session) await session.abortTransaction();
                emitSecurityAudit({
                    eventType: 'PERMISSION_ESCALATION',
                    severity: 'WARN',
                    actorId: req.user?.id,
                    actorRole: req.user?.role,
                    targetResource: `/baseApi/UserRouter/update-role/${targetUserId}`,
                    targetId: targetUserId,
                    ipAddress: req.ip,
                    message: `One-head-per-department violation blocked for sector "${resolvedSectorName}" (current head: ${existingHead.userName}).`,
                });
                return res.status(409).json({
                    success: false,
                    message: `Sector "${resolvedSectorName}" already has an assigned Sector Admin (${existingHead.userName}). Demote the current head before assigning a new one.`,
                });
            }

            if (sectorDoc) {
                if (
                    !isPlaceholderHeadName(sectorDoc.headName) &&
                    normalizePersonName(sectorDoc.headName) !== normalizePersonName(targetUser.userName)
                ) {
                    if (session) await session.abortTransaction();
                    return res.status(409).json({
                        success: false,
                        message: `Sector Admin and Sector Head must be the same person. "${resolvedSectorName}" has Sector Head "${sectorDoc.headName}", which does not match "${targetUser.userName}". Update the Sector Head or assign the matching user.`,
                    });
                }
                sectorDoc.sectorHeadUserID = targetUser._id;
                sectorDoc.headName = targetUser.userName;
                await sectorDoc.save(opts);
            }
        } else if (role === 'superadmin') {
            resolvedSectorName = 'Office of the Mayor (Kentiba Office)';
            resolvedSectorID = null;
        }

        // Clear previous sector head link if demoting from admin
        if (targetUser.role === 'admin' && (role !== 'admin' || targetUser.sector !== resolvedSectorName)) {
            await SectorModel.updateMany(
                { sectorHeadUserID: targetUser._id },
                { $set: { sectorHeadUserID: null } },
                opts
            );
        }

        targetUser.role = role;
        targetUser.accountClass = role === 'user' ? 'CITIZEN' : 'MUNICIPAL_PERSONNEL';
        targetUser.sector = resolvedSectorName;
        targetUser.sectorID = resolvedSectorID;
        targetUser.sectorId =
            role === 'admin' && sectorDoc?._id ? sectorDoc._id : null;

        if (targetUser.isVerified) {
            targetUser.verificationHash = signUserVerification({
                userID: targetUser.userID || targetUser._id,
                name: targetUser.userName,
                role: targetUser.role,
                sectorID: targetUser.sectorID,
                isVerified: true,
            });
        }

        await targetUser.save(opts);
        if (session) await session.commitTransaction();

        emitSecurityAudit({
            eventType: 'ROLE_CHANGE',
            severity: 'INFO',
            actorId: req.user?.id,
            actorRole: req.user?.role,
            targetResource: `/baseApi/UserRouter/update-role/${targetUserId}`,
            targetId: targetUserId,
            ipAddress: req.ip,
            message: `User ${targetUser.email} role updated to ${role} (${resolvedSectorName || 'Citizen'}).`,
        });

        const { password: _, ...userResponse } = targetUser._doc;
        res.status(200).json({
            success: true,
            message: 'Role and sector assignment updated successfully.',
            user: userResponse,
        });
    } catch (error) {
        if (session) await session.abortTransaction();
        next(error);
    } finally {
        if (session) session.endSession();
    }
};


// 1. Update User Profile (Username & Email)
export const updateUserProfile = async (req, res, next) => {
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied: Admins only.' });
    }

    try {
        const { userName, email } = req.body;
        const userId = req.params.id;
        if (typeof userName !== 'string' || typeof email !== 'string' || !userName.trim() || !email.trim()) {
            return res.status(400).json({ success: false, message: 'Valid userName and email are required.' });
        }

        const targetUser = await UserModel.findById(userId).select('role sector sectorId sectorID');
        if (!targetUser) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        if (req.user.role !== 'superadmin') {
            if (targetUser.role === 'superadmin') {
                return res.status(403).json({ success: false, message: 'Sector Admins cannot modify Super Admin accounts.' });
            }
            const sameSector =
                targetUser.role === 'user' ||
                (req.user.sector && targetUser.sector && String(req.user.sector).trim().toLowerCase() === String(targetUser.sector).trim().toLowerCase());
            if (!sameSector) {
                return res.status(403).json({ success: false, message: 'Cannot modify personnel outside your assigned sector.' });
            }
        }

        const cleanName = userName.trim();
        const cleanEmail = email.trim().toLowerCase();

        // Check if email or username is already taken by another user
        const existingUser = await UserModel.findOne({
            $or: [{ email: cleanEmail }, { userName: cleanName }],
            _id: { $ne: userId }
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Username or Email is already in use by another account.'
            });
        }

        const updatedUser = await UserModel.findByIdAndUpdate(
            userId,
            {
                $set: {
                    userName: cleanName,
                    email: cleanEmail,
                },
            },
            { returnDocument: 'after' }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        res.status(200).json({
            success: true,
            message: 'User profile updated successfully.',
            user: updatedUser,
        });
    } catch (error) {
        next(error);
    }
};

// 2. Delete User by ID
export const deleteUser = async (req, res, next) => {
    // Only superadmin or admin can delete users
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied: Admins only.' });
    }

    try {
        const userId = req.params.id;

        // Prevent an admin from deleting themselves accidentally
        if (req.user.id === userId) {
            return res.status(400).json({
                success: false,
                message: 'You cannot delete your own active administrator account.'
            });
        }

        const deletedUser = await UserModel.findByIdAndDelete(userId);

        if (!deletedUser) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        res.status(200).json({
            success: true,
            message: 'User account successfully deleted from the registry.',
        });
    } catch (error) {
        next(error);
    }
};

// 3. Issue or Revoke Cryptographic Verification Badge (Super Admin Only)
export const verifyUserAccount = async (req, res, next) => {
    if (req.user.role !== 'superadmin') {
        return res.status(403).json({
            success: false,
            message: 'Unauthorized: Only Superadmin can issue cryptographic verification badges.',
        });
    }

    try {
        const { userId } = req.params;
        const { isVerified = true } = req.body;

        const user = await UserModel.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        if (!user.userID) {
            user.userID = crypto.randomUUID();
        }

        user.isVerified = Boolean(isVerified);
        user.verificationHash = user.isVerified
            ? signUserVerification({
                  userID: user.userID,
                  name: user.userName,
                  role: user.role,
                  sectorID: user.sectorID,
                  isVerified: true,
              })
            : null;

        await user.save();

        emitSecurityAudit({
            eventType: user.isVerified ? 'VERIFICATION_ISSUED' : 'VERIFICATION_REVOKED',
            severity: 'INFO',
            actorId: req.user?.id,
            actorRole: req.user?.role,
            targetResource: `/baseApi/UserRouter/verify-account/${userId}`,
            targetId: user.userID,
            ipAddress: req.ip,
            message: `Cryptographic verification ${user.isVerified ? 'issued' : 'revoked'} for ${user.email}.`,
        });

        const { password: _, ...userResponse } = user._doc;
        return res.status(200).json({
            success: true,
            message: user.isVerified
                ? 'Cryptographic verification badge issued.'
                : 'Verification badge revoked.',
            user: userResponse,
        });
    } catch (error) {
        return next(error);
    }
};

// 4. Public endpoint exposing Super Admin SPKI public key for client-side verification
export const getVerificationPublicKey = (_req, res) => {
    return res.status(200).json({
        success: true,
        ...getPublicVerificationKey(),
    });
};

// 5. Provision Municipal Personnel directly by Super Admin / Sector Head
export const provisionPersonnel = async (req, res, next) => {
    try {
        const { userName, email, password, sector, role = 'admin' } = req.body;
        if (!userName || !email || !password) {
            return res.status(400).json({ success: false, message: 'userName, email, and password are required.' });
        }

        const existing = await UserModel.findOne({ email });
        if (existing) {
            return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
        }

        const isSuperAdmin = req.user?.role === 'superadmin';
        const assignedSector = isSuperAdmin ? (sector || req.user?.sector) : req.user?.sector;
        const sectorDoc = assignedSector ? await SectorModel.findOne({ name: assignedSector }) : null;
        const assignedRole = isSuperAdmin && ['admin', 'user'].includes(role) ? role : 'user';

        if (assignedRole === 'admin' && assignedSector) {
            const normalizePersonName = (value) =>
                String(value || '').trim().replace(/\s+/g, ' ').toLowerCase();
            const isPlaceholderHeadName = (value) => {
                const norm = normalizePersonName(value);
                return !norm || norm === 'sector director' || norm === 'unassigned';
            };
            const existingHead = await UserModel.findOne({
                role: 'admin',
                $or: [
                    ...(sectorDoc?._id ? [{ sectorId: sectorDoc._id }] : []),
                    ...(sectorDoc?.sectorID ? [{ sectorID: sectorDoc.sectorID }] : []),
                    { sector: assignedSector },
                ],
            });
            if (existingHead) {
                return res.status(409).json({
                    success: false,
                    message: `Sector "${assignedSector}" already has an assigned Sector Admin (${existingHead.userName}).`,
                });
            }
            if (
                sectorDoc &&
                !isPlaceholderHeadName(sectorDoc.headName) &&
                normalizePersonName(sectorDoc.headName) !== normalizePersonName(userName)
            ) {
                return res.status(409).json({
                    success: false,
                    message: `Sector Admin and Sector Head must be the same person. "${assignedSector}" has Sector Head "${sectorDoc.headName}", which does not match "${userName}".`,
                });
            }
        }

        const salt = await bcryptjs.genSalt(10);
        const hashedPassword = await bcryptjs.hash(password, salt);

        const userID = crypto.randomUUID();
        const verificationHash = signUserVerification({
            userID,
            name: userName,
            role: assignedRole,
            sectorID: sectorDoc?.sectorID || null,
            isVerified: true,
        });

        const personnel = await UserModel.create({
            userID,
            userName,
            email,
            password: hashedPassword,
            role: assignedRole,
            accountClass: 'MUNICIPAL_PERSONNEL',
            sector: assignedSector || '',
            sectorId: assignedRole === 'admin' && sectorDoc?._id ? sectorDoc._id : null,
            sectorID: sectorDoc?.sectorID || null,
            isVerified: true,
            verificationHash,
            termsAccepted: true,
        });

        if (assignedRole === 'admin' && sectorDoc) {
            sectorDoc.sectorHeadUserID = personnel._id;
            sectorDoc.headName = personnel.userName;
            await sectorDoc.save();
        }

        emitSecurityAudit({
            eventType: 'ROLE_CHANGE',
            severity: 'INFO',
            actorId: req.user?.id,
            actorRole: req.user?.role,
            actorSector: assignedSector,
            targetResource: '/baseApi/UserRouter/provision-personnel',
            targetId: personnel.userID,
            ipAddress: req.ip,
            message: `Municipal personnel account provisioned for ${personnel.email} (${assignedSector || 'General'}).`,
        });

        const { password: _, ...rest } = personnel._doc;
        return res.status(201).json({
            success: true,
            message: 'Municipal personnel account provisioned successfully.',
            user: rest,
        });
    } catch (err) {
        return next(err);
    }
};

// 6. Unilateral Suspend / Reactivate User or Sector Admin (Super Admin Only)
export const suspendUserAccount = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const { suspended = true } = req.body;
        const user = await UserModel.findByIdAndUpdate(
            userId,
            {
                $set: {
                    status: suspended ? 'rejected' : 'approved',
                    isActive: !suspended,
                },
                $inc: { tokenVersion: 1 },
            },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        emitSecurityAudit({
            eventType: 'ROLE_CHANGE',
            severity: suspended ? 'WARN' : 'INFO',
            actorId: req.user?.id,
            actorRole: 'SUPER_ADMIN',
            targetResource: `/baseApi/UserRouter/suspend/${userId}`,
            targetId: user.userID || user._id,
            ipAddress: req.ip,
            message: `Super Admin ${suspended ? 'suspended' : 'reactivated'} account ${user.email}.`,
        });

        return res.status(200).json({
            success: true,
            message: suspended ? 'Account suspended.' : 'Account reactivated.',
            user,
        });
    } catch (err) {
        return next(err);
    }
};

// 7. Refresh authenticated session state (syncs permissions, status & sector assignment)
export const getCurrentUserSession = async (req, res, next) => {
    try {
        const user = await UserModel.findById(req.user?.id).select('-password');
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }
        return res.status(200).json({ success: true, user });
    } catch (err) {
        return next(err);
    }
};