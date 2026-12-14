import { body } from "express-validator";

const TYPE_PATTERN = /^[A-Z][A-Z_]{1,29}$/;

export const createLegalDocumentValidator = [
    body("type")
        .trim()
        .toUpperCase()
        .matches(TYPE_PATTERN)
        .withMessage(
            "Type must be uppercase letters/underscores (e.g. TERMS, PRIVACY)."
        ),

    body("version")
        .trim()
        .isLength({ min: 1, max: 30 })
        .withMessage("Version must be between 1 and 30 characters."),

    body("title")
        .trim()
        .isLength({ min: 2, max: 200 })
        .withMessage("Title must be between 2 and 200 characters."),

    body("content")
        .isLength({ min: 1, max: 100000 })
        .withMessage("Content is required (max 100000 characters)."),

    body("effectiveAt")
        .optional()
        .isISO8601()
        .withMessage("effectiveAt must be an ISO date."),

    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean."),
];

export const updateLegalDocumentValidator = [
    body("version")
        .optional()
        .trim()
        .isLength({ min: 1, max: 30 })
        .withMessage("Version must be between 1 and 30 characters."),

    body("title")
        .optional()
        .trim()
        .isLength({ min: 2, max: 200 })
        .withMessage("Title must be between 2 and 200 characters."),

    body("content")
        .optional()
        .isLength({ min: 1, max: 100000 })
        .withMessage("Content max 100000 characters."),

    body("effectiveAt")
        .optional()
        .isISO8601()
        .withMessage("effectiveAt must be an ISO date."),

    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean."),
];
