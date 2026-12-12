import SavedLocation from "../models/savedLocation.model.js";
import AppError from "../utils/AppError.js";

const MAX_SAVED_LOCATIONS = 20;

export const getSavedLocationsService = async (userId) => {
    return await SavedLocation.findAll({
        where: { userId },
        order: [["createdAt", "ASC"]],
    });
};

export const createSavedLocationService = async (
    userId,
    {
        label,
        address,
        latitude = null,
        longitude = null,
    }
) => {
    const count = await SavedLocation.count({ where: { userId } });

    if (count >= MAX_SAVED_LOCATIONS) {
        throw new AppError(
            `You can save at most ${MAX_SAVED_LOCATIONS} locations.`,
            400
        );
    }

    // Same label is reused for one row (e.g. "Home" saved twice)
    const existing = await SavedLocation.findOne({
        where: { userId, label },
    });

    if (existing) {
        existing.address = address;
        existing.latitude = latitude;
        existing.longitude = longitude;

        await existing.save();

        return existing;
    }

    return await SavedLocation.create({
        userId,
        label,
        address,
        latitude,
        longitude,
    });
};

export const updateSavedLocationService = async (
    userId,
    locationId,
    payload
) => {
    const location = await SavedLocation.findOne({
        where: { id: locationId, userId },
    });

    if (!location) {
        throw new AppError("Saved location not found.", 404);
    }

    for (const field of ["label", "address", "latitude", "longitude"]) {
        if (payload[field] !== undefined) {
            location[field] = payload[field];
        }
    }

    await location.save();

    return location;
};

export const deleteSavedLocationService = async (
    userId,
    locationId
) => {
    const location = await SavedLocation.findOne({
        where: { id: locationId, userId },
    });

    if (!location) {
        throw new AppError("Saved location not found.", 404);
    }

    await location.destroy();
};
