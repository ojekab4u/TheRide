import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const UserSecurity = sequelize.define(
    "UserSecurity",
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

        twoFactorEnabled: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },

        twoFactorSecret: {
            type: DataTypes.STRING(64),
            allowNull: true,
        },

        twoFactorConfirmedAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },

        biometricsEnabled: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
    },
    {
        timestamps: true,
    }
);

export default UserSecurity;
