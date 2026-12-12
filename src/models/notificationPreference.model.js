import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const NotificationPreference = sequelize.define(
    "NotificationPreference",
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },

        userId: {
            type: DataTypes.UUID,
            allowNull: false,
            unique: true,
        },

        bookingUpdates: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },

        rideUpdates: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },

        paymentUpdates: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },

        systemUpdates: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },

        corporateUpdates: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },

        promotions: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },

        emailEnabled: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },

        pushEnabled: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
    },
    {
        timestamps: true,
    }
);

export default NotificationPreference;
