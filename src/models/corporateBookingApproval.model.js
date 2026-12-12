import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const CorporateBookingApproval = sequelize.define(
    "CorporateBookingApproval",
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },

        corporateId: {
            type: DataTypes.UUID,
            allowNull: false,
        },

        bookingId: {
            type: DataTypes.UUID,
            allowNull: false,
            unique: true,
        },

        status: {
            type: DataTypes.ENUM(
                "PENDING",
                "APPROVED",
                "DECLINED"
            ),
            defaultValue: "PENDING",
        },

        reviewedByUserId: {
            type: DataTypes.UUID,
            allowNull: true,
        },

        note: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

        reviewedAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        indexes: [{ fields: ["corporateId"] }],
    }
);

export default CorporateBookingApproval;
