import Notification from "../models/notification.model.js";
import NotificationPreference from "../models/notificationPreference.model.js";
import AppError from "../utils/AppError.js";

// Notification type -> preference field it is gated by.
const PREFERENCE_BY_TYPE = {
    BOOKING: "bookingUpdates",
    RIDE: "rideUpdates",
    PAYMENT: "paymentUpdates",
    WALLET: "paymentUpdates",
    SYSTEM: "systemUpdates",
    CORPORATE: "corporateUpdates",
};

export const createNotification = async ({
    userId,
    title,
    message,
    type,
    referenceId = null,
}) => {

    // Opt-in enforcement: off unless explicitly enabled, so existing
    // notification behaviour is unchanged by default.
    if (process.env.ENFORCE_NOTIFICATION_PREFERENCES === "true") {
        const preferences = await NotificationPreference.findOne({
            where: { userId },
        });

        const field = PREFERENCE_BY_TYPE[type];

        if (preferences && field && preferences[field] === false) {
            return null;
        }
    }

    return await Notification.create({
        userId,
        title,
        message,
        type,
        referenceId,
    });

};

export const getNotificationsService = async (
    userId
) => {

    return await Notification.findAll({

        where: {
            userId,
        },

        order: [
            ["createdAt", "DESC"],
        ],

    });

};

export const markNotificationAsReadService = async (
    userId,
    notificationId
) => {

    const notification =
        await Notification.findOne({

            where: {
                id: notificationId,
                userId,
            },

        });

    if (!notification) {

        throw new AppError(
            "Notification not found.",
            404
        );

    }

    notification.isRead = true;

    await notification.save();

    return notification;

};

export const markAllNotificationsAsReadService = async (
    userId
) => {

    await Notification.update(

        {
            isRead: true,
        },

        {
            where: {
                userId,
                isRead: false,
            },
        }

    );

    return;

};

export const deleteNotificationService = async (
    userId,
    notificationId
) => {

    const notification =
        await Notification.findOne({

            where: {
                id: notificationId,
                userId,
            },

        });

    if (!notification) {

        throw new AppError(
            "Notification not found.",
            404
        );

    }

    await notification.destroy();

};