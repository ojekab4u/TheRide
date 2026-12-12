import express from "express";

import protect from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
    getSavedLocations,
    createSavedLocation,
    updateSavedLocation,
    deleteSavedLocation,
} from "../controllers/savedLocation.controller.js";

import {
    createSavedLocationValidator,
    updateSavedLocationValidator,
} from "../validators/savedLocation.validator.js";

const router = express.Router();

router.get(
    "/",
    protect,
    getSavedLocations
);

router.post(
    "/",
    protect,
    createSavedLocationValidator,
    validate,
    createSavedLocation
);

router.patch(
    "/:id",
    protect,
    updateSavedLocationValidator,
    validate,
    updateSavedLocation
);

router.delete(
    "/:id",
    protect,
    deleteSavedLocation
);

export default router;
