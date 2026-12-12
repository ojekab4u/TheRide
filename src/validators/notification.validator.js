import { body } from "express-validator";

const BOOLEAN_FIELDS = [
    "bookingUpdates",
    "rideUpdates",
    "paymentUpdates",
    "systemUpdates",
    "corporateUpdates",
    "promotions",
    "emailEnabled",
    "pushEnabled",
];

export const updateNotificationPreferencesValidator = BOOLEAN_FIELDS.map(
    (field) =>
        body(field)
            .optional()
            .isBoolean()
            .withMessage(`${field} must be a boolean.`)
);
