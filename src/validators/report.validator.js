import { body } from "express-validator";

export const REPORT_REASONS = [
    "NO_PAYMENT",
    "NO_SHOW",
    "WRONG_LOCATION",
    "CHANGE_OF_PLANS",
    "HARASSMENT",
    "OTHER",
];

export const createReportValidator = [
    body("reportedUserId")
        .isUUID()
        .withMessage("A valid reported user id is required."),

    body("reason")
        .isIn(REPORT_REASONS)
        .withMessage(
            `Reason must be one of: ${REPORT_REASONS.join(", ")}.`
        ),

    body("rideId")
        .optional()
        .isUUID()
        .withMessage("Ride id must be a valid UUID."),

    body("bookingId")
        .optional()
        .isUUID()
        .withMessage("Booking id must be a valid UUID."),

    body("details")
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage("Details must be at most 1000 characters."),
];
