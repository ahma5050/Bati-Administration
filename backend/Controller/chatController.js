import mongoose from 'mongoose';
import Conversation from '../Model/Conversation.js';
import Message from '../Model/Message.js';
import Post from '../Model/PostModel.js';
import { UserModel } from '../Model/UserModel.js';
import ChatReport from '../Model/ChatReport.js';
import ChatAuditLog from '../Model/ChatAuditLog.js';

const USER_SELECT_FIELDS =
    'userName email profilepic status role sector officeId chatBlocked chatBlockedUntil chatBlockReason updatedAt';

const OFFICIAL_ROLES = new Set([
    'admin',
    'superadmin',
    'sector_admin',
    'kentiba',
    'poster'
]);

const ONLINE_WINDOW_MS = 2 * 60 * 1000;

const EDIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const FORWARD_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours

const AUTO_DELETE_MS = {
    '1h': 60 * 60 * 1000,
    '24h': 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000
};

const BLOCK_DURATION_MS = {
    '1h': 60 * 60 * 1000,
    '24h': 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000,
    '30d': 30 * 24 * 60 * 60 * 1000
};

const normalizeAutoDelete = (val) => {
    const key = String(val || 'off').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(AUTO_DELETE_MS, key) ? key : 'off';
};

const isOfficialRole = (role = '') =>
    OFFICIAL_ROLES.has(String(role || '').toLowerCase().trim());

const pickText = (...values) => {
    for (const v of values) {
        if (typeof v === 'string' && v.trim()) return v.trim();
    }
    return '';
};

const detectMediaType = (mimetype = '') => {
    if (mimetype.startsWith('image/')) return 'image';
    if (mimetype.startsWith('video/')) return 'video';
    if (mimetype.startsWith('audio/')) return 'audio';
    return 'text';
};

const resolveUserId = (req) =>
    req.user?._id ||
    req.user?.id ||
    req.query?.userId ||
    req.body?.userId ||
    req.body?.senderId ||
    null;

const toObjectId = (id) => {
    if (!id) return null;
    const raw = typeof id === 'object' ? id._id || id.id || id.userId : id;
    if (!raw || !mongoose.Types.ObjectId.isValid(String(raw).trim())) return null;
    return new mongoose.Types.ObjectId(String(raw).trim());
};

const toObjectIdIfValid = (id) =>
    toObjectId(id) || (id ? String(id).trim() : null);

const buildIdVariants = (id) => {
    const str = String(id || '').trim();
    if (!str) return [];
    return mongoose.Types.ObjectId.isValid(str)
        ? [str, new mongoose.Types.ObjectId(str)]
        : [str];
};

const extractRawId = (val) => {
    if (!val) return '';
    if (typeof val === 'object') {
        const raw = val._id || val.id || val.userId || val._id?.$oid || '';
        return raw ? String(raw).trim() : '';
    }
    return String(val).trim();
};

const unreadMapToObject = (unreadCounts) => {
    if (!unreadCounts) return {};
    if (unreadCounts instanceof Map) return Object.fromEntries(unreadCounts);
    if (typeof unreadCounts === 'object') return { ...unreadCounts };
    return {};
};

const setUnreadInMapOrObj = (unreadCounts, key, value) => {
    const safeVal = Math.max(0, Number(value || 0));
    if (unreadCounts instanceof Map) {
        unreadCounts.set(String(key), safeVal);
        return unreadCounts;
    }
    return {
        ...(unreadCounts || {}),
        [String(key)]: safeVal
    };
};

const computePresence = (rawUser = {}) => {
    const lastSeenDate = rawUser?.lastSeen || rawUser?.updatedAt || null;
    const ts = lastSeenDate ? new Date(lastSeenDate).getTime() : 0;
    const isOnline = ts > 0 && Date.now() - ts <= ONLINE_WINDOW_MS;
    return {
        isOnline,
        lastSeen: lastSeenDate || null
    };
};

const formatUserProfile = (rawUser, fallbackSector = '') => {
    const obj = typeof rawUser === 'object' && rawUser !== null ? rawUser : {};
    const idStr = extractRawId(rawUser) || extractRawId(obj);

    const userName = pickText(obj.userName, obj.username, obj.name);
    const email = pickText(obj.email);
    const sector = pickText(obj.sector, fallbackSector);
    const role = pickText(obj.role) || (sector ? 'admin' : 'user');
    const status = pickText(obj.status, 'approved');
    const profilepic = pickText(obj.profilepic, obj.profilePicture, obj.avatar);
    const presence = computePresence(obj);

    const displayName =
        userName ||
        (email ? email.split('@')[0] : '') ||
        sector ||
        (idStr ? `Member (${idStr.slice(-4)})` : 'Member');

    return {
        _id: idStr,
        name: displayName,
        userName,
        email,
        role,
        sector,
        status,
        profilepic,
        avatar: profilepic,
        chatBlocked: Boolean(obj.chatBlocked),
        chatBlockedUntil: obj.chatBlockedUntil || null,
        chatBlockReason: obj.chatBlockReason || '',
        isOfficial: isOfficialRole(role),
        isOnline: presence.isOnline,
        lastSeen: presence.lastSeen
    };
};

const fetchUsersMapForConversations = async (conversations = []) => {
    const idMap = new Map();

    for (const conv of conversations) {
        const list = Array.isArray(conv?.participants) ? conv.participants : [];
        for (const p of list) {
            const idStr = extractRawId(p);
            if (idStr && mongoose.Types.ObjectId.isValid(idStr)) {
                idMap.set(idStr, new mongoose.Types.ObjectId(idStr));
            }
        }
    }

    const usersById = new Map();
    if (idMap.size > 0) {
        const users = await UserModel.find({
            _id: { $in: Array.from(idMap.values()) }
        })
            .select(USER_SELECT_FIELDS)
            .lean();

        for (const u of users) {
            if (u?._id) usersById.set(String(u._id), u);
        }
    }

    return usersById;
};

const buildHydratedConversation = (
    conv,
    usersById,
    viewerIdStr = '',
    extra = {}
) => {
    const rawParticipants = Array.isArray(conv.participants)
        ? conv.participants
        : [];
    const fallbackSector = pickText(conv.sector, conv.postId?.sector);

    const participants = rawParticipants
        .map((p) => {
            const idStr = extractRawId(p);
            const dbUser = idStr ? usersById.get(idStr) : null;
            const merged = {
                ...(dbUser || {}),
                ...(typeof p === 'object' && p !== null ? p : {}),
                _id: idStr || extractRawId(dbUser)
            };
            return formatUserProfile(merged, fallbackSector);
        })
        .filter((p) => p._id);

    const peer =
        participants.find((p) => String(p._id) !== String(viewerIdStr)) ||
        participants[0] ||
        null;

    return {
        ...conv,
        defaultAutoDelete: normalizeAutoDelete(conv.defaultAutoDelete),
        unreadCounts: unreadMapToObject(conv.unreadCounts),
        participants,
        peer,
        ...extra
    };
};

const findTwoPersonConversation = async (id1, id2, { lean = true } = {}) => {
    const v1 = buildIdVariants(id1);
    const v2 = buildIdVariants(id2);
    if (!v1.length || !v2.length) return null;

    const query = Conversation.find({
        $and: [{ participants: { $in: v1 } }, { participants: { $in: v2 } }]
    }).sort({ updatedAt: -1 });

    const matches = lean ? await query.lean() : await query;
    const twoPerson = matches.find(
        (c) => Array.isArray(c.participants) && c.participants.length === 2
    );
    return twoPerson || matches[0] || null;
};

const buildMessagePreview = (msg) => {
    if (!msg) return { text: '', messageType: 'text' };
    if (msg.deletedAt) {
        return { text: 'This message was deleted', messageType: 'text' };
    }
    const trimmed = String(msg.text || '').trim();
    if (trimmed) return { text: trimmed, messageType: msg.messageType || 'text' };
    if (msg.messageType === 'image') return { text: 'Photo', messageType: 'image' };
    if (msg.messageType === 'video') return { text: 'Video', messageType: 'video' };
    if (msg.messageType === 'audio') {
        return { text: 'Voice message', messageType: 'audio' };
    }
    return { text: 'Attachment', messageType: 'text' };
};

const syncConversationLastMessage = async (conversationId) => {
    const convOid = toObjectId(conversationId);
    if (!convOid) return;

    const latest = await Message.findOne({ conversationId: convOid })
        .sort({ createdAt: -1 })
        .lean();

    if (!latest) {
        await Conversation.updateOne(
            { _id: convOid },
            { $set: { lastMessage: null, lastMessageAt: null, messageCount: 0 } }
        ).catch(() => { });
        return;
    }

    const messageCount = await Message.countDocuments({ conversationId: convOid });
    const preview = buildMessagePreview(latest);

    await Conversation.updateOne(
        { _id: convOid },
        {
            $set: {
                lastMessage: {
                    text: preview.text,
                    messageType: preview.messageType,
                    senderId: latest.senderId,
                    createdAt: latest.createdAt
                },
                lastMessageAt: latest.createdAt,
                messageCount
            }
        }
    ).catch(() => { });
};

// Automatically expires messages whose `expiresAt` timestamp has passed
export const purgeExpiredMessages = async (conversationId = null) => {
    const now = new Date();
    const filter = {
        deletedAt: null,
        expiresAt: { $ne: null, $lte: now }
    };
    if (conversationId) {
        const convOid = toObjectId(conversationId);
        if (convOid) filter.conversationId = convOid;
    }

    const expired = await Message.find(filter)
        .select('_id conversationId')
        .lean();
    if (!expired.length) return 0;

    const ids = expired.map((m) => m._id);
    await Message.updateMany(
        { _id: { $in: ids } },
        {
            $set: {
                text: '',
                mediaUrl: '',
                mediaMimeType: '',
                isPinned: false,
                deletedAt: now
            }
        }
    ).catch(() => { });

    const affectedConvs = Array.from(
        new Set(expired.map((m) => String(m.conversationId)).filter(Boolean))
    );
    await Promise.all(
        affectedConvs.map((cid) => syncConversationLastMessage(cid))
    );

    return expired.length;
};

const markConversationAsReadInDb = async (convIdStr, userIdStr) => {
    const convOid = toObjectId(convIdStr);
    const userOid = toObjectId(userIdStr);
    const userVariants = buildIdVariants(userIdStr);

    if (!convOid || !userVariants.length) return;

    await Conversation.updateOne(
        { _id: convOid },
        {
            $set: {
                [`unreadCounts.${userIdStr}`]: 0,
                ...(userOid ? { [`unreadCounts.${String(userOid)}`]: 0 } : {})
            }
        }
    ).catch(() => { });

    await Message.updateMany(
        {
            conversationId: convOid,
            senderId: { $nin: userVariants },
            deletedFor: { $nin: userVariants },
            readAt: null
        },
        { $set: { readAt: new Date() } }
    ).catch(() => { });
};

const getMessageStatsByConversationIds = async (convIds = [], userIdStr = '') => {
    const validOids = convIds.map((id) => toObjectId(id)).filter(Boolean);

    const statsMap = new Map();
    if (!validOids.length) return statsMap;

    const userVariants = buildIdVariants(userIdStr);

    const rows = await Message.aggregate([
        { $match: { conversationId: { $in: validOids } } },
        {
            $group: {
                _id: '$conversationId',
                messageCount: {
                    $sum: {
                        $cond: [{ $in: [userVariants[0] || '', '$deletedFor'] }, 0, 1]
                    }
                },
                unreadCount: {
                    $sum: {
                        $cond: [
                            {
                                $and: [
                                    { $eq: ['$readAt', null] },
                                    { $eq: ['$deletedAt', null] },
                                    { $not: [{ $in: ['$senderId', userVariants] }] },
                                    { $not: [{ $in: ['$deletedFor', userVariants] }] }
                                ]
                            },
                            1,
                            0
                        ]
                    }
                }
            }
        }
    ]).catch(() => []);

    for (const row of rows) {
        statsMap.set(String(row._id), {
            messageCount: Number(row.messageCount || 0),
            unreadCount: Number(row.unreadCount || 0)
        });
    }

    return statsMap;
};

const computeTotalUnreadForUser = async (userIdStr) => {
    const queryIds = buildIdVariants(userIdStr);
    const convs = await Conversation.find({ participants: { $in: queryIds } })
        .select('_id deletedBy lastMessage lastMessageAt')
        .lean();

    if (!convs.length) return 0;

    const visibleConvs = convs.filter((conv) => {
        const deletedEntry = (conv.deletedBy || []).find(
            (d) => String(d.userId) === String(userIdStr)
        );
        if (!deletedEntry) return true;
        const deletedTime = new Date(deletedEntry.deletedAt || 0).getTime();
        const latestMsgTime = new Date(
            conv.lastMessage?.createdAt || conv.lastMessageAt || 0
        ).getTime();
        return latestMsgTime > deletedTime;
    });

    if (!visibleConvs.length) return 0;

    const statsMap = await getMessageStatsByConversationIds(
        visibleConvs.map((c) => c._id),
        userIdStr
    );

    let total = 0;
    for (const c of visibleConvs) {
        total += statsMap.get(String(c._id))?.unreadCount || 0;
    }
    return total;
};

// --- Super Admin & Moderation Helpers ---

const requireSuperAdmin = async (req, res) => {
    const candidateId = toObjectId(resolveUserId(req));
    const tokenRole = String(req.user?.role || '').toLowerCase().trim();

    if (candidateId) {
        const user = await UserModel.findById(candidateId)
            .select('_id role userName email')
            .lean();
        if (!user) {
            res.status(401).json({ message: 'Authenticated user not found.' });
            return null;
        }
        if (String(user.role || '').toLowerCase().trim() !== 'superadmin') {
            res.status(403).json({ message: 'Super Admin privileges required.' });
            return null;
        }
        return user;
    }

    if (tokenRole === 'superadmin') {
        return { _id: null, role: 'superadmin' };
    }

    res.status(401).json({ message: 'Valid Super Admin identity is required.' });
    return null;
};

const recordAuditLog = async ({
    adminId,
    action,
    targetType,
    targetId,
    targetUserId = null,
    reason = '',
    metadata = {}
}) => {
    if (!adminId) return;
    await ChatAuditLog.create({
        adminId,
        action,
        targetType,
        targetId: String(targetId || ''),
        targetUserId: toObjectId(targetUserId),
        reason: String(reason || '').trim(),
        metadata
    }).catch((err) => {
        console.error('recordAuditLog error:', err);
    });
};

const assertUserCanChat = async (userId) => {
    const userOid = toObjectId(userId);
    if (!userOid) return { allowed: true };

    const user = await UserModel.findById(userOid).lean();
    if (!user) return { allowed: true };

    if (user.chatBlocked) {
        if (user.chatBlockedUntil && new Date(user.chatBlockedUntil).getTime() <= Date.now()) {
            await UserModel.updateOne(
                { _id: userOid },
                {
                    $set: {
                        chatBlocked: false,
                        chatBlockedUntil: null,
                        chatBlockReason: ''
                    }
                }
            ).catch(() => { });
            return { allowed: true };
        }

        const untilText = user.chatBlockedUntil
            ? ` until ${new Date(user.chatBlockedUntil).toLocaleString()}`
            : ' permanently';
        const reasonText = user.chatBlockReason ? ` Reason: ${user.chatBlockReason}` : '';

        return {
            allowed: false,
            message: `Your chat access is blocked${untilText}.${reasonText}`.trim()
        };
    }

    return { allowed: true };
};

// POST /baseApi/ChatRouter/heartbeat
export const heartbeat = async (req, res) => {
    try {
        const userOid = toObjectId(resolveUserId(req));
        if (!userOid) {
            return res.status(400).json({ message: 'Valid userId is required.' });
        }

        await purgeExpiredMessages();

        await UserModel.findByIdAndUpdate(userOid, {
            $set: { updatedAt: new Date() }
        }).catch(() => { });

        return res.status(200).json({ ok: true, online: true });
    } catch {
        return res.status(500).json({ message: 'Heartbeat failed.' });
    }
};

// GET /baseApi/ChatRouter/thread
export const getOrCreateThread = async (req, res) => {
    try {
        const { otherUserId, conversationId, postId } = req.query;
        const currentOid = toObjectId(resolveUserId(req));
        if (!currentOid) {
            return res.status(400).json({ message: 'Valid userId is required.' });
        }

        await UserModel.findByIdAndUpdate(currentOid, {
            $set: { updatedAt: new Date() }
        }).catch(() => { });

        let conversation = null;

        if (conversationId) {
            const convOid = toObjectId(conversationId);
            if (!convOid) {
                return res.status(400).json({ message: 'Invalid conversationId.' });
            }
            await purgeExpiredMessages(convOid);
            conversation = await Conversation.findById(convOid).lean();
        } else {
            const otherOid = toObjectId(otherUserId);
            if (!otherOid) {
                return res
                    .status(400)
                    .json({ message: 'Valid otherUserId is required.' });
            }
            if (currentOid.equals(otherOid)) {
                return res
                    .status(400)
                    .json({ message: 'Cannot start a chat with yourself.' });
            }

            conversation = await findTwoPersonConversation(currentOid, otherOid, {
                lean: true
            });

            if (!conversation) {
                const sortedIds = [currentOid, otherOid].sort((a, b) =>
                    String(a).localeCompare(String(b))
                );
                const postOid = toObjectId(postId);

                const created = await Conversation.create({
                    participants: sortedIds,
                    ...(postOid ? { postId: postOid } : {})
                });

                conversation = await Conversation.findById(created._id).lean();
            } else {
                await purgeExpiredMessages(conversation._id);
                conversation = await Conversation.findById(conversation._id).lean();
            }
        }

        if (!conversation) {
            return res.status(404).json({ message: 'Conversation not found.' });
        }

        const viewerKey = String(currentOid);
        await markConversationAsReadInDb(String(conversation._id), viewerKey);

        const usersById = await fetchUsersMapForConversations([conversation]);
        const hydratedConversation = buildHydratedConversation(
            conversation,
            usersById,
            viewerKey,
            { unreadCount: 0 }
        );

        const deletedEntry = (conversation.deletedBy || []).find(
            (d) => String(d.userId) === viewerKey
        );
        const messageFilter = {
            conversationId: conversation._id,
            deletedFor: { $ne: currentOid }
        };
        if (deletedEntry?.deletedAt) {
            messageFilter.createdAt = { $gt: new Date(deletedEntry.deletedAt) };
        }

        const messages = await Message.find(messageFilter).sort({
            createdAt: 1
        });

        const totalUnreadCount = await computeTotalUnreadForUser(viewerKey);

        return res.status(200).json({
            conversation: hydratedConversation,
            messages,
            totalUnreadCount
        });
    } catch (err) {
        console.error('getOrCreateThread error:', err);
        return res.status(500).json({ message: 'Failed to load chat thread.' });
    }
};

// GET /baseApi/ChatRouter/conversations?userId=...
export const getConversations = async (req, res) => {
    try {
        const rawUserId = resolveUserId(req);
        if (!rawUserId) {
            return res.status(400).json({ message: 'userId is required.' });
        }

        await purgeExpiredMessages();

        const userIdStr = String(rawUserId).trim();
        const queryIds = buildIdVariants(userIdStr);

        await UserModel.findOneAndUpdate(
            { _id: { $in: queryIds } },
            { $set: { updatedAt: new Date() } }
        ).catch(() => { });

        const rawConversations = await Conversation.find({
            participants: { $in: queryIds }
        })
            .populate({
                path: 'postId',
                select: 'title sector userId',
                options: { lean: true }
            })
            .sort({ updatedAt: -1 })
            .lean();

        const conversations = rawConversations.filter((conv) => {
            const deletedEntry = (conv.deletedBy || []).find(
                (d) => String(d.userId) === userIdStr
            );
            if (!deletedEntry) return true;

            const deletedTime = new Date(deletedEntry.deletedAt || 0).getTime();
            const latestMsgTime = new Date(
                conv.lastMessage?.createdAt || conv.lastMessageAt || 0
            ).getTime();

            return latestMsgTime > deletedTime;
        });

        const [usersById, statsByConvId] = await Promise.all([
            fetchUsersMapForConversations(conversations),
            getMessageStatsByConversationIds(
                conversations.map((c) => c._id),
                userIdStr
            )
        ]);

        const enriched = conversations.map((conv) => {
            const stats = statsByConvId.get(String(conv._id)) || {
                messageCount: 0,
                unreadCount: 0
            };
            const unreadMap = unreadMapToObject(conv.unreadCounts);

            return buildHydratedConversation(conv, usersById, userIdStr, {
                unreadCounts: { ...unreadMap, [userIdStr]: stats.unreadCount },
                unreadCount: stats.unreadCount,
                messageCount: stats.messageCount
            });
        });

        const dedupedByPeer = [];
        const seenPeerKeys = new Map();

        for (const item of enriched) {
            const peerKey = item.peer?._id
                ? `peer:${String(item.peer._id)}`
                : `conv:${String(item._id)}`;

            if (!seenPeerKeys.has(peerKey)) {
                seenPeerKeys.set(peerKey, dedupedByPeer.length);
                dedupedByPeer.push(item);
            } else {
                const idx = seenPeerKeys.get(peerKey);
                const existing = dedupedByPeer[idx];
                const existingTime = new Date(
                    existing.lastMessage?.createdAt || existing.updatedAt || 0
                ).getTime();
                const incomingTime = new Date(
                    item.lastMessage?.createdAt || item.updatedAt || 0
                ).getTime();

                const preferred = incomingTime >= existingTime ? item : existing;
                const fallback = incomingTime >= existingTime ? existing : item;

                const preferredPreview = preferred.lastMessage?.text || '';
                const fallbackPreview = fallback.lastMessage?.text || '';

                dedupedByPeer[idx] = {
                    ...fallback,
                    ...preferred,
                    unreadCount: Math.max(
                        Number(existing.unreadCount || 0),
                        Number(item.unreadCount || 0)
                    ),
                    lastMessage: preferredPreview
                        ? preferred.lastMessage
                        : fallbackPreview
                            ? fallback.lastMessage
                            : preferred.lastMessage,
                    messageCount: Math.max(
                        Number(existing.messageCount || 0),
                        Number(item.messageCount || 0)
                    )
                };
            }
        }

        const totalUnreadCount = dedupedByPeer.reduce(
            (sum, c) => sum + Number(c.unreadCount || 0),
            0
        );

        return res.status(200).json({
            conversations: dedupedByPeer,
            totalUnreadCount
        });
    } catch (err) {
        console.error('getConversations error:', err);
        return res.status(500).json({
            message: 'Failed to load conversations.',
            error: err.message
        });
    }
};

// DELETE /baseApi/ChatRouter/conversations/:conversationId
export const deleteConversation = async (req, res) => {
    try {
        const userOid = toObjectId(resolveUserId(req));
        const convOid = toObjectId(req.params?.conversationId);

        if (!userOid) {
            return res.status(401).json({ message: 'Valid userId is required.' });
        }
        if (!convOid) {
            return res.status(400).json({ message: 'Invalid conversationId.' });
        }

        const conv = await Conversation.findById(convOid);
        if (!conv) {
            return res.status(404).json({ message: 'Conversation not found.' });
        }

        const isParticipant = (conv.participants || []).some(
            (p) => String(p) === String(userOid)
        );
        if (!isParticipant) {
            return res
                .status(403)
                .json({ message: 'Not authorized for this conversation.' });
        }

        const now = new Date();
        const deletedList = Array.isArray(conv.deletedBy) ? conv.deletedBy : [];
        const existingIdx = deletedList.findIndex(
            (entry) => String(entry.userId) === String(userOid)
        );

        if (existingIdx >= 0) {
            deletedList[existingIdx].deletedAt = now;
        } else {
            deletedList.push({ userId: userOid, deletedAt: now });
        }
        conv.deletedBy = deletedList;
        conv.unreadCounts = setUnreadInMapOrObj(
            conv.unreadCounts,
            String(userOid),
            0
        );

        const allDeleted =
            Array.isArray(conv.participants) &&
            conv.participants.length > 0 &&
            conv.participants.every((p) =>
                conv.deletedBy.some((d) => String(d.userId) === String(p))
            );

        if (allDeleted) {
            await Message.deleteMany({ conversationId: conv._id });
            await Conversation.findByIdAndDelete(conv._id);
            return res.status(200).json({
                success: true,
                conversationId: String(convOid),
                deleted: true,
                permanent: true
            });
        }

        await conv.save();
        return res.status(200).json({
            success: true,
            conversationId: String(convOid),
            deleted: true,
            permanent: false
        });
    } catch (err) {
        console.error('deleteConversation error:', err);
        return res.status(500).json({ message: 'Failed to delete conversation.' });
    }
};

// POST /baseApi/ChatRouter/send
export const sendMessage = async (req, res) => {
    try {
        const senderId =
            req.user?._id ||
            req.user?.id ||
            req.body?.senderId ||
            req.query?.userId ||
            null;
        const {
            recipientId,
            receiverId,
            conversationId,
            postId,
            text = '',
            replyToMessageId = '',
            replyToText = '',
            replyToSender = '',
            autoDeleteDuration = ''
        } = req.body;

        if (!senderId) {
            return res
                .status(401)
                .json({ message: 'Please sign in to send a message.' });
        }

        const blockCheck = await assertUserCanChat(senderId);
        if (!blockCheck.allowed) {
            return res.status(403).json({ message: blockCheck.message });
        }

        let targetRecipientId = recipientId || receiverId;
        if (
            !targetRecipientId &&
            postId &&
            mongoose.Types.ObjectId.isValid(String(postId))
        ) {
            const post = await Post.findById(postId).select('userId').lean();
            if (post?.userId) targetRecipientId = post.userId;
        }

        if (!targetRecipientId) {
            return res.status(400).json({ message: 'Recipient is required.' });
        }

        if (String(senderId).trim() === String(targetRecipientId).trim()) {
            return res
                .status(400)
                .json({ message: 'You cannot send a message to yourself.' });
        }

        const trimmedText = String(text || '').trim();
        const hasFile = Boolean(req.file);

        if (!trimmedText && !hasFile) {
            return res
                .status(400)
                .json({ message: 'Message text or media file is required.' });
        }

        const sId = toObjectIdIfValid(senderId);
        const rId = toObjectIdIfValid(targetRecipientId);

        if (!sId || !rId) {
            return res
                .status(400)
                .json({ message: 'Valid sender and recipient IDs are required.' });
        }

        await UserModel.findByIdAndUpdate(sId, {
            $set: { updatedAt: new Date() }
        }).catch(() => { });

        let conversation = null;

        if (
            conversationId &&
            mongoose.Types.ObjectId.isValid(String(conversationId).trim())
        ) {
            conversation = await Conversation.findById(
                String(conversationId).trim()
            );
        }

        if (!conversation) {
            conversation = await findTwoPersonConversation(sId, rId, { lean: false });
        }

        if (!conversation) {
            const sortedIds = [sId, rId].sort((a, b) =>
                String(a).localeCompare(String(b))
            );
            conversation = await Conversation.create({
                participants: sortedIds,
                postId: toObjectId(postId) || null
            });
        }

        const effectiveDuration = autoDeleteDuration
            ? normalizeAutoDelete(autoDeleteDuration)
            : normalizeAutoDelete(conversation.defaultAutoDelete);

        const ttlMs = AUTO_DELETE_MS[effectiveDuration] || 0;
        const expiresAt = ttlMs > 0 ? new Date(Date.now() + ttlMs) : null;

        const messageType = hasFile ? detectMediaType(req.file.mimetype) : 'text';
        const mediaUrl = hasFile ? `/uploads/messages/${req.file.filename}` : '';

        const replyPayload =
            replyToMessageId || replyToText
                ? {
                    messageId: String(replyToMessageId || ''),
                    text: String(replyToText || ''),
                    senderName: String(replyToSender || '')
                }
                : null;

        const message = await Message.create({
            conversationId: conversation._id,
            senderId: sId,
            recipientId: rId,
            postId: toObjectId(postId) || conversation.postId || null,
            messageType,
            text: trimmedText,
            mediaUrl,
            mediaMimeType: hasFile ? req.file.mimetype : '',
            autoDeleteDuration: effectiveDuration,
            expiresAt,
            readAt: null,
            ...(replyPayload ? { replyTo: replyPayload } : {})
        });

        const preview = buildMessagePreview(message);

        const recipientKey = String(rId);
        const senderKey = String(sId);

        const prevRecipientUnread =
            conversation.unreadCounts instanceof Map
                ? Number(conversation.unreadCounts.get(recipientKey) || 0)
                : Number((conversation.unreadCounts || {})[recipientKey] || 0);

        let updatedUnread = setUnreadInMapOrObj(
            conversation.unreadCounts,
            recipientKey,
            prevRecipientUnread + 1
        );
        updatedUnread = setUnreadInMapOrObj(updatedUnread, senderKey, 0);
        conversation.unreadCounts = updatedUnread;

        conversation.deletedBy = (conversation.deletedBy || []).filter(
            (d) =>
                String(d.userId) !== String(sId) && String(d.userId) !== String(rId)
        );

        conversation.lastMessage = {
            text: preview.text,
            messageType: preview.messageType,
            senderId: sId,
            createdAt: message.createdAt
        };
        conversation.lastMessageAt = message.createdAt;
        conversation.messageCount = Number(conversation.messageCount || 0) + 1;
        await conversation.save();

        const freshConv = await Conversation.findById(conversation._id).lean();
        const usersById = freshConv
            ? await fetchUsersMapForConversations([freshConv])
            : new Map();
        const safeConv = freshConv
            ? buildHydratedConversation(freshConv, usersById, String(sId), {
                unreadCount: 0
            })
            : conversation;

        return res.status(201).json({
            conversation: safeConv,
            message
        });
    } catch (err) {
        console.error('sendMessage error:', err);
        return res
            .status(500)
            .json({ message: 'Failed to send message.', error: err.message });
    }
};

// PATCH /baseApi/ChatRouter/conversations/:conversationId/auto-delete
export const setConversationAutoDelete = async (req, res) => {
    try {
        const userOid = toObjectId(resolveUserId(req));
        const convOid = toObjectId(req.params?.conversationId);
        const duration = normalizeAutoDelete(req.body?.defaultAutoDelete);

        if (!userOid) {
            return res.status(401).json({ message: 'Valid userId is required.' });
        }
        if (!convOid) {
            return res.status(400).json({ message: 'Invalid conversationId.' });
        }

        const conv = await Conversation.findById(convOid);
        if (!conv) {
            return res.status(404).json({ message: 'Conversation not found.' });
        }

        const isParticipant = (conv.participants || []).some(
            (p) => String(p) === String(userOid)
        );
        if (!isParticipant) {
            return res
                .status(403)
                .json({ message: 'Not authorized for this conversation.' });
        }

        conv.defaultAutoDelete = duration;
        await conv.save();

        return res.status(200).json({
            success: true,
            conversationId: String(convOid),
            defaultAutoDelete: conv.defaultAutoDelete
        });
    } catch (err) {
        console.error('setConversationAutoDelete error:', err);
        return res
            .status(500)
            .json({ message: 'Failed to update auto-delete setting.' });
    }
};

// POST /baseApi/ChatRouter/mark-read
export const markAsRead = async (req, res) => {
    try {
        const userOid = toObjectId(resolveUserId(req));
        const { conversationId } = req.body || {};

        if (!userOid) {
            return res.status(400).json({ message: 'Valid userId is required.' });
        }

        const userKey = String(userOid);

        if (conversationId) {
            const convOid = toObjectId(conversationId);
            if (!convOid) {
                return res.status(400).json({ message: 'Invalid conversationId.' });
            }
            await markConversationAsReadInDb(String(convOid), userKey);
        } else {
            const userConversations = await Conversation.find({
                participants: { $in: buildIdVariants(userKey) }
            })
                .select('_id')
                .lean();

            await Promise.all(
                userConversations.map((conv) =>
                    markConversationAsReadInDb(String(conv._id), userKey)
                )
            );
        }

        const totalUnreadCount = await computeTotalUnreadForUser(userKey);

        return res.status(200).json({ success: true, totalUnreadCount });
    } catch (err) {
        console.error('markAsRead error:', err);
        return res.status(500).json({
            message: 'Failed to mark messages as read.',
            error: err.message
        });
    }
};

// POST /baseApi/ChatRouter/mark-unread
export const markAsUnread = async (req, res) => {
    try {
        const userOid = toObjectId(resolveUserId(req));
        const convOid = toObjectId(req.body?.conversationId);

        if (!userOid) {
            return res.status(400).json({ message: 'Valid userId is required.' });
        }
        if (!convOid) {
            return res
                .status(400)
                .json({ message: 'Valid conversationId is required.' });
        }

        const conv = await Conversation.findById(convOid);
        if (!conv) {
            return res.status(404).json({ message: 'Conversation not found.' });
        }

        const isParticipant = (conv.participants || []).some(
            (p) => String(p) === String(userOid)
        );
        if (!isParticipant) {
            return res
                .status(403)
                .json({ message: 'Not authorized for this conversation.' });
        }

        const userKey = String(userOid);
        const currentUnread =
            conv.unreadCounts instanceof Map
                ? Number(conv.unreadCounts.get(userKey) || 0)
                : Number((conv.unreadCounts || {})[userKey] || 0);

        conv.unreadCounts = setUnreadInMapOrObj(
            conv.unreadCounts,
            userKey,
            Math.max(1, currentUnread)
        );
        await conv.save();

        return res.status(200).json({
            success: true,
            conversationId: String(convOid),
            unreadCount: Math.max(1, currentUnread)
        });
    } catch (err) {
        console.error('markAsUnread error:', err);
        return res
            .status(500)
            .json({ message: 'Failed to mark conversation as unread.' });
    }
};

// PATCH /baseApi/ChatRouter/messages/:messageId
export const editMessage = async (req, res) => {
    try {
        const userOid = toObjectId(resolveUserId(req));
        const msgOid = toObjectId(req.params?.messageId);
        const newText = String(req.body?.text || '').trim();

        if (!userOid) {
            return res.status(401).json({ message: 'Valid userId is required.' });
        }
        if (!msgOid) {
            return res.status(400).json({ message: 'Invalid messageId.' });
        }
        if (!newText) {
            return res
                .status(400)
                .json({ message: 'Edited message text is required.' });
        }

        const message = await Message.findById(msgOid);
        if (!message) {
            return res.status(404).json({ message: 'Message not found.' });
        }
        if (message.deletedAt) {
            return res
                .status(400)
                .json({ message: 'Cannot edit a deleted message.' });
        }
        if (String(message.senderId) !== String(userOid)) {
            return res
                .status(403)
                .json({ message: 'Only the sender can edit this message.' });
        }
        if (
            message.messageType !== 'text' &&
            !String(message.text || '').trim()
        ) {
            return res
                .status(400)
                .json({ message: 'Media-only messages cannot be text-edited.' });
        }

        const elapsed = Date.now() - new Date(message.createdAt).getTime();
        if (elapsed > EDIT_WINDOW_MS) {
            return res
                .status(400)
                .json({ message: 'Edit time window (15 minutes) has expired.' });
        }

        message.text = newText;
        message.isEdited = true;
        message.editedAt = new Date();
        await message.save();

        await syncConversationLastMessage(message.conversationId);

        return res.status(200).json({ message });
    } catch (err) {
        console.error('editMessage error:', err);
        return res.status(500).json({ message: 'Failed to edit message.' });
    }
};

// DELETE /baseApi/ChatRouter/messages/:messageId
export const deleteMessage = async (req, res) => {
    try {
        const userOid = toObjectId(resolveUserId(req));
        const msgOid = toObjectId(req.params?.messageId);
        const scope = String(
            req.body?.scope || req.query?.scope || 'me'
        ).toLowerCase();

        if (!userOid) {
            return res.status(401).json({ message: 'Valid userId is required.' });
        }
        if (!msgOid) {
            return res.status(400).json({ message: 'Invalid messageId.' });
        }
        if (!['me', 'everyone'].includes(scope)) {
            return res
                .status(400)
                .json({ message: "scope must be 'me' or 'everyone'." });
        }

        const message = await Message.findById(msgOid);
        if (!message) {
            return res.status(404).json({ message: 'Message not found.' });
        }

        const conv = await Conversation.findById(message.conversationId).lean();
        const isParticipant = (conv?.participants || []).some(
            (p) => String(p) === String(userOid)
        );
        if (!isParticipant) {
            return res
                .status(403)
                .json({ message: 'Not authorized for this conversation.' });
        }

        if (scope === 'me') {
            await Message.updateOne(
                { _id: msgOid },
                { $addToSet: { deletedFor: userOid } }
            );
            return res
                .status(200)
                .json({ success: true, scope: 'me', messageId: String(msgOid) });
        }

        if (String(message.senderId) !== String(userOid)) {
            return res
                .status(403)
                .json({ message: 'Only the sender can delete for everyone.' });
        }

        message.text = '';
        message.mediaUrl = '';
        message.mediaMimeType = '';
        message.isPinned = false;
        message.expiresAt = null;
        message.deletedAt = new Date();
        message.deletedBy = userOid;
        await message.save();

        await syncConversationLastMessage(message.conversationId);

        return res.status(200).json({ success: true, scope: 'everyone', message });
    } catch (err) {
        console.error('deleteMessage error:', err);
        return res.status(500).json({ message: 'Failed to delete message.' });
    }
};

// PATCH /baseApi/ChatRouter/messages/:messageId/pin
export const togglePinMessage = async (req, res) => {
    try {
        const userOid = toObjectId(resolveUserId(req));
        const msgOid = toObjectId(req.params?.messageId);

        if (!userOid) {
            return res.status(401).json({ message: 'Valid userId is required.' });
        }
        if (!msgOid) {
            return res.status(400).json({ message: 'Invalid messageId.' });
        }

        const message = await Message.findById(msgOid);
        if (!message) {
            return res.status(404).json({ message: 'Message not found.' });
        }
        if (message.deletedAt) {
            return res.status(400).json({ message: 'Cannot pin a deleted message.' });
        }

        const conv = await Conversation.findById(message.conversationId).lean();
        const isParticipant = (conv?.participants || []).some(
            (p) => String(p) === String(userOid)
        );
        if (!isParticipant) {
            return res
                .status(403)
                .json({ message: 'Not authorized for this conversation.' });
        }

        const nextPinned = !Boolean(message.isPinned);
        message.isPinned = nextPinned;
        message.pinnedAt = nextPinned ? new Date() : null;
        message.pinnedBy = nextPinned ? userOid : null;
        await message.save();

        return res.status(200).json({ success: true, message });
    } catch (err) {
        console.error('togglePinMessage error:', err);
        return res.status(500).json({ message: 'Failed to toggle pin status.' });
    }
};

// POST /baseApi/ChatRouter/messages/:messageId/star
export const toggleStarMessage = async (req, res) => {
    try {
        const userOid = toObjectId(resolveUserId(req));
        const msgOid = toObjectId(req.params?.messageId);

        if (!userOid) {
            return res.status(401).json({ message: 'Valid userId is required.' });
        }
        if (!msgOid) {
            return res.status(400).json({ message: 'Invalid messageId.' });
        }

        const message = await Message.findById(msgOid);
        if (!message) {
            return res.status(404).json({ message: 'Message not found.' });
        }
        if (message.deletedAt) {
            return res
                .status(400)
                .json({ message: 'Cannot star a deleted message.' });
        }

        const currentList = Array.isArray(message.starredBy)
            ? message.starredBy
            : [];
        const exists = currentList.some((id) => String(id) === String(userOid));

        await Message.updateOne(
            { _id: msgOid },
            exists
                ? { $pull: { starredBy: userOid } }
                : { $addToSet: { starredBy: userOid } }
        );

        const updated = await Message.findById(msgOid).lean();
        return res.status(200).json({ success: true, message: updated });
    } catch (err) {
        console.error('toggleStarMessage error:', err);
        return res.status(500).json({ message: 'Failed to toggle star status.' });
    }
};

// POST /baseApi/ChatRouter/messages/forward
export const forwardMessage = async (req, res) => {
    try {
        const senderOid = toObjectId(resolveUserId(req));
        const sourceMsgOid = toObjectId(req.body?.messageId);
        const targetRecipientOid = toObjectId(
            req.body?.recipientId || req.body?.receiverId
        );
        const targetConvOid = toObjectId(req.body?.conversationId);

        if (!senderOid) {
            return res
                .status(401)
                .json({ message: 'Valid sender userId is required.' });
        }

        const blockCheck = await assertUserCanChat(senderOid);
        if (!blockCheck.allowed) {
            return res.status(403).json({ message: blockCheck.message });
        }

        if (!sourceMsgOid) {
            return res
                .status(400)
                .json({ message: 'Valid source messageId is required.' });
        }

        const sourceMsg = await Message.findById(sourceMsgOid).lean();
        if (!sourceMsg) {
            return res.status(404).json({ message: 'Source message not found.' });
        }
        if (sourceMsg.deletedAt) {
            return res
                .status(400)
                .json({ message: 'Deleted messages cannot be forwarded.' });
        }

        const ageMs = Date.now() - new Date(sourceMsg.createdAt).getTime();
        if (ageMs > FORWARD_WINDOW_MS) {
            return res.status(400).json({
                message:
                    'Forwarding is restricted to messages sent within the last 24 hours.'
            });
        }

        let targetConv = null;
        let recipientId = targetRecipientOid;

        if (targetConvOid) {
            targetConv = await Conversation.findById(targetConvOid);
            if (!targetConv) {
                return res
                    .status(404)
                    .json({ message: 'Target conversation not found.' });
            }
            const otherParticipant = (targetConv.participants || []).find(
                (p) => String(p) !== String(senderOid)
            );
            recipientId = recipientId || toObjectId(otherParticipant);
        }

        if (!recipientId) {
            return res.status(400).json({
                message: 'Valid target recipientId or conversationId is required.'
            });
        }
        if (String(recipientId) === String(senderOid)) {
            return res
                .status(400)
                .json({ message: 'Cannot forward a message to yourself.' });
        }

        if (!targetConv) {
            targetConv = await findTwoPersonConversation(senderOid, recipientId, {
                lean: false
            });
        }
        if (!targetConv) {
            const sortedIds = [senderOid, recipientId].sort((a, b) =>
                String(a).localeCompare(String(b))
            );
            targetConv = await Conversation.create({ participants: sortedIds });
        }

        const effectiveDuration = normalizeAutoDelete(targetConv.defaultAutoDelete);
        const ttlMs = AUTO_DELETE_MS[effectiveDuration] || 0;
        const expiresAt = ttlMs > 0 ? new Date(Date.now() + ttlMs) : null;

        const senderUser = await UserModel.findById(sourceMsg.senderId)
            .select('userName email')
            .lean();
        const senderName = pickText(
            senderUser?.userName,
            senderUser?.email?.split('@')[0],
            'Member'
        );

        const forwardedMsg = await Message.create({
            conversationId: targetConv._id,
            senderId: senderOid,
            recipientId,
            messageType: sourceMsg.messageType,
            text: sourceMsg.text,
            mediaUrl: sourceMsg.mediaUrl,
            mediaMimeType: sourceMsg.mediaMimeType,
            autoDeleteDuration: effectiveDuration,
            expiresAt,
            readAt: null,
            forwardedFrom: {
                messageId: String(sourceMsg._id),
                senderId: String(sourceMsg.senderId),
                senderName,
                conversationId: String(sourceMsg.conversationId),
                originalCreatedAt: sourceMsg.createdAt
            }
        });

        const preview = buildMessagePreview(forwardedMsg);
        const recipientKey = String(recipientId);
        const senderKey = String(senderOid);
        const prevUnread =
            targetConv.unreadCounts instanceof Map
                ? Number(targetConv.unreadCounts.get(recipientKey) || 0)
                : Number((targetConv.unreadCounts || {})[recipientKey] || 0);

        let updatedUnread = setUnreadInMapOrObj(
            targetConv.unreadCounts,
            recipientKey,
            prevUnread + 1
        );
        updatedUnread = setUnreadInMapOrObj(updatedUnread, senderKey, 0);
        targetConv.unreadCounts = updatedUnread;
        targetConv.deletedBy = (targetConv.deletedBy || []).filter(
            (d) =>
                String(d.userId) !== String(senderOid) &&
                String(d.userId) !== String(recipientId)
        );
        targetConv.lastMessage = {
            text: preview.text,
            messageType: preview.messageType,
            senderId: senderOid,
            createdAt: forwardedMsg.createdAt
        };
        targetConv.lastMessageAt = forwardedMsg.createdAt;
        targetConv.messageCount = Number(targetConv.messageCount || 0) + 1;
        await targetConv.save();

        return res.status(201).json({
            conversation: targetConv,
            message: forwardedMsg
        });
    } catch (err) {
        console.error('forwardMessage error:', err);
        return res.status(500).json({ message: 'Failed to forward message.' });
    }
};

// POST /baseApi/ChatRouter/reports
export const reportChatItem = async (req, res) => {
    try {
        const reporterOid = toObjectId(resolveUserId(req));
        const targetType = String(req.body?.targetType || '').toLowerCase().trim();
        const targetOid = toObjectId(req.body?.targetId);
        const reason = String(req.body?.reason || '').trim();

        if (!reporterOid) {
            return res.status(401).json({ message: 'Valid userId is required.' });
        }
        if (!['message', 'conversation'].includes(targetType)) {
            return res
                .status(400)
                .json({ message: "targetType must be 'message' or 'conversation'." });
        }
        if (!targetOid) {
            return res.status(400).json({ message: 'Valid targetId is required.' });
        }
        if (!reason) {
            return res.status(400).json({ message: 'Report reason is required.' });
        }

        let conversationId = toObjectId(req.body?.conversationId);

        if (targetType === 'message') {
            const msg = await Message.findById(targetOid).select('conversationId').lean();
            if (!msg) {
                return res.status(404).json({ message: 'Message not found.' });
            }
            conversationId = msg.conversationId;
        } else {
            const conv = await Conversation.findById(targetOid).select('_id').lean();
            if (!conv) {
                return res.status(404).json({ message: 'Conversation not found.' });
            }
            conversationId = conv._id;
        }

        const report = await ChatReport.create({
            targetType,
            targetId: targetOid,
            conversationId,
            reportedBy: reporterOid,
            reason
        });

        return res.status(201).json({ success: true, report });
    } catch (err) {
        console.error('reportChatItem error:', err);
        return res.status(500).json({ message: 'Failed to submit report.' });
    }
};

// --- SUPER ADMIN ENDPOINTS ---

// GET /baseApi/ChatRouter/admin/overview
export const getAdminChatOverview = async (req, res) => {
    try {
        const admin = await requireSuperAdmin(req, res);
        if (!admin) return;

        const now = new Date();
        const startOfToday = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate()
        );

        const [
            totalConversations,
            totalMessages,
            openReports,
            blockedUsersCount,
            actionsToday
        ] = await Promise.all([
            Conversation.countDocuments({}),
            Message.countDocuments({ deletedAt: null }),
            ChatReport.countDocuments({ status: 'open' }),
            UserModel.countDocuments({
                chatBlocked: true,
                $or: [{ chatBlockedUntil: null }, { chatBlockedUntil: { $gt: now } }]
            }),
            ChatAuditLog.countDocuments({ createdAt: { $gte: startOfToday } })
        ]);

        return res.status(200).json({
            stats: {
                totalConversations,
                totalMessages,
                openReports,
                blockedUsersCount,
                actionsToday
            }
        });
    } catch (err) {
        console.error('getAdminChatOverview error:', err);
        return res.status(500).json({ message: 'Failed to load chat overview.' });
    }
};

// GET /baseApi/ChatRouter/admin/conversations
export const getAdminConversations = async (req, res) => {
    try {
        const admin = await requireSuperAdmin(req, res);
        if (!admin) return;

        const search = String(req.query?.search || '').trim().toLowerCase();
        const sectorFilter = String(req.query?.sector || '').trim().toLowerCase();
        const reportedOnly = String(req.query?.reportedOnly || '').toLowerCase() === 'true';

        const rawConversations = await Conversation.find({})
            .populate({
                path: 'postId',
                select: 'title sector userId',
                options: { lean: true }
            })
            .sort({ lastMessageAt: -1, updatedAt: -1 })
            .lean();

        const convIds = rawConversations.map((c) => c._id);
        const [usersById, statsByConvId, openReportCounts] = await Promise.all([
            fetchUsersMapForConversations(rawConversations),
            getMessageStatsByConversationIds(convIds, ''),
            ChatReport.aggregate([
                { $match: { conversationId: { $in: convIds }, status: 'open' } },
                { $group: { _id: '$conversationId', count: { $sum: 1 } } }
            ]).catch(() => [])
        ]);

        const reportMap = new Map(
            openReportCounts.map((r) => [String(r._id), Number(r.count || 0)])
        );

        let list = rawConversations.map((conv) => {
            const hydrated = buildHydratedConversation(conv, usersById, '', {
                messageCount:
                    statsByConvId.get(String(conv._id))?.messageCount ??
                    Number(conv.messageCount || 0),
                openReportCount: reportMap.get(String(conv._id)) || 0
            });
            return hydrated;
        });

        if (reportedOnly) {
            list = list.filter((c) => c.openReportCount > 0);
        }

        if (sectorFilter) {
            list = list.filter((c) => {
                const postSector = String(c.postId?.sector || '').toLowerCase();
                const participantSectorMatch = (c.participants || []).some((p) =>
                    String(p.sector || '').toLowerCase().includes(sectorFilter)
                );
                return postSector.includes(sectorFilter) || participantSectorMatch;
            });
        }

        if (search) {
            list = list.filter((c) => {
                const previewText = String(c.lastMessage?.text || '').toLowerCase();
                const participantMatch = (c.participants || []).some(
                    (p) =>
                        String(p.name || '').toLowerCase().includes(search) ||
                        String(p.userName || '').toLowerCase().includes(search) ||
                        String(p.email || '').toLowerCase().includes(search) ||
                        String(p.sector || '').toLowerCase().includes(search)
                );
                return previewText.includes(search) || participantMatch;
            });
        }

        return res.status(200).json({ conversations: list });
    } catch (err) {
        console.error('getAdminConversations error:', err);
        return res
            .status(500)
            .json({ message: 'Failed to load all conversations.' });
    }
};

// GET /baseApi/ChatRouter/admin/conversations/:conversationId/messages
export const getAdminConversationMessages = async (req, res) => {
    try {
        const admin = await requireSuperAdmin(req, res);
        if (!admin) return;

        const convOid = toObjectId(req.params?.conversationId);
        if (!convOid) {
            return res.status(400).json({ message: 'Invalid conversationId.' });
        }

        const conv = await Conversation.findById(convOid).lean();
        if (!conv) {
            return res.status(404).json({ message: 'Conversation not found.' });
        }

        const [messages, usersById, reports] = await Promise.all([
            Message.find({ conversationId: convOid }).sort({ createdAt: 1 }).lean(),
            fetchUsersMapForConversations([conv]),
            ChatReport.find({ conversationId: convOid })
                .sort({ createdAt: -1 })
                .lean()
        ]);

        const hydratedConv = buildHydratedConversation(conv, usersById, '');

        return res.status(200).json({
            conversation: hydratedConv,
            messages,
            reports
        });
    } catch (err) {
        console.error('getAdminConversationMessages error:', err);
        return res
            .status(500)
            .json({ message: 'Failed to load conversation messages.' });
    }
};

// DELETE /baseApi/ChatRouter/admin/messages/:messageId
export const adminDeleteMessage = async (req, res) => {
    try {
        const admin = await requireSuperAdmin(req, res);
        if (!admin) return;

        const msgOid = toObjectId(req.params?.messageId);
        if (!msgOid) {
            return res.status(400).json({ message: 'Invalid messageId.' });
        }

        const reason = String(req.body?.reason || req.query?.reason || '').trim();
        const hardDelete =
            String(req.body?.hardDelete || req.query?.hardDelete || '').toLowerCase() ===
            'true';

        const message = await Message.findById(msgOid);
        if (!message) {
            return res.status(404).json({ message: 'Message not found.' });
        }

        const convId = message.conversationId;
        const senderId = message.senderId;

        if (hardDelete) {
            await Message.findByIdAndDelete(msgOid);
        } else {
            message.text = '';
            message.mediaUrl = '';
            message.mediaMimeType = '';
            message.isPinned = false;
            message.expiresAt = null;
            message.deletedAt = new Date();
            message.deletedBy = admin._id || null;
            await message.save();
        }

        await syncConversationLastMessage(convId);

        await recordAuditLog({
            adminId: admin._id,
            action: 'delete_message',
            targetType: 'message',
            targetId: String(msgOid),
            targetUserId: senderId,
            reason,
            metadata: { conversationId: String(convId), hardDelete }
        });

        return res.status(200).json({
            success: true,
            messageId: String(msgOid),
            hardDelete
        });
    } catch (err) {
        console.error('adminDeleteMessage error:', err);
        return res
            .status(500)
            .json({ message: 'Failed to delete message as admin.' });
    }
};

// DELETE /baseApi/ChatRouter/admin/conversations/:conversationId
export const adminDeleteConversation = async (req, res) => {
    try {
        const admin = await requireSuperAdmin(req, res);
        if (!admin) return;

        const convOid = toObjectId(req.params?.conversationId);
        if (!convOid) {
            return res.status(400).json({ message: 'Invalid conversationId.' });
        }

        const reason = String(req.body?.reason || req.query?.reason || '').trim();
        const conv = await Conversation.findById(convOid).lean();
        if (!conv) {
            return res.status(404).json({ message: 'Conversation not found.' });
        }

        const deletedMsgCount = await Message.countDocuments({
            conversationId: convOid
        });

        await Promise.all([
            Message.deleteMany({ conversationId: convOid }),
            ChatReport.deleteMany({ conversationId: convOid }),
            Conversation.findByIdAndDelete(convOid)
        ]);

        await recordAuditLog({
            adminId: admin._id,
            action: 'delete_conversation',
            targetType: 'conversation',
            targetId: String(convOid),
            targetUserId: conv.participants?.[0] || null,
            reason,
            metadata: {
                participants: (conv.participants || []).map(String),
                deletedMsgCount
            }
        });

        return res.status(200).json({
            success: true,
            conversationId: String(convOid),
            deletedMsgCount
        });
    } catch (err) {
        console.error('adminDeleteConversation error:', err);
        return res
            .status(500)
            .json({ message: 'Failed to delete conversation as admin.' });
    }
};

// PATCH /baseApi/ChatRouter/admin/users/:userId/block-chat
export const adminSetUserChatBlock = async (req, res) => {
    try {
        const admin = await requireSuperAdmin(req, res);
        if (!admin) return;

        const targetUserOid = toObjectId(req.params?.userId);
        if (!targetUserOid) {
            return res.status(400).json({ message: 'Invalid userId.' });
        }

        const blocked = Boolean(req.body?.blocked);
        const duration = String(req.body?.duration || 'permanent')
            .trim()
            .toLowerCase();
        const reason = String(req.body?.reason || '').trim();

        const targetUser = await UserModel.findById(targetUserOid);
        if (!targetUser) {
            return res.status(404).json({ message: 'Target user not found.' });
        }

        if (blocked && String(targetUser.role || '').toLowerCase() === 'superadmin') {
            return res
                .status(400)
                .json({ message: 'Cannot block a Super Admin from chat.' });
        }

        let chatBlockedUntil = null;
        if (blocked && duration !== 'permanent') {
            const ms = BLOCK_DURATION_MS[duration];
            if (!ms) {
                return res.status(400).json({
                    message: "duration must be 'permanent', '1h', '24h', '7d', or '30d'."
                });
            }
            chatBlockedUntil = new Date(Date.now() + ms);
        }

        targetUser.chatBlocked = blocked;
        targetUser.chatBlockedUntil = blocked ? chatBlockedUntil : null;
        targetUser.chatBlockReason = blocked ? reason : '';
        targetUser.chatBlockedBy = blocked ? admin._id || null : null;
        targetUser.chatBlockedAt = blocked ? new Date() : null;
        await targetUser.save();

        await recordAuditLog({
            adminId: admin._id,
            action: blocked ? 'block_chat' : 'unblock_chat',
            targetType: 'user',
            targetId: String(targetUserOid),
            targetUserId: targetUserOid,
            reason,
            metadata: {
                duration: blocked ? duration : 'none',
                chatBlockedUntil: targetUser.chatBlockedUntil
            }
        });

        return res.status(200).json({
            success: true,
            user: formatUserProfile(targetUser.toObject())
        });
    } catch (err) {
        console.error('adminSetUserChatBlock error:', err);
        return res
            .status(500)
            .json({ message: 'Failed to update user chat block status.' });
    }
};

// GET /baseApi/ChatRouter/admin/reports
export const getAdminChatReports = async (req, res) => {
    try {
        const admin = await requireSuperAdmin(req, res);
        if (!admin) return;

        const statusFilter = String(req.query?.status || '').trim().toLowerCase();
        const query = {};
        if (['open', 'resolved', 'dismissed'].includes(statusFilter)) {
            query.status = statusFilter;
        }

        const reports = await ChatReport.find(query)
            .populate({ path: 'reportedBy', select: 'userName email role sector' })
            .populate({ path: 'resolvedBy', select: 'userName email role' })
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({ reports });
    } catch (err) {
        console.error('getAdminChatReports error:', err);
        return res.status(500).json({ message: 'Failed to load chat reports.' });
    }
};

// PATCH /baseApi/ChatRouter/admin/reports/:reportId
export const adminResolveChatReport = async (req, res) => {
    try {
        const admin = await requireSuperAdmin(req, res);
        if (!admin) return;

        const reportOid = toObjectId(req.params?.reportId);
        if (!reportOid) {
            return res.status(400).json({ message: 'Invalid reportId.' });
        }

        const status = String(req.body?.status || 'resolved')
            .trim()
            .toLowerCase();
        if (!['resolved', 'dismissed', 'open'].includes(status)) {
            return res.status(400).json({
                message: "status must be 'open', 'resolved', or 'dismissed'."
            });
        }

        const adminNote = String(req.body?.adminNote || '').trim();

        const report = await ChatReport.findById(reportOid);
        if (!report) {
            return res.status(404).json({ message: 'Report not found.' });
        }

        report.status = status;
        report.adminNote = adminNote;
        report.resolvedBy = status === 'open' ? null : admin._id || null;
        report.resolvedAt = status === 'open' ? null : new Date();
        await report.save();

        if (status !== 'open') {
            await recordAuditLog({
                adminId: admin._id,
                action: status === 'dismissed' ? 'dismiss_report' : 'resolve_report',
                targetType: 'report',
                targetId: String(reportOid),
                targetUserId: report.reportedBy,
                reason: adminNote,
                metadata: {
                    targetType: report.targetType,
                    targetId: String(report.targetId),
                    conversationId: report.conversationId
                        ? String(report.conversationId)
                        : null
                }
            });
        }

        return res.status(200).json({ success: true, report });
    } catch (err) {
        console.error('adminResolveChatReport error:', err);
        return res.status(500).json({ message: 'Failed to update report status.' });
    }
};

// GET /baseApi/ChatRouter/admin/audit-logs
export const getAdminChatAuditLogs = async (req, res) => {
    try {
        const admin = await requireSuperAdmin(req, res);
        if (!admin) return;

        const limit = Math.min(100, Math.max(1, Number(req.query?.limit || 50)));

        const logs = await ChatAuditLog.find({})
            .populate({ path: 'adminId', select: 'userName email role' })
            .populate({ path: 'targetUserId', select: 'userName email role sector' })
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        return res.status(200).json({ logs });
    } catch (err) {
        console.error('getAdminChatAuditLogs error:', err);
        return res
            .status(500)
            .json({ message: 'Failed to load chat audit logs.' });
    }
};



export const getChatStats = async (req, res) => {
  try {
    const rawUserId = String(req.query.userId || req.user?._id || '').trim();
    const userObjectId = toObjectIdIfValid(rawUserId);

    const activeMessageFilter = {
      $or: [{ deletedForEveryone: { $ne: true } }, { deletedAt: { $exists: false } }, { deletedAt: null }]
    };

    const [
      totalConversations,
      totalMessages,
      mediaMessages,
      conversationsSample
    ] = await Promise.all([
      Conversation.countDocuments({}),
      Message.countDocuments(activeMessageFilter),
      Message.countDocuments({
        ...activeMessageFilter,
        messageType: { $in: ['image', 'video', 'audio'] }
      }),
      Conversation.find({})
        .select('unreadCounts')
        .lean()
    ]);

    let unreadMessages = 0;

    if (rawUserId) {
      unreadMessages = conversationsSample.reduce((sum, conv) => {
        const counts = conv?.unreadCounts;
        if (!counts) return sum;

        if (counts instanceof Map) {
          return sum + Math.max(0, Number(counts.get(rawUserId) || 0));
        }
        if (typeof counts === 'object') {
          return sum + Math.max(0, Number(counts[rawUserId] || 0));
        }
        return sum;
      }, 0);
    } else {
      // Fallback total across all unread map entries if no userId is passed
      unreadMessages = conversationsSample.reduce((sum, conv) => {
        const counts = conv?.unreadCounts;
        if (!counts || typeof counts !== 'object') return sum;
        const vals =
          counts instanceof Map ? Array.from(counts.values()) : Object.values(counts);
        return (
          sum +
          vals.reduce((acc, v) => acc + Math.max(0, Number(v || 0)), 0)
        );
      }, 0);
    }

    const userConversationsCount = userObjectId
      ? await Conversation.countDocuments({
          participants: userObjectId
        })
      : totalConversations;

    return res.status(200).json({
      success: true,
      totalConversations,
      userConversationsCount,
      totalMessages,
      unreadMessages,
      mediaMessages
    });
  } catch (err) {
    console.error('getChatStats error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to load chat statistics.'
    });
  }
};