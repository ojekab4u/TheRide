import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const SavedLocation = sequelize.define(
    "SavedLocation",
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

        label: {
            type: DataTypes.STRING(30),
            allowNull: false,
        },

        address: {
            type: DataTypes.STRING(200),
            allowNull: false,
        },

        latitude: {
            type: DataTypes.DECIMAL(10, 8),
            allowNull: true,
        },

        longitude: {
            type: DataTypes.DECIMAL(11, 8),
            allowNull: true,
        },
    },
    {
        timestamps: true,
    }
);

export default SavedLocation;
