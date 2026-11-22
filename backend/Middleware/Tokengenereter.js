import jwt from 'jsonwebtoken';

export const generetToken = (user) => {
    const token = jwt.sign(
        {
            id: user._id,
            role: user.role,
            sector: user.sector || '',
            userName: user.userName || '',
        },
        process.env.secretkey,
        { expiresIn: '7d' }
    );
    return token;
};
