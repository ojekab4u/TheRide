import DriverDocument from "../models/driverDocument.model.js";
import Notification from "../models/notification.model.js";
import { createNotification } from "./notification.service.js";

// Warn this many days before an expiry date
const WARNING_DAYS = 30;

const toISODate = (date) => new Date(date).toISOString().split("T")[0];

/**
 * Checks the driver's licence and vehicle insurance expiry dates.
 * Returns items expiring within WARNING_DAYS (or already expired)
 * and creates one SYSTEM notification per expiry date (deduplicated
 * by title, so repeated dashboard loads never spam the driver).
 */
export const checkDocumentExpiryService = async (driver, vehicle) => {
    const documents = await DriverDocument.findOne({
        where: { driverId: driver.id },
    });

    const items = [];

    const check = (label, expiryDate) => {
        if (!expiryDate) return;

        const daysLeft = Math.ceil(
            (new Date(expiryDate).getTime() - Date.now()) / 86400000
        );

        if (daysLeft <= WARNING_DAYS) {
            items.push({
                document: label,
                expiryDate,
                daysLeft,
                status: daysLeft < 0 ? "EXPIRED" : "EXPIRING_SOON",
            });
        }
    };

    check("Driver license", documents?.driverLicenseExpiry);
    check("Vehicle insurance", vehicle?.insuranceExpiry);

    for (const item of items) {
        const title = `${item.document} expires on ${toISODate(item.expiryDate)}`;

        const existing = await Notification.findOne({
            where: { userId: driver.userId, title },
        });

        if (existing) continue;

        const message =
            item.status === "EXPIRED"
                ? `Your ${item.document.toLowerCase()} expired on ${toISODate(item.expiryDate)}. Upload renewed documents to stay on the road.`
                : `Your ${item.document.toLowerCase()} expires on ${toISODate(item.expiryDate)} (in ${item.daysLeft} day${item.daysLeft === 1 ? "" : "s"}). Upload renewed documents to avoid losing access.`;

        try {
            await createNotification({
                userId: driver.userId,
                title,
                message,
                type: "SYSTEM",
            });
        } catch (error) {
            console.error("DOCUMENT EXPIRY NOTIFICATION ERROR:", error.message);
        }
    }

    return items;
};
