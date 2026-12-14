import { body } from "express-validator";

export const updatePlatformSettingsValidator = [
    body("values")
        .custom((value) => {
            if (
                !value ||
                typeof value !== "object" ||
                Array.isArray(value)
            ) {
                throw new Error("values must be an object of settings.");
            }

            const entries = Object.entries(value);

            if (!entries.length) {
                throw new Error("values must contain at least one setting.");
            }

            if (entries.length > 50) {
                throw new Error("At most 50 settings per request.");
            }

            for (const [key, item] of entries) {
                if (!/^[A-Za-z][A-Za-z0-9_.]{0,99}$/.test(key)) {
                    throw new Error(`Invalid setting key: ${key}.`);
                }

                if (!["string", "number", "boolean"].includes(typeof item)) {
                    throw new Error(
                        `Setting ${key} must be a string, number or boolean.`
                    );
                }

                if (typeof item === "string" && item.length > 2000) {
                    throw new Error(
                        `Setting ${key} exceeds 2000 characters.`
                    );
                }
            }

            return true;
        }),
];
