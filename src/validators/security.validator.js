import { body } from "express-validator";

export const enableTwoFactorValidator = [
    body("code")
        .trim()
        .matches(/^\d{6}$/)
        .withMessage("Code must be 6 digits."),
];

export const disableTwoFactorValidator = [
    body("password")
        .notEmpty()
        .withMessage("Password is required."),
];

export const verifyTwoFactorLoginValidator = [
    body("challengeToken")
        .notEmpty()
        .withMessage("challengeToken is required."),

    body("code")
        .trim()
        .matches(/^\d{6}$/)
        .withMessage("Code must be 6 digits."),
];

export const biometricsValidator = [
    body("enabled")
        .isBoolean()
        .withMessage("enabled must be a boolean."),
];
