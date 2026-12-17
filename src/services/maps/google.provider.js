import axios from "axios";
import AppError from "../../utils/AppError.js";

const PLACES_BASE = "https://places.googleapis.com/v1";
const MAPS_BASE = "https://maps.googleapis.com/maps/api";

const apiKey = () => {
    if (!process.env.GOOGLE_MAPS_API_KEY) {
        throw new AppError(
            "Google Maps API key is not configured.",
            500
        );
    }

    return process.env.GOOGLE_MAPS_API_KEY;
};

// Legacy Google APIs report errors in a 200 body.
const assertGoogleStatus = (data, fallback) => {
    if (
        data.status &&
        data.status !== "OK" &&
        data.status !== "ZERO_RESULTS"
    ) {
        throw new AppError(
            data.error_message || fallback,
            502
        );
    }
};

export const autocomplete = async (input) => {
    if (!input) {
        throw new AppError("Search text is required.", 400);
    }

    const response = await axios.post(
        `${PLACES_BASE}/places:autocomplete`,
        { input },
        {
            headers: {
                "X-Goog-Api-Key": apiKey(),
                "X-Goog-FieldMask": "*",
                "Content-Type": "application/json",
            },
        }
    );

    const suggestions = (response.data.suggestions || [])
        .map((suggestion) => suggestion.placePrediction)
        .filter(Boolean)
        .map((prediction) => ({
            placeId: prediction.placeId,
            name:
                prediction.structuredFormat?.mainText?.text ||
                prediction.text?.text ||
                null,
            address: prediction.text?.text || null,
            latitude: null,
            longitude: null,
        }));

    return { provider: "google", suggestions };
};

export const placeDetails = async (placeId) => {
    const response = await axios.get(
        `${PLACES_BASE}/places/${encodeURIComponent(placeId)}`,
        {
            headers: {
                "X-Goog-Api-Key": apiKey(),
                "X-Goog-FieldMask":
                    "id,displayName,formattedAddress,location",
            },
        }
    );

    const place = response.data;

    return {
        placeId: place.id,
        name: place.displayName?.text || null,
        address: place.formattedAddress || null,
        latitude: place.location?.latitude ?? null,
        longitude: place.location?.longitude ?? null,
    };
};

export const geocode = async (address) => {
    // Places Text Search (already enabled) instead of the
    // Geocoding API, which requires billing on the project.
    const response = await axios.post(
        `${PLACES_BASE}/places:searchText`,
        { textQuery: address },
        {
            headers: {
                "X-Goog-Api-Key": apiKey(),
                "X-Goog-FieldMask":
                    "places.id,places.displayName,places.formattedAddress,places.location",
                "Content-Type": "application/json",
            },
        }
    );

    const place = response.data.places?.[0];

    if (!place) {
        throw new AppError(
            "No location found for that address.",
            404
        );
    }

    return {
        address: place.formattedAddress || null,
        latitude: place.location?.latitude ?? null,
        longitude: place.location?.longitude ?? null,
        placeId: place.id,
    };
};

export const route = async ({
    originLat,
    originLng,
    destLat,
    destLng,
}) => {
    const response = await axios.get(
        `${MAPS_BASE}/directions/json`,
        {
            params: {
                origin: `${originLat},${originLng}`,
                destination: `${destLat},${destLng}`,
                key: apiKey(),
            },
        }
    );

    assertGoogleStatus(
        response.data,
        "Directions request failed."
    );

    const foundRoute = response.data.routes?.[0];

    if (!foundRoute) {
        throw new AppError(
            "No route found between those points.",
            404
        );
    }

    const leg = foundRoute.legs?.[0] || {};

    return {
        distanceMeters: leg.distance?.value ?? null,
        distanceText: leg.distance?.text ?? null,
        durationSeconds: leg.duration?.value ?? null,
        durationText: leg.duration?.text ?? null,
        startAddress: leg.start_address ?? null,
        endAddress: leg.end_address ?? null,
        polyline: foundRoute.overview_polyline?.points ?? null,
    };
};
