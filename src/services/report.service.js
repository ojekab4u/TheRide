import UserReport from "../models/userReport.model.js";
import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";

export const createReportService = async (
    reporterId,
    {
        reportedUserId,
        rideId = null,
        bookingId = null,
        reason,
        details = null,
    }
) => {
    if (reportedUserId === reporterId) {
        throw new AppError("You cannot report yourself.", 400);
    }

    const reportedUser = await User.findByPk(reportedUserId);

    if (!reportedUser) {
        throw new AppError("Reported user not found.", 404);
    }

    const report = await UserReport.create({
        reporterId,
        reportedUserId,
        rideId,
        bookingId,
        reason,
        details,
    });

    return {
        id: report.id,
        reason: report.reason,
        status: report.status,
        createdAt: report.createdAt,
    };
};

export const getMyReportsService = async (userId) => {
    return await UserReport.findAll({
        where: {
            reporterId: userId,
        },
        order: [["createdAt", "DESC"]],
    });
};
