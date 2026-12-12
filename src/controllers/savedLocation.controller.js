import {
    getSavedLocationsService,
    createSavedLocationService,
    updateSavedLocationService,
    deleteSavedLocationService,
} from "../services/savedLocation.service.js";

import { successResponse } from "../utils/response.js";

export const getSavedLocations = async (
    req,
    res,
    next
) => {
    try {

        const locations = await getSavedLocationsService(
            req.user.id
        );

        return successResponse(
            res,
            200,
            "Saved locations retrieved successfully.",
            locations
        );

    } catch (error) {

        next(error);

    }
};

export const createSavedLocation = async (
    req,
    res,
    next
) => {
    try {

        const location = await createSavedLocationService(
            req.user.id,
            req.body
        );

        return successResponse(
            res,
            201,
            "Saved location created successfully.",
            location
        );

    } catch (error) {

        next(error);

    }
};

export const updateSavedLocation = async (
    req,
    res,
    next
) => {
    try {

        const location = await updateSavedLocationService(
            req.user.id,
            req.params.id,
            req.body
        );

        return successResponse(
            res,
            200,
            "Saved location updated successfully.",
            location
        );

    } catch (error) {

        next(error);

    }
};

export const deleteSavedLocation = async (
    req,
    res,
    next
) => {
    try {

        await deleteSavedLocationService(
            req.user.id,
            req.params.id
        );

        return successResponse(
            res,
            200,
            "Saved location deleted successfully."
        );

    } catch (error) {

        next(error);

    }
};
