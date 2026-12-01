import TicketModel from '../Model/TicketModel.js';
import SectorModel from '../Model/SectorModel.js';
import SectorRatingModel from '../Model/SectorRatingModel.js';
import MSRIConfigModel from '../Model/MSRIConfigModel.js';
import { getAIProviderAdapter, getAvailableAIProviders } from '../Services/AI/AIServiceFactory.js';
import { emitSecurityAudit } from '../Utils/auditQueue.js';

async function getOrCreateConfig() {
    let config = await MSRIConfigModel.findOne({ configKey: 'default' });
    if (!config) {
        config = await MSRIConfigModel.create({ configKey: 'default' });
    }
    return config;
}

/**
 * POST /api/msri/rate
 * Citizens submit 1-5 star rating strictly upon verifiable resolution of their submitted civic ticket.
 */
export const submitSectorRating = async (req, res, next) => {
    try {
        const { ticketID, stars, comment = '' } = req.body;
        const citizenId = req.user?.id || req.user?._id;

        if (!ticketID || !stars) {
            return res.status(400).json({
                success: false,
                message: 'ticketID and stars (1-5) are required.',
            });
        }

        const numericStars = Number(stars);
        if (numericStars < 1 || numericStars > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating stars must be between 1 and 5.',
            });
        }

        const ticket = await TicketModel.findOne({
            $or: [
                { ticketID },
                ...(String(ticketID).match(/^[0-9a-fA-F]{24}$/) ? [{ _id: ticketID }] : []),
            ],
        });

        if (!ticket) {
            return res.status(404).json({ success: false, message: 'Civic ticket not found.' });
        }

        if (String(ticket.citizenID) !== String(citizenId)) {
            return res.status(403).json({
                success: false,
                message: 'Only the citizen who submitted this ticket may rate the sector resolution.',
            });
        }

        if (ticket.status !== 'Resolved') {
            return res.status(400).json({
                success: false,
                message: 'MSRI ratings are triggered strictly after verifiable ticket resolution.',
            });
        }

        const existing = await SectorRatingModel.findOne({ ticketID: ticket.ticketID });
        if (existing) {
            return res.status(409).json({
                success: false,
                message: 'This resolved ticket has already been rated.',
            });
        }

        const config = await getOrCreateConfig();
        const aiAdapter = getAIProviderAdapter(config.aiProvider);
        const sentiment = await aiAdapter.analyzeSentiment(comment, {
            stars: numericStars,
            sectorName: ticket.sectorName,
            positiveThreshold: config.positiveThreshold,
            negativeThreshold: config.negativeThreshold,
        });

        const rating = await SectorRatingModel.create({
            ticketID: ticket.ticketID,
            citizenID: citizenId,
            citizenName: req.user?.userName || ticket.citizenName || 'Verified Citizen',
            targetSectorID: ticket.targetSectorID,
            sectorName: ticket.sectorName,
            stars: numericStars,
            comment: String(comment || '').trim(),
            aiSentimentScore: sentiment.score,
            aiSentimentLabel: sentiment.label,
            aiProvider: sentiment.provider,
        });

        emitSecurityAudit({
            eventType: 'TICKET_TRANSITION',
            severity: 'INFO',
            actorId: citizenId,
            actorRole: 'CITIZEN',
            actorSector: ticket.sectorName,
            targetResource: '/api/msri/rate',
            targetId: rating.ratingID,
            ipAddress: req.ip,
            message: `MSRI rating (${numericStars}/5, AI: ${sentiment.label}) submitted for ${ticket.sectorName}.`,
        });

        return res.status(201).json({
            success: true,
            message: 'Sector performance rating recorded.',
            rating,
        });
    } catch (err) {
        return next(err);
    }
};

/**
 * GET /api/msri/leaderboard
 * Aggregates star ratings, resolution velocity, and AI sentiment scores per sector.
 */
export const getSectorLeaderboard = async (_req, res, next) => {
    try {
        const config = await getOrCreateConfig();
        const [sectors, tickets, ratings] = await Promise.all([
            SectorModel.find({ status: 'active' }).lean(),
            TicketModel.find({}).lean(),
            SectorRatingModel.find({ isExpunged: false }).lean(),
        ]);

        const sectorStatsMap = new Map();
        for (const s of sectors) {
            sectorStatsMap.set(s.name, {
                sectorID: s.sectorID || String(s._id),
                sectorName: s.name,
                departmentCode: s.code,
                headName: s.headName,
                totalTickets: 0,
                resolvedTickets: 0,
                resolutionHoursSum: 0,
                ratingsCount: 0,
                starsSum: 0,
                sentimentSum: 0,
            });
        }

        for (const t of tickets) {
            const entry = sectorStatsMap.get(t.sectorName) || {
                sectorID: t.targetSectorID,
                sectorName: t.sectorName,
                departmentCode: 'BATI-SEC',
                headName: 'Sector Director',
                totalTickets: 0,
                resolvedTickets: 0,
                resolutionHoursSum: 0,
                ratingsCount: 0,
                starsSum: 0,
                sentimentSum: 0,
            };
            entry.totalTickets += 1;
            if (t.status === 'Resolved') {
                entry.resolvedTickets += 1;
                if (t.resolvedAt && t.createdAt) {
                    const hours = Math.max(0.1, (new Date(t.resolvedAt) - new Date(t.createdAt)) / 3600000);
                    entry.resolutionHoursSum += hours;
                }
            }
            sectorStatsMap.set(t.sectorName, entry);
        }

        for (const r of ratings) {
            const entry = sectorStatsMap.get(r.sectorName);
            if (!entry) continue;
            entry.ratingsCount += 1;
            entry.starsSum += r.stars;
            entry.sentimentSum += r.aiSentimentScore || 0;
        }

        const leaderboard = Array.from(sectorStatsMap.values()).map((entry) => {
            const avgStars = entry.ratingsCount > 0 ? entry.starsSum / entry.ratingsCount : 0;
            const avgSentiment = entry.ratingsCount > 0 ? entry.sentimentSum / entry.ratingsCount : 0;
            const resolutionRate = entry.totalTickets > 0 ? entry.resolvedTickets / entry.totalTickets : 0;
            const avgResolutionHours =
                entry.resolvedTickets > 0 ? entry.resolutionHoursSum / entry.resolvedTickets : 0;

            // Velocity score (0-100): higher resolution rate and faster turnaround yield higher score
            const speedFactor = avgResolutionHours > 0 ? Math.min(1, 24 / Math.max(1, avgResolutionHours)) : 0.5;
            const velocityScore = Number(((resolutionRate * 0.7 + speedFactor * 0.3) * 100).toFixed(1));
            const ratingScore = Number(((avgStars / 5) * 100).toFixed(1));

            const msriScore = Number(
                (
                    ratingScore * config.ratingWeight +
                    velocityScore * config.velocityWeight +
                    avgSentiment * 5
                ).toFixed(1)
            );

            return {
                ...entry,
                avgStars: Number(avgStars.toFixed(2)),
                avgSentiment: Number(avgSentiment.toFixed(2)),
                resolutionRate: Number((resolutionRate * 100).toFixed(1)),
                avgResolutionHours: Number(avgResolutionHours.toFixed(1)),
                velocityScore,
                msriScore: Math.max(0, Math.min(100, msriScore)),
            };
        });

        leaderboard.sort((a, b) => b.msriScore - a.msriScore || b.avgStars - a.avgStars);

        return res.status(200).json({
            success: true,
            config: {
                aiProvider: config.aiProvider,
                ratingWeight: config.ratingWeight,
                velocityWeight: config.velocityWeight,
            },
            leaderboard,
        });
    } catch (err) {
        return next(err);
    }
};

/**
 * GET /api/msri/ratings
 */
export const getSectorRatings = async (req, res, next) => {
    try {
        const isSuperAdmin = req.user?.role === 'superadmin';
        const query = isSuperAdmin ? {} : { isExpunged: false };
        const ratings = await SectorRatingModel.find(query).sort({ createdAt: -1 }).limit(100);
        return res.status(200).json({ success: true, ratings });
    } catch (err) {
        return next(err);
    }
};

/**
 * PATCH /api/msri/moderate/:ratingId (Super Admin only)
 * Expunge or restore fraudulent ratings.
 */
export const moderateRating = async (req, res, next) => {
    try {
        const { ratingId } = req.params;
        const { isExpunged = true, expungedReason = 'Flagged by Super Admin moderation' } = req.body;

        const rating = await SectorRatingModel.findOne({
            $or: [{ ratingID: ratingId }, ...(ratingId.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: ratingId }] : [])],
        });

        if (!rating) {
            return res.status(404).json({ success: false, message: 'Rating not found.' });
        }

        rating.isExpunged = Boolean(isExpunged);
        rating.expungedReason = rating.isExpunged ? String(expungedReason).trim() : '';
        await rating.save();

        emitSecurityAudit({
            eventType: 'ROLE_CHANGE',
            severity: 'WARN',
            actorId: req.user?.id,
            actorRole: 'SUPER_ADMIN',
            targetResource: `/api/msri/moderate/${ratingId}`,
            targetId: rating.ratingID,
            ipAddress: req.ip,
            message: `Super Admin ${rating.isExpunged ? 'expunged' : 'restored'} MSRI rating ${rating.ratingID}.`,
        });

        return res.status(200).json({
            success: true,
            message: rating.isExpunged ? 'Fraudulent rating expunged.' : 'Rating restored.',
            rating,
        });
    } catch (err) {
        return next(err);
    }
};

/**
 * GET /api/msri/config & PUT /api/msri/config (Super Admin only)
 */
export const getMSRIConfig = async (_req, res, next) => {
    try {
        const config = await getOrCreateConfig();
        return res.status(200).json({
            success: true,
            config,
            availableProviders: getAvailableAIProviders(),
        });
    } catch (err) {
        return next(err);
    }
};

export const updateMSRIConfig = async (req, res, next) => {
    try {
        const { aiProvider, positiveThreshold, negativeThreshold, ratingWeight, velocityWeight } = req.body;
        const config = await getOrCreateConfig();

        if (aiProvider && getAvailableAIProviders().includes(aiProvider)) {
            config.aiProvider = aiProvider;
        }
        if (positiveThreshold !== undefined) config.positiveThreshold = Number(positiveThreshold);
        if (negativeThreshold !== undefined) config.negativeThreshold = Number(negativeThreshold);
        if (ratingWeight !== undefined) config.ratingWeight = Number(ratingWeight);
        if (velocityWeight !== undefined) config.velocityWeight = Number(velocityWeight);
        config.updatedBy = req.user?.userName || 'Super Admin';

        await config.save();

        emitSecurityAudit({
            eventType: 'ROLE_CHANGE',
            severity: 'INFO',
            actorId: req.user?.id,
            actorRole: 'SUPER_ADMIN',
            targetResource: '/api/msri/config',
            ipAddress: req.ip,
            message: `MSRI AI & ranking thresholds calibrated (provider: ${config.aiProvider}).`,
        });

        return res.status(200).json({
            success: true,
            message: 'MSRI AI & indexing thresholds calibrated.',
            config,
        });
    } catch (err) {
        return next(err);
    }
};
