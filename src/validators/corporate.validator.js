import { body } from "express-validator";

export const corporateProfileValidator = [

    body("companyName")
        .trim()
        .notEmpty()
        .withMessage(
            "Company name is required."
        ),

    body("rcNumber")
        .trim()
        .notEmpty()
        .withMessage(
            "RC number is required."
        ),

    body("companyPhone")
        .trim()
        .notEmpty()
        .withMessage(
            "Company phone is required."
        ),

    body("companyAddress")
        .trim()
        .notEmpty()
        .withMessage(
            "Company address is required."
        ),

    body("industry")
        .optional()
        .trim(),

];

export const updateCorporateProfileValidator = [

    body("companyName")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Company name cannot be empty."),

    body("rcNumber")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("RC number cannot be empty."),

    body("companyPhone")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Company phone cannot be empty."),

    body("companyAddress")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Company address cannot be empty."),

    body("industry")
        .optional()
        .trim(),

    body("companyLogo")
        .optional()
        .trim(),

];

export const createInvitationValidator = [

    body("email")
        .trim()
        .isEmail()
        .withMessage("A valid email is required."),

];

export const acceptInvitationValidator = [

    body("token")
        .trim()
        .notEmpty()
        .withMessage("Invitation token is required."),

];

export const reviewApprovalValidator = [

    body("status")
        .trim()
        .toUpperCase()
        .isIn([
            "APPROVED",
            "DECLINED",
        ])
        .withMessage("Status must be APPROVED or DECLINED."),

    body("note")
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage("Note must be at most 500 characters."),

];