import axios from "axios";
import AppError from "../../utils/AppError.js";

const GEOCODE_BASE = "https://api.mapbox.com/geocoding/v5/mapbox.places";
const DIRECTIONS_BASE = "https://api.mapbox.com/directions/v5/mapbox/driving";

const token = () => {
    if (!process.env.MAPBOX_ACCESS_TOKEN) {
        throw new AppError(
            "Mapbox access token is not configured.",
            500
        );
    }

    return process.env.MAPBOX_ACCESS_TOKEN;
};

const request = async (config) => {
    try {
        return await axios(config);
    } catch (error) {
        const message =
            error.response?.data?.message || error.message;

        throw new AppError(
            `Mapbox request failed: ${message}`,
            502
        );
    }
};

const toSuggestion = (feature) => ({
    placeId: feature.id,
    name: feature.text || null,
    address: feature.place_name || null,
    latitude: feature.center?.[1] ?? null,
    longitude: feature.center?.[0] ?? null,
});

const geocodeRequest = async (
    query,
    { autocomplete = false, limit = 1 } = {}
) => {
    const response = await request({
        method: "get",
        url: `${GEOCODE_BASE}/${encodeURIComponent(query)}.json`,
        params: {
            access_token: token(),
            autocomplete,
            limit,
            country: "ng",
        },
    });

    return response.data.features || [];
};

export const autocomplete = async (input) => {
    if (!input) {
        throw new AppError("Search text is required.", 400);
    }

    const features = await geocodeRequest(input, {
        autocomplete: true,
        limit: 5,
    });

    return {
        provider: "mapbox",
        suggestions: features.map(toSuggestion),
    };
};

export const placeDetails = async (placeId) => {
    const features = await geocodeRequest(placeId, {
        limit: 1,
    });

    const feature = features[0];

    if (!feature) {
        throw new AppError("Place not found.", 404);
    }

    return toSuggestion(feature);
};

export const geocode = async (address) => {
    const features = await geocodeRequest(address, {
        limit: 1,
    });

    const feature = features[0];

    if (!feature) {
        throw new AppError(
            "No location found for that address.",
            404
        );
    }

    return {
        address: feature.place_name,
        latitude: feature.center?.[1] ?? null,
        longitude: feature.center?.[0] ?? null,
        placeId: feature.id,
    };
};

const formatDistance = (meters) =>
    meters >= 1000
        ? `${(meters / 1000).toFixed(1)} km`
        : `${Math.round(meters)} m`;

const formatDuration = (seconds) => {
    const mins = Math.round(seconds / 60);

    return mins < 60
        ? `${mins} min`
        : `${Math.floor(mins / 60)} h ${mins % 60} min`;
};

export const route = async ({
    originLat,
    originLng,
    destLat,
    destLng,
}) => {
    // Mapbox takes lon,lat pairs.
    const coordinates =
        `${originLng},${originLat};${destLng},${destLat}`;

    const response = await request({
        method: "get",
        url: `${DIRECTIONS_BASE}/${coordinates}`,
        params: {
            access_token: token(),
            overview: "full",
            geometries: "polyline",
        },
    });

    const best = response.data.routes?.[0];

    if (!best) {
        throw new AppError(
            "No route found between those points.",
            404
        );
    }

    return {
        distanceMeters: best.distance ?? null,
        distanceText:
            best.distance != null
                ? formatDistance(best.distance)
                : null,
        durationSeconds: best.duration ?? null,
        durationText:
            best.duration != null
                ? formatDuration(best.duration)
                : null,
        startAddress: null,
        endAddress: null,
        polyline: best.geometry ?? null,
    };
};
