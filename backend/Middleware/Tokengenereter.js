import jwt from 'jsonwebtoken';

export const generetToken = (user) => {
    const token = jwt.sign(
        {
            id: user._id,
            userID: user.userID || String(user._id),
            role: user.role,
            sector: user.sector || '',
            sectorID: user.sectorID || null,
            sectorId: user.sectorId ? String(user.sectorId) : null,
            tokenVersion: typeof user.tokenVersion === 'number' ? user.tokenVersion : 0,
            permissions: user.permissions || {
                canPublishPosts: false,
                canManageTickets: false,
                canRepost: false,
            },
            isVerified: Boolean(user.isVerified),
            userName: user.userName || '',
        },
        process.env.secretkey,
        { expiresIn: '7d' }
    );
    return token;
};
