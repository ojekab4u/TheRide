import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const CorporateInvitation = sequelize.define(
    "CorporateInvitation",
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

        email: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        invitedByUserId: {
            type: DataTypes.UUID,
            allowNull: false,
        },

        token: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },

        status: {
            type: DataTypes.ENUM(
                "PENDING",
                "ACCEPTED",
                "CANCELLED",
                "EXPIRED"
            ),
            defaultValue: "PENDING",
        },

        expiresAt: {
            type: DataTypes.DATE,
            allowNull: false,
        },

        acceptedAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        indexes: [{ fields: ["corporateId"] }, { fields: ["email"] }],
    }
);

export default CorporateInvitation;
