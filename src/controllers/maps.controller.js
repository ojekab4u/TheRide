import axios from "axios";
import {
    placeDetailsService,
    geocodeService,
    routeService,
} from "../services/maps.service.js";
import { successResponse } from "../utils/response.js";

export const autocomplete = async (req, res, next) => {
    try {

        const { input } = req.query;

        const response = await axios.post(
            "https://places.googleapis.com/v1/places:autocomplete",
            {
                input
            },
            {
                headers: {
                    "X-Goog-Api-Key": process.env.GOOGLE_MAPS_API_KEY,
                    "X-Goog-FieldMask": "*",
                    "Content-Type": "application/json"
                }
            }
        );

        return res.json(response.data);

    } catch (error) {      

        next(error);

    }
};

export const placeDetails = async (req, res, next) => {
    try {

        const place = await placeDetailsService(
            req.query.placeId
        );

        return successResponse(
            res,
            200,
            "Place details retrieved successfully.",
            place
        );

    } catch (error) {
        next(error);
    }
};

export const geocode = async (req, res, next) => {
    try {

        const location = await geocodeService(
            req.query.address
        );

        return successResponse(
            res,
            200,
            "Address geocoded successfully.",
            location
        );

    } catch (error) {
        next(error);
    }
};

export const getRoute = async (req, res, next) => {
    try {

        const route = await routeService({
            originLat: req.query.originLat,
            originLng: req.query.originLng,
            destLat: req.query.destLat,
            destLng: req.query.destLng,
        });

        return successResponse(
            res,
            200,
            "Route estimated successfully.",
            route
        );

    } catch (error) {
        next(error);
    }
};