import express from "express";

import protect from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
} from "../controllers/notification.controller.js";

import {
    getNotificationPreferences,
    updateNotificationPreferences,
} from "../controllers/notificationPreference.controller.js";

import {
    updateNotificationPreferencesValidator,
} from "../validators/notification.validator.js";

const router = express.Router();

router.get(
    "/",
    protect,
    getNotifications
);

router.patch(
    "/read-all",
    protect,
    markAllNotificationsAsRead
);

router.get(
    "/preferences",
    protect,
    getNotificationPreferences
);

router.patch(
    "/preferences",
    protect,
    updateNotificationPreferencesValidator,
    validate,
    updateNotificationPreferences
);

router.patch(
    "/:id/read",
    protect,
    markNotificationAsRead
);

router.delete(
    "/:id",
    protect,
    deleteNotification
);

export default router;