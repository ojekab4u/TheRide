import {
    getAdminBookingsService,
    getAdminBookingDetailsService,
    getAdminPaymentsService,
    getAdminReportsService,
    updateAdminReportStatusService,
    getAdminVerificationsService,
} from "../services/adminConsole.service.js";

import { successResponse } from "../utils/response.js";

export const getAdminBookings = async (req, res, next) => {
    try {
        const bookings = await getAdminBookingsService(req.query);

        return successResponse(
            res,
            200,
            "Bookings retrieved successfully.",
            bookings
        );
    } catch (error) {
        next(error);
    }
};

export const getAdminBookingDetails = async (req, res, next) => {
    try {
        const booking = await getAdminBookingDetailsService(req.params.id);

        return successResponse(
            res,
            200,
            "Booking retrieved successfully.",
            booking
        );
    } catch (error) {
        next(error);
    }
};

export const getAdminPayments = async (req, res, next) => {
    try {
        const payments = await getAdminPaymentsService(req.query);

        return successResponse(
            res,
            200,
            "Payments retrieved successfully.",
            payments
        );
    } catch (error) {
        next(error);
    }
};

export const getAdminReports = async (req, res, next) => {
    try {
        const reports = await getAdminReportsService(req.query);

        return successResponse(
            res,
            200,
            "Reports retrieved successfully.",
            reports
        );
    } catch (error) {
        next(error);
    }
};

export const updateAdminReportStatus = async (req, res, next) => {
    try {
        const report = await updateAdminReportStatusService(
            req.params.id,
            req.body.status
        );

        return successResponse(
            res,
            200,
            "Report status updated successfully.",
            report
        );
    } catch (error) {
        next(error);
    }
};

export const getAdminVerifications = async (req, res, next) => {
    try {
        const verifications = await getAdminVerificationsService(req.query);

        return successResponse(
            res,
            200,
            "Verifications retrieved successfully.",
            verifications
        );
    } catch (error) {
        next(error);
    }
};
