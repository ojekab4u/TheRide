import NotificationPreference from "../models/notificationPreference.model.js";

const PREFERENCE_FIELDS = [
    "bookingUpdates",
    "rideUpdates",
    "paymentUpdates",
    "systemUpdates",
    "corporateUpdates",
    "promotions",
    "emailEnabled",
    "pushEnabled",
];

const getOrCreatePreferences = async (userId) => {
    let preferences = await NotificationPreference.findOne({
        where: { userId },
    });

    if (!preferences) {
        preferences = await NotificationPreference.create({ userId });
    }

    return preferences;
};

export const getNotificationPreferencesService = async (userId) => {
    return await getOrCreatePreferences(userId);
};

export const updateNotificationPreferencesService = async (
    userId,
    payload
) => {
    const preferences = await getOrCreatePreferences(userId);

    for (const field of PREFERENCE_FIELDS) {
        if (payload[field] !== undefined) {
            preferences[field] = payload[field];
        }
    }

    await preferences.save();

    return preferences;
};
