import { query } from "express-validator";

export const placeDetailsValidator = [
    query("placeId")
        .trim()
        .notEmpty()
        .withMessage("placeId is required."),
];

export const geocodeValidator = [
    query("address")
        .trim()
        .isLength({ min: 3, max: 300 })
        .withMessage("Address must be between 3 and 300 characters."),
];

export const routeValidator = [
    query("originLat")
        .isFloat({ min: -90, max: 90 })
        .withMessage("originLat must be between -90 and 90."),
    query("originLng")
        .isFloat({ min: -180, max: 180 })
        .withMessage("originLng must be between -180 and 180."),
    query("destLat")
        .isFloat({ min: -90, max: 90 })
        .withMessage("destLat must be between -90 and 90."),
    query("destLng")
        .isFloat({ min: -180, max: 180 })
        .withMessage("destLng must be between -180 and 180."),
];
