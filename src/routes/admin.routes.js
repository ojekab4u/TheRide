import express from "express";

import protect from "../middlewares/auth.middleware.js";
import authorize from "../middlewares/role.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import { ROLES } from "../constants/roles.js";

import {

    reviewDriverProfile,
    getUsers,
    updateUserRole,
    getDriverDetails,
    getPassengerDetails,
    getDrivers,
    getPassengers,
    reviewPassengerProfile,

    getCorporates,
    getCorporateDetails,
    reviewCorporateProfile,

} from "../controllers/admin.controller.js";

import {
    reviewVehicle,
    getAllVehiclesForReview,
    getVehicleForReview,
} from "../controllers/vehicleAdmin.controller.js";

import {
    reviewValidator,
    updateUserRoleValidator,
    updateReportStatusValidator,
} from "../validators/admin.validator.js";
import {
    getAllInspectionsForReview,
    getInspectionForReview,
    reviewInspection,
} from "../controllers/vehicleInspectionAdmin.controller.js";

import {
    getAdminDashboard,
} from "../controllers/adminAnalytics.controller.js";

import {
    getAdminBookings,
    getAdminBookingDetails,
    getAdminPayments,
    getAdminReports,
    updateAdminReportStatus,
    getAdminVerifications,
} from "../controllers/adminConsole.controller.js";

import {
    getPlatformSettings,
    updatePlatformSettings,
    getSystemStatus,
} from "../controllers/adminSettings.controller.js";

import {
    createLegalDocument,
    adminListLegalDocuments,
    adminGetLegalDocument,
    updateLegalDocument,
} from "../controllers/legalDocument.controller.js";

import {
    updatePlatformSettingsValidator,
} from "../validators/adminSettings.validator.js";

import {
    createLegalDocumentValidator,
    updateLegalDocumentValidator,
} from "../validators/legalDocument.validator.js";

import {reviewInspectionValidator} from "../validators/vehicleInspection.validator.js"


const router = express.Router();


router.get(
    "/dashboard",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getAdminDashboard
);

// DRIVER REVIEW
router.get(
    "/drivers",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getDrivers
);

router.get(
    "/drivers/:driverId",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getDriverDetails
);
router.patch(
    "/drivers/:driverId",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    reviewValidator,
    validate,
    reviewDriverProfile
);

// PASSENGER REVIEW
router.get(
    "/passengers",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getPassengers
);

router.get(
    "/passengers/:passengerId",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getPassengerDetails
);

router.patch(
    "/passengers/:passengerId",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    reviewValidator,
    validate,
    reviewPassengerProfile
);


// VEHICLE REVIEW

router.get(
    "/vehicles",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getAllVehiclesForReview
);

router.get(
    "/vehicles/:id",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getVehicleForReview
);

router.patch(
    "/vehicles/:id",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    reviewValidator,
    validate,
    reviewVehicle
);


// INSPECTION REVEW

router.get(
    "/inspections",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getAllInspectionsForReview
);

router.get(
    "/inspections/:id",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getInspectionForReview
);

router.patch(
    "/inspections/:id",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    reviewInspectionValidator,
    validate,
    reviewInspection
);

router.get(
    "/users",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getUsers
);

router.patch(
    "/users/:id/role",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    updateUserRoleValidator,
    validate,
    updateUserRole
);

// CORPORATE REVIEW

router.get(
    "/corporates",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getCorporates
);

router.get(
    "/corporates/:corporateId",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getCorporateDetails
);

router.patch(
    "/corporates/:corporateId",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    reviewValidator,
    validate,
    reviewCorporateProfile
);

// ADMIN CONSOLE

router.get(
    "/bookings",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getAdminBookings
);

router.get(
    "/bookings/:id",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getAdminBookingDetails
);

router.get(
    "/payments",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getAdminPayments
);

router.get(
    "/reports",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getAdminReports
);

router.patch(
    "/reports/:id",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    updateReportStatusValidator,
    validate,
    updateAdminReportStatus
);

router.get(
    "/verifications",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getAdminVerifications
);

// PLATFORM SETTINGS & SYSTEM

router.get(
    "/settings",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getPlatformSettings
);

router.get(
    "/settings/:section",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getPlatformSettings
);

router.patch(
    "/settings/:section",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    updatePlatformSettingsValidator,
    validate,
    updatePlatformSettings
);

router.get(
    "/system/status",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    getSystemStatus
);

// LEGAL DOCUMENTS (admin management)

router.post(
    "/legal-documents",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    createLegalDocumentValidator,
    validate,
    createLegalDocument
);

router.get(
    "/legal-documents",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    adminListLegalDocuments
);

router.get(
    "/legal-documents/:id",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    adminGetLegalDocument
);

router.patch(
    "/legal-documents/:id",
    protect,
    authorize(ROLES.PLATFORM_ADMIN),
    updateLegalDocumentValidator,
    validate,
    updateLegalDocument
);

export default router;