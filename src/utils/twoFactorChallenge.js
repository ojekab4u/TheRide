import jwt from "jsonwebtoken";

// Short-lived token returned by login when 2FA is enabled.
export const createTwoFactorChallengeToken = (userId) =>
    jwt.sign(
        { id: userId, purpose: "2fa" },
        process.env.JWT_SECRET,
        { expiresIn: "5m" }
    );
