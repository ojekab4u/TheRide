import {
    getPlatformSettingsService,
    updatePlatformSettingsService,
    getSystemStatusService,
} from "../services/adminSettings.service.js";

import { successResponse } from "../utils/response.js";

export const getPlatformSettings = async (req, res, next) => {
    try {
        const settings = await getPlatformSettingsService(
            req.params.section
        );

        return successResponse(
            res,
            200,
            "Platform settings retrieved successfully.",
            settings
        );
    } catch (error) {
        next(error);
    }
};

export const updatePlatformSettings = async (req, res, next) => {
    try {
        const settings = await updatePlatformSettingsService(
            req.params.section,
            req.body.values,
            req.user.id
        );

        return successResponse(
            res,
            200,
            "Platform settings updated successfully.",
            settings
        );
    } catch (error) {
        next(error);
    }
};

export const getSystemStatus = async (req, res, next) => {
    try {
        const status = await getSystemStatusService();

        return successResponse(
            res,
            200,
            "System status retrieved successfully.",
            status
        );
    } catch (error) {
        next(error);
    }
};
