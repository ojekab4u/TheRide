import {
    getSecurityStatusService,
    setupTwoFactorService,
    enableTwoFactorService,
    disableTwoFactorService,
    updateBiometricsService,
    verifyTwoFactorLoginService,
} from "../services/security.service.js";

import { successResponse } from "../utils/response.js";

export const getSecurityStatus = async (req, res, next) => {
    try {
        const status = await getSecurityStatusService(req.user.id);

        return successResponse(
            res,
            200,
            "Security settings retrieved successfully.",
            status
        );
    } catch (error) {
        next(error);
    }
};

export const setupTwoFactor = async (req, res, next) => {
    try {
        const result = await setupTwoFactorService(req.user);

        return successResponse(
            res,
            200,
            "Two-factor setup started successfully.",
            result
        );
    } catch (error) {
        next(error);
    }
};

export const enableTwoFactor = async (req, res, next) => {
    try {
        const result = await enableTwoFactorService(
            req.user.id,
            req.body.code
        );

        return successResponse(
            res,
            200,
            "Two-factor authentication enabled successfully.",
            result
        );
    } catch (error) {
        next(error);
    }
};

export const disableTwoFactor = async (req, res, next) => {
    try {
        const result = await disableTwoFactorService(
            req.user,
            req.body.password
        );

        return successResponse(
            res,
            200,
            "Two-factor authentication disabled successfully.",
            result
        );
    } catch (error) {
        next(error);
    }
};

export const updateBiometrics = async (req, res, next) => {
    try {
        const result = await updateBiometricsService(
            req.user.id,
            req.body.enabled
        );

        return successResponse(
            res,
            200,
            "Biometrics preference updated successfully.",
            result
        );
    } catch (error) {
        next(error);
    }
};

export const verifyTwoFactorLogin = async (req, res, next) => {
    try {
        const result = await verifyTwoFactorLoginService(req.body);

        return successResponse(
            res,
            200,
            "Two-factor verification successful.",
            result
        );
    } catch (error) {
        next(error);
    }
};
