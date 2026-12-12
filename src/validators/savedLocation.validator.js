import { body } from "express-validator";

export const createSavedLocationValidator = [
    body("label")
        .trim()
        .isLength({ min: 1, max: 30 })
        .withMessage("Label must be between 1 and 30 characters."),

    body("address")
        .trim()
        .isLength({ min: 3, max: 200 })
        .withMessage("Address must be between 3 and 200 characters."),

    body("latitude")
        .optional()
        .isFloat({ min: -90, max: 90 })
        .withMessage("Latitude must be between -90 and 90."),

    body("longitude")
        .optional()
        .isFloat({ min: -180, max: 180 })
        .withMessage("Longitude must be between -180 and 180."),
];

export const updateSavedLocationValidator = [
    body("label")
        .optional()
        .trim()
        .isLength({ min: 1, max: 30 })
        .withMessage("Label must be between 1 and 30 characters."),

    body("address")
        .optional()
        .trim()
        .isLength({ min: 3, max: 200 })
        .withMessage("Address must be between 3 and 200 characters."),

    body("latitude")
        .optional()
        .isFloat({ min: -90, max: 90 })
        .withMessage("Latitude must be between -90 and 90."),

    body("longitude")
        .optional()
        .isFloat({ min: -180, max: 180 })
        .withMessage("Longitude must be between -180 and 180."),
];
