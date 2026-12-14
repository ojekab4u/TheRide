import sequelize from "../config/database.js";
import PlatformSetting from "../models/platformSetting.model.js";
import AppError from "../utils/AppError.js";

export const SETTING_SECTIONS = Object.freeze([
    "GENERAL",
    "SECURITY",
    "NOTIFICATION",
    "PAYMENT",
    "RIDERS_DRIVERS",
    "APP",
    "INTEGRATION",
    "SYSTEM",
]);

const MAX_KEYS_PER_REQUEST = 50;
const MAX_VALUE_LENGTH = 2000;
const KEY_PATTERN = /^[A-Za-z][A-Za-z0-9_.]{0,99}$/;

const parseValue = (raw) => {
    try {
        return JSON.parse(raw);
    } catch {
        return raw;
    }
};

const serializeValue = (value) => JSON.stringify(value);

const assertSection = (section) => {
    const normalized = String(section).toUpperCase();

    if (!SETTING_SECTIONS.includes(normalized)) {
        throw new AppError(
            `Section must be one of: ${SETTING_SECTIONS.join(", ")}.`,
            400
        );
    }

    return normalized;
};

const assertValues = (values) => {
    if (!values || typeof values !== "object" || Array.isArray(values)) {
        throw new AppError("values must be an object.", 400);
    }

    const entries = Object.entries(values);

    if (entries.length > MAX_KEYS_PER_REQUEST) {
        throw new AppError(
            `At most ${MAX_KEYS_PER_REQUEST} settings per request.`,
            400
        );
    }

    for (const [key, value] of entries) {
        if (!KEY_PATTERN.test(key)) {
            throw new AppError(`Invalid setting key: ${key}.`, 400);
        }

        const isPrimitive = ["string", "number", "boolean"].includes(
            typeof value
        );

        if (!isPrimitive) {
            throw new AppError(
                `Setting ${key} must be a string, number or boolean.`,
                400
            );
        }

        if (
            typeof value === "string" &&
            value.length > MAX_VALUE_LENGTH
        ) {
            throw new AppError(
                `Setting ${key} exceeds ${MAX_VALUE_LENGTH} characters.`,
                400
            );
        }
    }

    return entries;
};

export const getPlatformSettingsService = async (section) => {
    const where = section ? { section: assertSection(section) } : {};

    const rows = await PlatformSetting.findAll({
        where,
        order: [
            ["section", "ASC"],
            ["key", "ASC"],
        ],
    });

    const grouped = {};

    for (const sectionName of SETTING_SECTIONS) {
        grouped[sectionName] = {};
    }

    for (const row of rows) {
        if (!grouped[row.section]) {
            grouped[row.section] = {};
        }

        grouped[row.section][row.key] = parseValue(row.value);
    }

    return section ? grouped[String(section).toUpperCase()] : grouped;
};

export const updatePlatformSettingsService = async (
    section,
    values,
    adminUserId
) => {
    const normalizedSection = assertSection(section);
    const entries = assertValues(values);

    for (const [key, value] of entries) {
        const [setting] = await PlatformSetting.findOrCreate({
            where: { section: normalizedSection, key },
            defaults: { value: serializeValue(value) },
        });

        setting.value = serializeValue(value);
        setting.updatedByUserId = adminUserId;

        await setting.save();
    }

    return await getPlatformSettingsService(normalizedSection);
};

export const getSystemStatusService = async () => {
    let databaseStatus = "CONNECTED";

    try {
        await sequelize.authenticate();
    } catch {
        databaseStatus = "UNAVAILABLE";
    }

    return {
        platformStatus: "UP",
        serverUptimeSeconds: Math.round(process.uptime()),
        databaseStatus,
        nodeVersion: process.version,
        environment: process.env.NODE_ENV || "development",
        timestamp: new Date(),
    };
};
