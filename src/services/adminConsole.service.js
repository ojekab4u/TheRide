import { Op, fn, col } from "sequelize";

import Booking from "../models/booking.model.js";
import Ride from "../models/ride.model.js";
import User from "../models/user.model.js";
import Payment from "../models/payment.model.js";
import UserReport from "../models/userReport.model.js";
import DriverDocument from "../models/driverDocument.model.js";
import DriverProfile from "../models/driver.model.js";
import PassengerDocument from "../models/passengerDocument.model.js";
import PassengerProfile from "../models/passengerProfile.model.js";
import VehicleInspection from "../models/vehicleInspection.model.js";
import Vehicle from "../models/vehicle.model.js";
import AppError from "../utils/AppError.js";
import { paginate, getPagingData } from "../utils/pagination.js";

// Keep pagination bounded even though the shared helper does not clamp it.
const paging = (query = {}) => {
    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);

    const { offset, currentPage } = paginate({ page, limit });

    return { limit, offset, currentPage };
};

const fullName = (user) =>
    user
        ? [user.firstName, user.lastName].filter(Boolean).join(" ") || null
        : null;

const userAttributes = [
    "id",
    "firstName",
    "lastName",
    "email",
    "phoneNumber",
];

// ---------------- BOOKINGS ----------------

export const getAdminBookingsService = async (query = {}) => {
    const { limit, offset, currentPage } = paging(query);

    const where = {};

    if (query.status) {
        where.bookingStatus = String(query.status).toUpperCase();
    }
    if (query.rideId) {
        where.rideId = query.rideId;
    }
    if (query.passengerId) {
        where.passengerId = query.passengerId;
    }
    if (query.search) {
        where.bookingReference = { [Op.iLike]: `%${query.search}%` };
    }

    const { rows, count } = await Booking.findAndCountAll({
        where,
        include: [
            {
                model: Ride,
                attributes: [
                    "id",
                    "pickupLocation",
                    "destination",
                    "departureTime",
                    "status",
                    "pricePerSeat",
                ],
            },
            {
                model: User,
                attributes: userAttributes,
                required: false,
            },
        ],
        order: [["createdAt", "DESC"]],
        limit,
        offset,
        distinct: true,
    });

    return getPagingData(count, rows, currentPage, limit);
};

export const getAdminBookingDetailsService = async (bookingId) => {
    const booking = await Booking.findByPk(bookingId, {
        include: [
            { model: Ride },
            { model: User, attributes: userAttributes, required: false },
            { model: Payment, required: false },
        ],
    });

    if (!booking) {
        throw new AppError("Booking not found.", 404);
    }

    return booking;
};

// ---------------- PAYMENTS ----------------

export const getAdminPaymentsService = async (query = {}) => {
    const { limit, offset, currentPage } = paging(query);

    const where = {};

    if (query.status) {
        where.paymentStatus = String(query.status).toUpperCase();
    }
    if (query.method) {
        where.paymentMethod = String(query.method).toUpperCase();
    }
    if (query.type) {
        where.paymentType = String(query.type).toUpperCase();
    }
    if (query.userId) {
        where.userId = query.userId;
    }

    const { rows, count } = await Payment.findAndCountAll({
        where: { ...where },
        include: [
            {
                model: User,
                attributes: userAttributes,
                required: false,
            },
        ],
        order: [["createdAt", "DESC"]],
        limit,
        offset,
        distinct: true,
    });

    const summaryRow = await Payment.findOne({
        where: { ...where },
        attributes: [
            [fn("SUM", col("amount")), "totalAmount"],
            [fn("COUNT", col("id")), "count"],
        ],
        raw: true,
    });

    const byStatus = await Payment.findAll({
        where: { ...where },
        attributes: [
            "paymentStatus",
            [fn("SUM", col("amount")), "amount"],
            [fn("COUNT", col("id")), "count"],
        ],
        group: ["paymentStatus"],
        raw: true,
    });

    return {
        ...getPagingData(count, rows, currentPage, limit),
        summary: {
            totalAmount: Number(summaryRow.totalAmount || 0),
            count: Number(summaryRow.count || 0),
            byStatus: byStatus.map((row) => ({
                status: row.paymentStatus,
                amount: Number(row.amount || 0),
                count: Number(row.count || 0),
            })),
        },
    };
};

// ---------------- USER REPORTS ----------------

export const getAdminReportsService = async (query = {}) => {
    const { limit, offset, currentPage } = paging(query);

    const where = {};

    if (query.status) {
        where.status = String(query.status).toUpperCase();
    }
    if (query.reason) {
        where.reason = String(query.reason).toUpperCase();
    }

    const { rows, count } = await UserReport.findAndCountAll({
        where,
        order: [["createdAt", "DESC"]],
        limit,
        offset,
    });

    const userIds = [
        ...new Set(rows.flatMap((r) => [r.reporterId, r.reportedUserId])),
    ];

    const users = userIds.length
        ? await User.findAll({
              where: { id: { [Op.in]: userIds } },
              attributes: userAttributes,
          })
        : [];

    const userMap = new Map(users.map((u) => [u.id, u]));

    const data = rows.map((report) => ({
        ...report.toJSON(),
        reporter: userMap.get(report.reporterId) || null,
        reportedUser: userMap.get(report.reportedUserId) || null,
    }));

    return getPagingData(count, data, currentPage, limit);
};

export const updateAdminReportStatusService = async (
    reportId,
    status
) => {
    const report = await UserReport.findByPk(reportId);

    if (!report) {
        throw new AppError("Report not found.", 404);
    }

    report.status = status;

    await report.save();

    return report;
};

// ---------------- VERIFICATION QUEUE ----------------

export const getAdminVerificationsService = async (query = {}) => {
    const { limit, offset, currentPage } = paging(query);

    const type = query.type ? String(query.type).toUpperCase() : null;
    const status = query.status ? String(query.status).toUpperCase() : null;

    const items = [];

    if (!type || type === "DRIVER_DOCUMENT") {
        const rows = await DriverDocument.findAll({
            where: status ? { verificationStatus: status } : {},
            include: [
                {
                    model: DriverProfile,
                    required: false,
                    include: [
                        {
                            model: User,
                            attributes: userAttributes,
                            required: false,
                        },
                    ],
                },
            ],
        });

        for (const doc of rows) {
            items.push({
                id: doc.id,
                type: "DRIVER_DOCUMENT",
                status: doc.verificationStatus,
                submittedAt: doc.createdAt,
                reviewedAt: doc.verifiedAt,
                note: doc.verificationNote,
                userId: doc.DriverProfile?.userId || null,
                userName: fullName(doc.DriverProfile?.User),
                documents: {
                    nationalId: doc.nationalIdUrl,
                    driverLicense: doc.driverLicenseUrl,
                    vehicleRegistration: doc.vehicleRegistrationUrl,
                    insuranceCertificate: doc.insuranceCertificateUrl,
                    selfie: doc.selfieUrl,
                },
            });
        }
    }

    if (!type || type === "PASSENGER_DOCUMENT") {
        const rows = await PassengerDocument.findAll({
            where: status ? { verificationStatus: status } : {},
            include: [
                {
                    model: PassengerProfile,
                    required: false,
                    include: [
                        {
                            model: User,
                            attributes: userAttributes,
                            required: false,
                        },
                    ],
                },
            ],
        });

        for (const doc of rows) {
            items.push({
                id: doc.id,
                type: "PASSENGER_DOCUMENT",
                status: doc.verificationStatus,
                submittedAt: doc.uploadedAt || doc.createdAt,
                reviewedAt: doc.updatedAt,
                note: doc.rejectionReason,
                userId: doc.PassengerProfile?.userId || null,
                userName: fullName(doc.PassengerProfile?.User),
                documents: {
                    nationalIdFront: doc.nationalIdFront,
                    nationalIdBack: doc.nationalIdBack,
                    selfie: doc.selfie,
                },
            });
        }
    }

    if (!type || type === "VEHICLE_INSPECTION") {
        const inspectionStatus = status
            ? { APPROVED: "PASSED", REJECTED: "FAILED" }[status] || status
            : null;

        const rows = await VehicleInspection.findAll({
            where: inspectionStatus
                ? { inspectionStatus }
                : {},
            include: [
                {
                    model: Vehicle,
                    required: false,
                    include: [
                        {
                            model: DriverProfile,
                            required: false,
                            include: [
                                {
                                    model: User,
                                    attributes: userAttributes,
                                    required: false,
                                },
                            ],
                        },
                    ],
                },
            ],
        });

        for (const doc of rows) {
            items.push({
                id: doc.id,
                type: "VEHICLE_INSPECTION",
                status: doc.inspectionStatus,
                submittedAt: doc.createdAt,
                reviewedAt: doc.reviewedAt,
                note: doc.reviewNote,
                userId: doc.Vehicle?.DriverProfile?.userId || null,
                userName: fullName(doc.Vehicle?.DriverProfile?.User),
                documents: {
                    frontPhoto: doc.frontPhoto,
                    rearPhoto: doc.rearPhoto,
                    dashboardPhoto: doc.dashboardPhoto,
                    odometerPhoto: doc.odometerPhoto,
                    tyrePhoto: doc.tyrePhoto,
                    safetyEquipmentPhoto: doc.safetyEquipmentPhoto,
                },
            });
        }
    }

    items.sort(
        (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)
    );

    const paged = items.slice(offset, offset + limit);

    return getPagingData(items.length, paged, currentPage, limit);
};
