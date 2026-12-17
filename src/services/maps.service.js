import AppError from "../utils/AppError.js";
import * as google from "./maps/google.provider.js";
import * as mapbox from "./maps/mapbox.provider.js";

// MAPS_PROVIDER=google (default) | mapbox
const providers = { google, mapbox };

export const getMapsProvider = () => {
    const name = String(
        process.env.MAPS_PROVIDER || "google"
    ).toLowerCase();

    const provider = providers[name];

    if (!provider) {
        throw new AppError(
            `Unknown maps provider: ${name}.`,
            500
        );
    }

    return { name, provider };
};

export const autocompleteService = async (input) => {
    const { provider } = getMapsProvider();
    return await provider.autocomplete(input);
};

export const placeDetailsService = async (placeId) => {
    const { provider } = getMapsProvider();
    return await provider.placeDetails(placeId);
};

export const geocodeService = async (address) => {
    const { provider } = getMapsProvider();
    return await provider.geocode(address);
};

export const routeService = async (points) => {
    const { name, provider } = getMapsProvider();
    const result = await provider.route(points);

    return { provider: name, ...result };
};
