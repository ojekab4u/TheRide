import {
    getCorporateTripsService,
    getCorporateTripDetailsService,
    getCorporateReportSummaryService,
} from "../services/corporatePortal.service.js";

import { successResponse } from "../utils/response.js";

export const getCorporateTrips = async (req, res, next) => {
    try {
        const trips = await getCorporateTripsService(
            req.user.id,
            req.query
        );

        return successResponse(
            res,
            200,
            "Corporate trips retrieved successfully.",
            trips
        );
    } catch (error) {
        next(error);
    }
};

export const getCorporateTripDetails = async (req, res, next) => {
    try {
        const trip = await getCorporateTripDetailsService(
            req.user.id,
            req.params.id
        );

        return successResponse(
            res,
            200,
            "Corporate trip retrieved successfully.",
            trip
        );
    } catch (error) {
        next(error);
    }
};

export const getCorporateReportSummary = async (req, res, next) => {
    try {
        const report = await getCorporateReportSummaryService(
            req.user.id,
            req.query
        );

        return successResponse(
            res,
            200,
            "Corporate report generated successfully.",
            report
        );
    } catch (error) {
        next(error);
    }
};
