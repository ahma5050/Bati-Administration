import { UserModel } from '../Model/UserModel.js';
import bcryptjs, { genSalt } from 'bcryptjs';
import { generetToken } from '../Middleware/Tokengenereter.js';
import { ErrorHandller } from '../Utils/Error.js';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';




export const signup = async (req, res, next) => {
    const { userName, email, password, role, termsAccepted } = req.body;
    console.log('all data', userName)
    console.log('all data', email)
    console.log('all data', password)
    console.log('all data', termsAccepted)
    console.log('userName', userName)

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

        // Include termsAccepted in the database document
        const newuser = {
            userName,
            email,
            password: hashedpassword,
            role,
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

export const login = async (req, res, next) => { // FIXED: Added 'next' here
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return next(ErrorHandller(400, 'All fields are required...!!!'));
        }

        const user = await UserModel.findOne({ email });
        // FIXED: Changed message because !user means they DO NOT exist
        if (!user) {
            return next(ErrorHandller(400, 'User does not exist...'));
        }

        const testedpassword = await bcryptjs.compare(password, user.password);
        if (!testedpassword) {
            return next(ErrorHandller(401, 'Invalid password...'));
        }

        const token = generetToken(user);
        const { password: AHMED, ...rest } = user._doc; //=const rest={username ,email, role role} from user document


        return res.status(200)
            .cookie('FMStoken', token, { httpOnly: true })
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
        res.clearCookie('FMStoken');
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
        console.log("userName", userName)
        console.log("email", email)
        console.log("userId", userId)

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

        console.log("password", password);
        console.log("newPassword", newPassword);
        console.log("userId", userId);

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
        console.log('email for reset password...', email);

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

        // 4. Create the frontend link
        const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;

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
            from: `Valea Software Development <${process.env.EMAIL_FROM}>`, // Verified Brevo Sender (tekisha5050@gmail.com)
            to: user.email,
            subject: 'Password Reset Link',
            html: message
        });

        res.status(200).json({ message: "Password reset lin\k sent to your email successfully!" });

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
        console.log('google', userName)
        console.log('google', email)
        console.log('google', profilepic)

        if (!userName || !email || !profilepic) {
            return next(ErrorHandller(400, 'all filled is requaired'))
        }

        const user = await UserModel.findOne({ email })
        if (user) {
            const token = generetToken(user)
            const { password: _, ...rest } = user._doc
            return res.status(200).cookie('FMStoken', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax'
            }).json({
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
            return res.status(200).cookie('FMStoken', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax'
            }).json({
                success: true,
                message: 'the signUp with Google is successfully',
                user: rest
            })
        }
    } catch (error) {
        next(error)
    }
}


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

// 2. Update user role (Strictly restricted to 'superadmin')
export const updateUserRole = async (req, res, next) => {
    if (req.user.role !== 'superadmin') {
        return res.status(403).json({ success: false, message: 'Unauthorized: Only Superadmin (Kentiba Office) can change user roles and sector assignments.' });
    }

    try {
        const { role, sector } = req.body;

        if (!['user', 'admin', 'superadmin'].includes(role)) {
            return res.status(400).json({ success: false, message: 'Invalid role specified.' });
        }

        const updateFields = { role };
        if (role === 'admin' && sector !== undefined) {
            updateFields.sector = sector;
        } else if (role === 'user') {
            updateFields.sector = '';
        } else if (role === 'superadmin') {
            updateFields.sector = 'Office of the Mayor (Kentiba Office)';
        }

        const updatedUser = await UserModel.findByIdAndUpdate(
            req.params.userId,
            { $set: updateFields },
            { new: true }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        res.status(200).json({
            success: true,
            message: 'Role and sector assignment updated successfully.',
            user: updatedUser,
        });
    } catch (error) {
        next(error);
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