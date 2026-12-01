import jwt from 'jsonwebtoken';

export const generetToken = (user) => {
    const token = jwt.sign(
        {
            id: user._id,
            userID: user.userID || String(user._id),
            role: user.role,
            sector: user.sector || '',
            sectorID: user.sectorID || null,
            isVerified: Boolean(user.isVerified),
            userName: user.userName || '',
        },
        process.env.secretkey,
        { expiresIn: '7d' }
    );
    return token;
};
