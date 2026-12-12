import {
    getNotificationPreferencesService,
    updateNotificationPreferencesService,
} from "../services/notificationPreference.service.js";

import { successResponse } from "../utils/response.js";

export const getNotificationPreferences = async (
    req,
    res,
    next
) => {
    try {

        const preferences =
            await getNotificationPreferencesService(
                req.user.id
            );

        return successResponse(
            res,
            200,
            "Notification preferences retrieved successfully.",
            preferences
        );

    } catch (error) {

        next(error);

    }
};

export const updateNotificationPreferences = async (
    req,
    res,
    next
) => {
    try {

        const preferences =
            await updateNotificationPreferencesService(
                req.user.id,
                req.body
            );

        return successResponse(
            res,
            200,
            "Notification preferences updated successfully.",
            preferences
        );

    } catch (error) {

        next(error);

    }
};
