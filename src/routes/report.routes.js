import express from "express";

import protect from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
    createReport,
    getMyReports,
} from "../controllers/report.controller.js";

import {
    createReportValidator,
} from "../validators/report.validator.js";

const router = express.Router();

router.post(
    "/",
    protect,
    createReportValidator,
    validate,
    createReport
);

router.get(
    "/me",
    protect,
    getMyReports
);

export default router;
