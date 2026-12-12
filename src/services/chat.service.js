import { Op, fn, col } from "sequelize";

import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";

const pairFilter = (userId, otherUserId) => [
    {
        participantOneId: userId,
        participantTwoId: otherUserId,
    },
    {
        participantOneId: otherUserId,
        participantTwoId: userId,
    },
];

const getConversationForUser = async (
    userId,
    conversationId
) => {
    const conversation = await Conversation.findOne({
        where: {
            id: conversationId,
            [Op.or]: [
                { participantOneId: userId },
                { participantTwoId: userId },
            ],
        },
    });

    if (!conversation) {
        throw new AppError("Conversation not found.", 404);
    }

    return conversation;
};

export const startConversationService = async (
    userId,
    {
        otherUserId,
        rideId = null,
        bookingId = null,
    }
) => {
    if (otherUserId === userId) {
        throw new AppError(
            "You cannot start a conversation with yourself.",
            400
        );
    }

    const otherUser = await User.findByPk(otherUserId);

    if (!otherUser) {
        throw new AppError("User not found.", 404);
    }

    const existing = await Conversation.findOne({
        where: {
            [Op.or]: pairFilter(userId, otherUserId),
            rideId: rideId || null,
        },
    });

    if (existing) {
        return { conversation: existing, created: false };
    }

    const conversation = await Conversation.create({
        participantOneId: userId,
        participantTwoId: otherUserId,
        rideId,
        bookingId,
    });

    return { conversation, created: true };
};

export const getMyConversationsService = async (userId) => {
    const conversations = await Conversation.findAll({
        where: {
            [Op.or]: [
                { participantOneId: userId },
                { participantTwoId: userId },
            ],
        },
        order: [["updatedAt", "DESC"]],
    });

    const ids = conversations.map((c) => c.id);

    const otherIds = conversations.map((c) =>
        c.participantOneId === userId
            ? c.participantTwoId
            : c.participantOneId
    );

    const users = otherIds.length
        ? await User.findAll({
              where: { id: { [Op.in]: otherIds } },
              attributes: [
                  "id",
                  "firstName",
                  "lastName",
                  "role",
              ],
          })
        : [];

    const userMap = new Map(users.map((u) => [u.id, u]));

    const unreadRows = ids.length
        ? await Message.findAll({
              attributes: [
                  "conversationId",
                  [fn("COUNT", col("id")), "count"],
              ],
              where: {
                  conversationId: { [Op.in]: ids },
                  senderId: { [Op.ne]: userId },
                  readAt: null,
              },
              group: ["conversationId"],
              raw: true,
          })
        : [];

    const unreadMap = new Map(
        unreadRows.map((row) => [
            row.conversationId,
            Number(row.count),
        ])
    );

    return conversations.map((c) => {
        const otherId =
            c.participantOneId === userId
                ? c.participantTwoId
                : c.participantOneId;

        const other = userMap.get(otherId);

        return {
            id: c.id,
            otherUser: other
                ? {
                      id: other.id,
                      firstName: other.firstName,
                      lastName: other.lastName,
                      role: other.role,
                  }
                : { id: otherId },
            rideId: c.rideId,
            bookingId: c.bookingId,
            lastMessageAt: c.lastMessageAt,
            unreadCount: unreadMap.get(c.id) || 0,
        };
    });
};

export const getMessagesService = async (
    userId,
    conversationId,
    query = {}
) => {
    await getConversationForUser(userId, conversationId);

    const limit = Math.min(
        Math.max(parseInt(query.limit, 10) || 20, 1),
        100
    );
    const offset = Math.max(parseInt(query.offset, 10) || 0, 0);

    const { rows, count } = await Message.findAndCountAll({
        where: { conversationId },
        order: [["createdAt", "DESC"]],
        limit,
        offset,
    });

    return { total: count, limit, offset, items: rows };
};

export const sendMessageService = async (
    userId,
    conversationId,
    body
) => {
    const conversation = await getConversationForUser(
        userId,
        conversationId
    );

    const message = await Message.create({
        conversationId,
        senderId: userId,
        body,
    });

    conversation.lastMessageAt = message.createdAt;

    await conversation.save();

    return message;
};

export const markConversationReadService = async (
    userId,
    conversationId
) => {
    await getConversationForUser(userId, conversationId);

    const [updated] = await Message.update(
        { readAt: new Date() },
        {
            where: {
                conversationId,
                senderId: { [Op.ne]: userId },
                readAt: null,
            },
        }
    );

    return { updated };
};
