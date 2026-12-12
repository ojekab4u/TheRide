import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const UserReport = sequelize.define(
    "UserReport",
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },

        reporterId: {
            type: DataTypes.UUID,
            allowNull: false,
        },

        reportedUserId: {
            type: DataTypes.UUID,
            allowNull: false,
        },

        rideId: {
            type: DataTypes.UUID,
            allowNull: true,
        },

        bookingId: {
            type: DataTypes.UUID,
            allowNull: true,
        },

        reason: {
            type: DataTypes.ENUM(
                "NO_PAYMENT",
                "NO_SHOW",
                "WRONG_LOCATION",
                "CHANGE_OF_PLANS",
                "HARASSMENT",
                "OTHER"
            ),
            allowNull: false,
        },

        details: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

        status: {
            type: DataTypes.ENUM(
                "PENDING",
                "REVIEWED",
                "RESOLVED",
                "DISMISSED"
            ),
            defaultValue: "PENDING",
        },
    },
    {
        timestamps: true,
    }
);

export default UserReport;
