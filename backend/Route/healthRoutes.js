import express from 'express';
import mongoose from 'mongoose';

const healthRoutes = express.Router();

healthRoutes.get('/', (req, res) => {
    const isConnected = mongoose.connection.readyState === 1;
    res.status(200).json({
        ok: true,
        status: 'ok',
        db: isConnected ? 'connected' : 'disconnected',
        dbConnected: isConnected,
        service: 'bati-administration-api',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
    });
});

export default healthRoutes;
