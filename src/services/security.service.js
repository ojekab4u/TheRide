import jwt from "jsonwebtoken";

import UserSecurity from "../models/userSecurity.model.js";
import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import { comparePassword } from "../utils/comparePassword.js";
import {
    generateTotpSecret,
    verifyTotpCode,
    buildOtpauthUrl,
} from "../utils/totp.js";
import { issueLoginResponse } from "./auth.service.js";

const getOrCreateSecurity = async (userId) => {
    const [security] = await UserSecurity.findOrCreate({
        where: { userId },
        defaults: { userId },
    });

    return security;
};

export const getSecurityStatusService = async (userId) => {
    const security = await getOrCreateSecurity(userId);

    return {
        twoFactorEnabled: security.twoFactorEnabled,
        biometricsEnabled: security.biometricsEnabled,
    };
};

export const setupTwoFactorService = async (user) => {
    const security = await getOrCreateSecurity(user.id);

    if (security.twoFactorEnabled) {
        throw new AppError(
            "Two-factor authentication is already enabled.",
            400
        );
    }

    security.twoFactorSecret = generateTotpSecret();

    await security.save();

    return {
        secret: security.twoFactorSecret,
        otpauthUrl: buildOtpauthUrl(
            security.twoFactorSecret,
            user.email
        ),
        message:
            "Scan the otpauth URL with an authenticator app, then confirm with a code.",
    };
};

export const enableTwoFactorService = async (userId, code) => {
    const security = await getOrCreateSecurity(userId);

    if (security.twoFactorEnabled) {
        throw new AppError(
            "Two-factor authentication is already enabled.",
            400
        );
    }

    if (!security.twoFactorSecret) {
        throw new AppError(
            "Run 2FA setup first.",
            400
        );
    }

    if (!verifyTotpCode(security.twoFactorSecret, code)) {
        throw new AppError(
            "Invalid authentication code.",
            400
        );
    }

    security.twoFactorEnabled = true;
    security.twoFactorConfirmedAt = new Date();

    await security.save();

    return { twoFactorEnabled: true };
};

export const disableTwoFactorService = async (
    user,
    password
) => {
    // req.user has no password (auth middleware excludes it).
    const dbUser = await User.findByPk(user.id);

    if (!dbUser) {
        throw new AppError("User not found.", 404);
    }

    const passwordMatch = await comparePassword(
        password,
        dbUser.password
    );

    if (!passwordMatch) {
        throw new AppError("Incorrect password.", 401);
    }

    const security = await getOrCreateSecurity(user.id);

    security.twoFactorEnabled = false;
    security.twoFactorSecret = null;
    security.twoFactorConfirmedAt = null;

    await security.save();

    return { twoFactorEnabled: false };
};

export const updateBiometricsService = async (
    userId,
    enabled
) => {
    const security = await getOrCreateSecurity(userId);

    security.biometricsEnabled = enabled;

    await security.save();

    return { biometricsEnabled: security.biometricsEnabled };
};

export const verifyTwoFactorLoginService = async ({
    challengeToken,
    code,
}) => {
    let decoded;

    try {
        decoded = jwt.verify(challengeToken, process.env.JWT_SECRET);
    } catch {
        throw new AppError(
            "Challenge expired or invalid. Log in again.",
            401
        );
    }

    if (decoded.purpose !== "2fa") {
        throw new AppError("Invalid challenge.", 401);
    }

    const user = await User.findByPk(decoded.id);

    if (!user) {
        throw new AppError("User not found.", 404);
    }

    const security = await UserSecurity.findOne({
        where: { userId: user.id },
    });

    if (!security?.twoFactorEnabled || !security.twoFactorSecret) {
        throw new AppError(
            "Two-factor authentication is not enabled.",
            400
        );
    }

    if (!verifyTotpCode(security.twoFactorSecret, code)) {
        throw new AppError(
            "Invalid authentication code.",
            401
        );
    }

    return await issueLoginResponse(user);
};
