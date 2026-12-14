import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const PlatformSetting = sequelize.define(
    "PlatformSetting",
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },

        section: {
            type: DataTypes.STRING(40),
            allowNull: false,
        },

        key: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },

        // Stored as a JSON-encoded primitive (string, number or boolean).
        value: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

        updatedByUserId: {
            type: DataTypes.UUID,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        indexes: [{ unique: true, fields: ["section", "key"] }],
    }
);

export default PlatformSetting;
