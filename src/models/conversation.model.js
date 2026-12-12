import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Conversation = sequelize.define(
    "Conversation",
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },

        participantOneId: {
            type: DataTypes.UUID,
            allowNull: false,
        },

        participantTwoId: {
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

        lastMessageAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        indexes: [
            { fields: ["participantOneId"] },
            { fields: ["participantTwoId"] },
        ],
    }
);

export default Conversation;
