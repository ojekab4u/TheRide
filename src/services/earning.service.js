import Booking from "../models/booking.model.js";
import Ride from "../models/ride.model.js";
import Vehicle from "../models/vehicle.model.js";
import DriverProfile from "../models/driver.model.js";
import Wallet from "../models/wallet.model.js";
import AppError from "../utils/AppError.js";

const money = (value) =>
    Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;

const startOfDay = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
};

const startOfWeek = (date) => {
    const d = startOfDay(date);
    const diff = (d.getDay() + 6) % 7; // Monday = 0
    d.setDate(d.getDate() - diff);
    return d;
};

const startOfMonth = (date) => {
    const d = startOfDay(date);
    d.setDate(1);
    return d;
};

const formatDay = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
    ).padStart(2, "0")}`;

const tripDate = (booking) =>
    booking.Ride?.departureTime || booking.travelDate || booking.createdAt;

// Completed bookings on rides whose vehicle belongs to this driver.
const getDriverBookings = async (userId) => {
    const driver = await DriverProfile.findOne({ where: { userId } });

    if (!driver) {
        throw new AppError("Driver profile not found.", 404);
    }

    return Booking.findAll({
        where: { bookingStatus: "COMPLETED" },
        include: [
            {
                model: Ride,
                required: true,
                include: [
                    {
                        model: Vehicle,
                        required: true,
                        where: { driverId: driver.id },
                        attributes: [],
                    },
                ],
            },
        ],
        order: [["createdAt", "DESC"]],
    });
};

const buildTotals = (bookings) => {
    const now = new Date();
    const day = startOfDay(now);
    const week = startOfWeek(now);
    const month = startOfMonth(now);

    const totals = {
        today: 0,
        thisWeek: 0,
        thisMonth: 0,
        total: 0,
        trips: { today: 0, thisWeek: 0, thisMonth: 0, total: 0 },
    };

    for (const booking of bookings) {
        const amount = Number(booking.fare || 0);
        const date = new Date(tripDate(booking));

        totals.total += amount;
        totals.trips.total += 1;

        if (date >= day) {
            totals.today += amount;
            totals.trips.today += 1;
        }
        if (date >= week) {
            totals.thisWeek += amount;
            totals.trips.thisWeek += 1;
        }
        if (date >= month) {
            totals.thisMonth += amount;
            totals.trips.thisMonth += 1;
        }
    }

    return {
        today: money(totals.today),
        thisWeek: money(totals.thisWeek),
        thisMonth: money(totals.thisMonth),
        total: money(totals.total),
        trips: totals.trips,
    };
};

export const getDriverEarningsService = async (userId) => {
    const bookings = await getDriverBookings(userId);
    const totals = buildTotals(bookings);
    const wallet = await Wallet.findOne({ where: { userId } });
    const balance = money(wallet?.balance);

    return {
        walletBalance: balance,
        availableBalance: balance,
        today: totals.today,
        thisWeek: totals.thisWeek,
        thisMonth: totals.thisMonth,
        total: totals.total,
        totalTrips: totals.trips.total,
        averagePerTrip: totals.trips.total
            ? money(totals.total / totals.trips.total)
            : 0,
    };
};

export const getEarningSummaryService = async (userId) => {
    const bookings = await getDriverBookings(userId);
    const totals = buildTotals(bookings);
    const wallet = await Wallet.findOne({ where: { userId } });
    const balance = money(wallet?.balance);

    const chart = [];
    const today = startOfDay(new Date());

    for (let i = 6; i >= 0; i--) {
        const from = new Date(today);
        from.setDate(from.getDate() - i);
        const to = new Date(from);
        to.setDate(to.getDate() + 1);

        const amount = bookings
            .filter((booking) => {
                const date = new Date(tripDate(booking));
                return date >= from && date < to;
            })
            .reduce((sum, booking) => sum + Number(booking.fare || 0), 0);

        chart.push({ date: formatDay(from), amount: money(amount) });
    }

    return {
        walletBalance: balance,
        availableBalance: balance,
        ...totals,
        breakdown: { rideFares: totals.total },
        chart,
    };
};

export const getEarningHistoryService = async (userId, query = {}) => {
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(query.offset, 10) || 0, 0);

    const bookings = await getDriverBookings(userId);

    const items = bookings.slice(offset, offset + limit).map((booking) => {
        const ride = booking.Ride;

        return {
            id: booking.id,
            type: "RIDE_FARE",
            amount: money(booking.fare),
            bookingReference: booking.bookingReference,
            rideId: booking.rideId,
            seats: booking.numberOfSeats,
            route: {
                from: ride?.pickupLocation || null,
                to: ride?.destination || null,
            },
            date: tripDate(booking),
            description: ride
                ? `Ride fare ${ride.pickupLocation} → ${ride.destination}`
                : "Ride fare",
        };
    });

    return { total: bookings.length, limit, offset, items };
};
