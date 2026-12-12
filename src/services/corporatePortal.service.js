import { Op } from "sequelize";

import CorporateProfile from "../models/corporateProfile.model.js";
import CorporateEmployee from "../models/corporateEmployee.model.js";
import Booking from "../models/booking.model.js";
import Ride from "../models/ride.model.js";
import User from "../models/user.model.js";
import Payment from "../models/payment.model.js";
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

const getEmployeeUserIds = async (corporateId) => {
    const employees = await CorporateEmployee.findAll({
        where: { corporateId },
        attributes: ["id", "userId", "department", "status"],
    });

    return {
        employees,
        userIds: employees.map((employee) => employee.userId),
    };
};

const monthKey = (date) => {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

// ---------------- TRIPS ----------------

export const getCorporateTripsService = async (
    corporateUserId,
    query = {}
) => {
    const corporate = await getCorporate(corporateUserId);
    const { userIds } = await getEmployeeUserIds(corporate.id);

    const { limit, offset, currentPage } = paging(query);

    const where = {
        passengerId: { [Op.in]: userIds },
    };

    if (query.status) {
        where.bookingStatus = String(query.status).toUpperCase();
    }

    if (query.search) {
        where.bookingReference = { [Op.iLike]: `%${query.search}%` };
    }

    if (query.employeeId) {
        const employee = await CorporateEmployee.findOne({
            where: { id: query.employeeId, corporateId: corporate.id },
        });

        if (!employee) {
            throw new AppError("Employee not found.", 404);
        }

        where.passengerId = employee.userId;
    }

    const rideWhere = {};

    if (query.from || query.to) {
        rideWhere.departureTime = {};
        if (query.from) {
            rideWhere.departureTime[Op.gte] = new Date(query.from);
        }
        if (query.to) {
            rideWhere.departureTime[Op.lte] = new Date(query.to);
        }
    }

    const { rows, count } = await Booking.findAndCountAll({
        where,
        include: [
            {
                model: Ride,
                required: true,
                where: rideWhere,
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
                attributes: [
                    "id",
                    "firstName",
                    "lastName",
                    "email",
                    "phoneNumber",
                ],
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

export const getCorporateTripDetailsService = async (
    corporateUserId,
    bookingId
) => {
    const corporate = await getCorporate(corporateUserId);
    const { userIds } = await getEmployeeUserIds(corporate.id);

    const booking = await Booking.findByPk(bookingId, {
        include: [
            { model: Ride },
            {
                model: User,
                attributes: [
                    "id",
                    "firstName",
                    "lastName",
                    "email",
                    "phoneNumber",
                ],
                required: false,
            },
            { model: Payment, required: false },
        ],
    });

    if (!booking || !userIds.includes(booking.passengerId)) {
        throw new AppError("Trip not found.", 404);
    }

    return booking;
};

// ---------------- REPORTS ----------------

export const getCorporateReportSummaryService = async (
    corporateUserId,
    query = {}
) => {
    const corporate = await getCorporate(corporateUserId);
    const { employees, userIds } = await getEmployeeUserIds(corporate.id);

    const months = Math.min(
        Math.max(parseInt(query.months, 10) || 6, 1),
        24
    );

    const employeeMap = new Map(
        employees.map((employee) => [employee.userId, employee])
    );

    const completedBookings = await Booking.findAll({
        where: {
            passengerId: { [Op.in]: userIds },
            bookingStatus: "COMPLETED",
        },
        include: [
            {
                model: Ride,
                required: true,
                attributes: [
                    "id",
                    "pickupLocation",
                    "destination",
                    "departureTime",
                ],
            },
        ],
    });

    const totalBookings = await Booking.count({
        where: { passengerId: { [Op.in]: userIds } },
    });

    const spendByMonthMap = new Map();
    const routeMap = new Map();
    const departmentMap = new Map();

    let totalSpend = 0;

    for (const booking of completedBookings) {
        const amount = Number(booking.fare || 0);

        totalSpend += amount;

        const tripDate =
            booking.Ride?.departureTime ||
            booking.travelDate ||
            booking.createdAt;

        const month = monthKey(tripDate);

        const monthEntry = spendByMonthMap.get(month) || {
            month,
            amount: 0,
            trips: 0,
        };

        monthEntry.amount += amount;
        monthEntry.trips += 1;
        spendByMonthMap.set(month, monthEntry);

        const route = booking.Ride
            ? `${booking.Ride.pickupLocation} → ${booking.Ride.destination}`
            : "Unknown route";

        const routeEntry = routeMap.get(route) || {
            route,
            trips: 0,
            amount: 0,
        };

        routeEntry.trips += 1;
        routeEntry.amount += amount;
        routeMap.set(route, routeEntry);

        const employee = employeeMap.get(booking.passengerId);
        const department = employee?.department || "Unassigned";

        const departmentEntry = departmentMap.get(department) || {
            department,
            employees: new Set(),
            trips: 0,
            amount: 0,
        };

        departmentEntry.employees.add(booking.passengerId);
        departmentEntry.trips += 1;
        departmentEntry.amount += amount;
        departmentMap.set(department, departmentEntry);
    }

    const monthKeys = [];

    const cursor = new Date();
    cursor.setDate(1);

    for (let i = months - 1; i >= 0; i--) {
        const d = new Date(cursor);
        d.setMonth(d.getMonth() - i);
        monthKeys.push(monthKey(d));
    }

    const spendByMonth = monthKeys.map(
        (month) =>
            spendByMonthMap.get(month) || { month, amount: 0, trips: 0 }
    );

    return {
        summary: {
            totalEmployees: employees.length,
            activeEmployees: employees.filter(
                (employee) => employee.status === "ACTIVE"
            ).length,
            totalBookings,
            totalTrips: completedBookings.length,
            totalSpend: Math.round(totalSpend * 100) / 100,
            averageFare: completedBookings.length
                ? Math.round(
                      (totalSpend / completedBookings.length) * 100
                  ) / 100
                : 0,
        },
        spendByMonth,
        topRoutes: [...routeMap.values()]
            .sort((a, b) => b.trips - a.trips)
            .slice(0, 10),
        spendByDepartment: [...departmentMap.values()].map((entry) => ({
            department: entry.department,
            employees: entry.employees.size,
            trips: entry.trips,
            amount: Math.round(entry.amount * 100) / 100,
        })),
    };
};
