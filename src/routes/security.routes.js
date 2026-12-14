import express from "express";

import protect from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
    getSecurityStatus,
    setupTwoFactor,
    enableTwoFactor,
    disableTwoFactor,
    updateBiometrics,
    verifyTwoFactorLogin,
} from "../controllers/security.controller.js";

import {
    enableTwoFactorValidator,
    disableTwoFactorValidator,
    verifyTwoFactorLoginValidator,
    biometricsValidator,
} from "../validators/security.validator.js";

const router = express.Router();

router.get(
    "/",
    protect,
    getSecurityStatus
);

router.post(
    "/2fa/setup",
    protect,
    setupTwoFactor
);

router.post(
    "/2fa/enable",
    protect,
    enableTwoFactorValidator,
    validate,
    enableTwoFactor
);

router.post(
    "/2fa/disable",
    protect,
    disableTwoFactorValidator,
    validate,
    disableTwoFactor
);

// Step 2 of login when 2FA is enabled (uses the challengeToken).
router.post(
    "/2fa/verify-login",
    verifyTwoFactorLoginValidator,
    validate,
    verifyTwoFactorLogin
);

router.patch(
    "/biometrics",
    protect,
    biometricsValidator,
    validate,
    updateBiometrics
);

export default router;
