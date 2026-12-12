import { Server } from "socket.io";
import { Op } from "sequelize";
import jwt from "jsonwebtoken";

import User from "../models/user.model.js";
import Conversation from "../models/conversation.model.js";
import {
    sendMessageService,
    markConversationReadService,
} from "../services/chat.service.js";

const conversationRoom = (conversationId) =>
    `conversation:${conversationId}`;

const corsOrigins = [
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "https://corporate-portal-lilac.vercel.app",
];

const authenticateSocket = async (socket, next) => {
    try {
        const token =
            socket.handshake.auth?.token ||
            socket.handshake.query?.token;

        if (!token) {
            return next(new Error("Not authorized."));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findByPk(decoded.id);

        if (!user) {
            return next(new Error("Not authorized."));
        }

        socket.user = user;

        next();
    } catch (error) {
        next(new Error("Not authorized."));
    }
};

const getParticipantConversation = async (
    conversationId,
    userId
) => {
    return await Conversation.findOne({
        where: {
            id: conversationId,
            [Op.or]: [
                { participantOneId: userId },
                { participantTwoId: userId },
            ],
        },
    });
};

export const initializeSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: corsOrigins,
            credentials: true,
        },
    });

    io.use(authenticateSocket);

    io.on("connection", (socket) => {
        socket.on("conversation:join", async (payload, ack) => {
            try {
                const conversationId = payload?.conversationId;

                const conversation =
                    await getParticipantConversation(
                        conversationId,
                        socket.user.id
                    );

                if (!conversation) {
                    throw new Error("Conversation not found.");
                }

                socket.join(conversationRoom(conversationId));

                ack?.({ ok: true, conversationId });
            } catch (error) {
                ack?.({ ok: false, error: error.message });
            }
        });

        socket.on("message:send", async (payload, ack) => {
            try {
                const { conversationId, body } = payload || {};

                if (
                    !body ||
                    !String(body).trim() ||
                    String(body).length > 2000
                ) {
                    throw new Error(
                        "Message must be between 1 and 2000 characters."
                    );
                }

                // The service verifies that the sender participates.
                const message = await sendMessageService(
                    socket.user.id,
                    conversationId,
                    String(body).trim()
                );

                io.to(conversationRoom(conversationId)).emit(
                    "message:new",
                    message
                );

                ack?.({ ok: true, message });
            } catch (error) {
                ack?.({ ok: false, error: error.message });
            }
        });

        socket.on("conversation:read", async (payload, ack) => {
            try {
                const conversationId = payload?.conversationId;

                const result =
                    await markConversationReadService(
                        socket.user.id,
                        conversationId
                    );

                io.to(conversationRoom(conversationId)).emit(
                    "conversation:read",
                    {
                        conversationId,
                        readerId: socket.user.id,
                        ...result,
                    }
                );

                ack?.({ ok: true, ...result });
            } catch (error) {
                ack?.({ ok: false, error: error.message });
            }
        });
    });

    return io;
};
