import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Message = sequelize.define(
    "Message",
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },

        conversationId: {
            type: DataTypes.UUID,
            allowNull: false,
        },

        senderId: {
            type: DataTypes.UUID,
            allowNull: false,
        },

        body: {
            type: DataTypes.TEXT,
            allowNull: false,
        },

        readAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    {
        timestamps: true,
        indexes: [{ fields: ["conversationId"] }],
    }
);

export default Message;
