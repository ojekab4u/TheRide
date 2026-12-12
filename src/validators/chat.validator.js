import { body } from "express-validator";

export const startConversationValidator = [
    body("otherUserId")
        .isUUID()
        .withMessage("A valid other user id is required."),

    body("rideId")
        .optional()
        .isUUID()
        .withMessage("Ride id must be a valid UUID."),

    body("bookingId")
        .optional()
        .isUUID()
        .withMessage("Booking id must be a valid UUID."),
];

export const sendMessageValidator = [
    body("body")
        .trim()
        .isLength({ min: 1, max: 2000 })
        .withMessage("Message must be between 1 and 2000 characters."),
];
