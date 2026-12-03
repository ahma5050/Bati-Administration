import mongoose from 'mongoose';
import { UserModel } from '../Model/UserModel.js';
import SectorModel from '../Model/SectorModel.js';
import bcryptjs, { genSalt } from 'bcryptjs';
import { generetToken } from '../Middleware/Tokengenereter.js';
import { ErrorHandller } from '../Utils/Error.js';
import { emitSecurityAudit } from '../Utils/auditQueue.js';
import { signUserVerification, getPublicVerificationKey } from '../Utils/cryptoVerification.js';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';




export const signup = async (req, res, next) => {
    const { userName, email, password, role, termsAccepted } = req.body;

    try {
        // Ensure termsAccepted is explicitly true
        if (!userName || !email || !password || !role || termsAccepted !== true) {
            return next(ErrorHandller(400, 'All fields and agreement to terms are required'));
        }

        const user = await UserModel.findOne({ email });
        if (user) {
            return next(ErrorHandller(400, 'The user already exists!'));
        }

        const salt = await bcryptjs.genSalt(10);
        const hashedpassword = await bcryptjs.hash(password, salt);

        // Public signup strictly creates Verified Citizen (civilian) accounts;
        // Municipal Personnel must be provisioned by administrative heads.
        const newuser = {
            userName,
            email,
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

        if (!email || !password) {
            return next(ErrorHandller(400, 'All fields are required...!!!'));
        }

        const user = await UserModel.findOne({ email });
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

        // 5. Update user password in database
        const updatedUser = await UserModel.findByIdAndUpdate(
            userId,
            { $set: { password: hashedPassword } },
            { returnDocument: 'after', runValidators: 'true' } // modern wey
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

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        // Find user by email
        const user = await UserModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User with this email does not exist." });
        }

        // 1. Generate a random secure reset token
        const resetToken = crypto.randomBytes(32).toString('hex');

        // 2. Set token and expiration (15 minutes)
        user.resetPasswordToken = resetToken;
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

        // 4. Create the frontend link dynamically from configured FRONTEND_URL or request origin
        const clientBaseUrl = (
            process.env.FRONTEND_URL ||
            req.headers.origin ||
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
        if (!password || password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
        }

        // 2. Find user with matching unexpired token
        const user = await UserModel.findOne({
            resetPasswordToken: token,
            resetPasswordExpire: { $gt: Date.now() } // Token must still be valid (not expired)
        });

        if (!user) {
            return res.status(400).json({
                message: 'Invalid or expired password reset token. Please request a new one.'
            });
        }

        // 3. Hash the new password
        const hashedPassword = await bcryptjs.hash(password, 10);

        // 4. Update password and invalidate the reset token fields
        user.password = hashedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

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
        const { userName, email, profilepic } = req.body;

        if (!userName || !email || !profilepic) {
            return next(ErrorHandller(400, 'all filled is requaired'))
        }

        const user = await UserModel.findOne({ email })
        if (user) {
            const token = generetToken(user)
            const { password: _, ...rest } = user._doc
            return res.status(200).cookie('FMStoken', token, buildAuthCookieOptions(req)).json({
                success: true,
                message: 'Google sign-in was successful',
                user: rest
            });
        } else {
            const generatedPassword = crypto.randomBytes(16).toString('hex');
            const salt = await bcryptjs.genSalt(10)
            const hashedPassword = await bcryptjs.hash(generatedPassword, salt)

            const newUser = new UserModel({
                userName: userName,
                email: email,
                password: hashedPassword,
                profilepic: profilepic
            })

            const savedUser = await newUser.save()
            const { password: _, ...rest } = savedUser._doc
            const token = generetToken(savedUser)
            return res.status(200).cookie('FMStoken', token, buildAuthCookieOptions(req)).json({
                success: true,
                message: 'the signUp with Google is successfully',
                user: rest
            })
        }
    } catch (error) {
        next(error)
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

        if (role === 'admin') {
            const sectorDoc = await SectorModel.findOne(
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
    // Optional: Check if the requester is an admin or superadmin
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied: Admins only.' });
    }

    try {
        const { userName, email } = req.body;
        const userId = req.params.id;

        // Check if email or username is already taken by another user
        const existingUser = await UserModel.findOne({
            $or: [{ email }, { userName }],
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
                    userName,
                    email,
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

        const salt = await bcryptjs.genSalt(10);
        const hashedPassword = await bcryptjs.hash(password, salt);

        const assignedRole = isSuperAdmin && ['admin', 'user'].includes(role) ? role : 'user';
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
            sectorID: sectorDoc?.sectorID || null,
            isVerified: true,
            verificationHash,
            termsAccepted: true,
        });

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