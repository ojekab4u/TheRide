import express from "express";
import validate from "../middlewares/validate.middleware.js";
import {
    autocomplete,
    placeDetails,
    geocode,
    getRoute,
} from "../controllers/maps.controller.js";
import {
    placeDetailsValidator,
    geocodeValidator,
    routeValidator,
} from "../validators/maps.validator.js";

const router = express.Router();

router.get("/autocomplete", autocomplete);

router.get(
    "/place-details",
    placeDetailsValidator,
    validate,
    placeDetails
);

router.get(
    "/geocode",
    geocodeValidator,
    validate,
    geocode
);

router.get(
    "/route",
    routeValidator,
    validate,
    getRoute
);

export default router;
