import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const UserLegalAcceptance = sequelize.define(
    "UserLegalAcceptance",
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },

        userId: {
            type: DataTypes.UUID,
            allowNull: false,
        },

        documentId: {
            type: DataTypes.UUID,
            allowNull: false,
        },

        acceptedAt: {
            type: DataTypes.DATE,
            allowNull: false,
        },
    },
    {
        timestamps: true,
        indexes: [
            { unique: true, fields: ["userId", "documentId"] },
        ],
    }
);

export default UserLegalAcceptance;
