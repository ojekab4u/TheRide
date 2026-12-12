import {
    startConversationService,
    getMyConversationsService,
    getMessagesService,
    sendMessageService,
    markConversationReadService,
} from "../services/chat.service.js";

import { successResponse } from "../utils/response.js";

export const startConversation = async (
    req,
    res,
    next
) => {
    try {

        const { conversation, created } =
            await startConversationService(
                req.user.id,
                req.body
            );

        return successResponse(
            res,
            created ? 201 : 200,
            created
                ? "Conversation created successfully."
                : "Conversation already exists.",
            conversation
        );

    } catch (error) {

        next(error);

    }
};

export const getMyConversations = async (
    req,
    res,
    next
) => {
    try {

        const conversations =
            await getMyConversationsService(
                req.user.id
            );

        return successResponse(
            res,
            200,
            "Conversations retrieved successfully.",
            conversations
        );

    } catch (error) {

        next(error);

    }
};

export const getMessages = async (
    req,
    res,
    next
) => {
    try {

        const messages = await getMessagesService(
            req.user.id,
            req.params.id,
            req.query
        );

        return successResponse(
            res,
            200,
            "Messages retrieved successfully.",
            messages
        );

    } catch (error) {

        next(error);

    }
};

export const sendMessage = async (
    req,
    res,
    next
) => {
    try {

        const message = await sendMessageService(
            req.user.id,
            req.params.id,
            req.body.body
        );

        return successResponse(
            res,
            201,
            "Message sent successfully.",
            message
        );

    } catch (error) {

        next(error);

    }
};

export const markConversationRead = async (
    req,
    res,
    next
) => {
    try {

        const result = await markConversationReadService(
            req.user.id,
            req.params.id
        );

        return successResponse(
            res,
            200,
            "Conversation marked as read.",
            result
        );

    } catch (error) {

        next(error);

    }
};
