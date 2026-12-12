import {
    createReportService,
    getMyReportsService,
} from "../services/report.service.js";

import { successResponse } from "../utils/response.js";

export const createReport = async (
    req,
    res,
    next
) => {
    try {

        const report = await createReportService(
            req.user.id,
            req.body
        );

        return successResponse(
            res,
            201,
            "Report submitted successfully.",
            report
        );

    } catch (error) {

        next(error);

    }
};

export const getMyReports = async (
    req,
    res,
    next
) => {
    try {

        const reports = await getMyReportsService(
            req.user.id
        );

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
