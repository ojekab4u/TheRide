import { Op } from "sequelize";

import CorporateProfile from "../models/corporateProfile.model.js";
import CorporateEmployee from "../models/corporateEmployee.model.js";
import CorporateBookingApproval from "../models/corporateBookingApproval.model.js";
import Booking from "../models/booking.model.js";
import Ride from "../models/ride.model.js";
import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import { paginate, getPagingData } from "../utils/pagination.js";

const paging = (query = {}) => {
    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);

    const { offset, currentPage } = paginate({ page, limit });

    return { limit, offset, currentPage };
};

const getCorporate = async (corporateUserId) => {
    const corporate = await CorporateProfile.findOne({
        where: { userId: corporateUserId },
    });

    if (!corporate) {
        throw new AppError("Corporate profile not found.", 404);
    }

    return corporate;
};

export const getCorporateApprovalsService = async (
    corporateUserId,
    query = {}
) => {
    const corporate = await getCorporate(corporateUserId);

    const employees = await CorporateEmployee.findAll({
        where: { corporateId: corporate.id },
        attributes: ["userId", "department", "status"],
    });

    const userIds = employees.map((employee) => employee.userId);

    const bookings = await Booking.findAll({
        where: {
            passengerId: { [Op.in]: userIds },
        },
        include: [
            {
                model: Ride,
                required: false,
                attributes: [
                    "id",
                    "pickupLocation",
                    "destination",
                    "departureTime",
                    "status",
                ],
            },
            {
                model: User,
                required: false,
                attributes: [
                    "id",
                    "firstName",
                    "lastName",
                    "email",
                ],
            },
        ],
        order: [["createdAt", "DESC"]],
    });

    const approvals = bookings.length
        ? await CorporateBookingApproval.findAll({
              where: {
                  corporateId: corporate.id,
                  bookingId: { [Op.in]: bookings.map((b) => b.id) },
              },
          })
        : [];

    const approvalMap = new Map(
        approvals.map((approval) => [approval.bookingId, approval])
    );

    let items = bookings.map((booking) => {
        const approval = approvalMap.get(booking.id);

        return {
            bookingId: booking.id,
            bookingReference: booking.bookingReference,
            bookingStatus: booking.bookingStatus,
            seats: booking.numberOfSeats,
            fare: Number(booking.fare),
            travelDate: booking.travelDate,
            route: booking.Ride
                ? {
                      from: booking.Ride.pickupLocation,
                      to: booking.Ride.destination,
                      departureTime: booking.Ride.departureTime,
                  }
                : null,
            employee: booking.User
                ? {
                      id: booking.User.id,
                      firstName: booking.User.firstName,
                      lastName: booking.User.lastName,
                      email: booking.User.email,
                  }
                : null,
            approval: approval
                ? {
                      status: approval.status,
                      note: approval.note,
                      reviewedAt: approval.reviewedAt,
                  }
                : {
                      status: "PENDING",
                      note: null,
                      reviewedAt: null,
                  },
        };
    });

    if (query.status) {
        const status = String(query.status).toUpperCase();
        items = items.filter((item) => item.approval.status === status);
    }

    if (query.employeeId) {
        const employee = await CorporateEmployee.findOne({
            where: { id: query.employeeId, corporateId: corporate.id },
        });

        if (!employee) {
            throw new AppError("Employee not found.", 404);
        }

        items = items.filter(
            (item) => item.employee?.id === employee.userId
        );
    }

    const { limit, offset, currentPage } = paging(query);

    return getPagingData(
        items.length,
        items.slice(offset, offset + limit),
        currentPage,
        limit
    );
};

export const reviewCorporateApprovalService = async (
    corporateUserId,
    bookingId,
    { status, note = null }
) => {
    const corporate = await getCorporate(corporateUserId);

    const booking = await Booking.findByPk(bookingId);

    if (!booking) {
        throw new AppError("Booking not found.", 404);
    }

    const employee = await CorporateEmployee.findOne({
        where: {
            corporateId: corporate.id,
            userId: booking.passengerId,
        },
    });

    if (!employee) {
        throw new AppError(
            "Booking does not belong to this corporate account.",
            404
        );
    }

    let approval = await CorporateBookingApproval.findOne({
        where: { corporateId: corporate.id, bookingId },
    });

    if (!approval) {
        approval = CorporateBookingApproval.build({
            corporateId: corporate.id,
            bookingId,
        });
    }

    approval.status = status;
    approval.note = note;
    approval.reviewedByUserId = corporateUserId;
    approval.reviewedAt = new Date();

    await approval.save();

    return approval;
};
