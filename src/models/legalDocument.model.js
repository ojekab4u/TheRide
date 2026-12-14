import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const LegalDocument = sequelize.define(
    "LegalDocument",
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },

        type: {
            type: DataTypes.STRING(30),
            allowNull: false,
        },

        version: {
            type: DataTypes.STRING(30),
            allowNull: false,
        },

        title: {
            type: DataTypes.STRING(200),
            allowNull: false,
        },

        content: {
            type: DataTypes.TEXT,
            allowNull: false,
        },

        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },

        effectiveAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },

        createdByUserId: {
            type: DataTypes.UUID,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        indexes: [{ fields: ["type"] }],
    }
);

export default LegalDocument;
