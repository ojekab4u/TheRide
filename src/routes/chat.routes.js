import express from "express";

import protect from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
    startConversation,
    getMyConversations,
    getMessages,
    sendMessage,
    markConversationRead,
} from "../controllers/chat.controller.js";

import {
    startConversationValidator,
    sendMessageValidator,
} from "../validators/chat.validator.js";

const router = express.Router();

router.post(
    "/",
    protect,
    startConversationValidator,
    validate,
    startConversation
);

router.get(
    "/",
    protect,
    getMyConversations
);

router.get(
    "/:id/messages",
    protect,
    getMessages
);

router.post(
    "/:id/messages",
    protect,
    sendMessageValidator,
    validate,
    sendMessage
);

router.patch(
    "/:id/read",
    protect,
    markConversationRead
);

export default router;
