import express from "express";

import protect from "../middlewares/auth.middleware.js";

import {
    getActiveLegalDocuments,
    acceptLegalDocument,
    getMyLegalAcceptances,
} from "../controllers/legalDocument.controller.js";

const router = express.Router();

// Public: current Terms/Privacy/etc.
router.get(
    "/",
    getActiveLegalDocuments
);

router.get(
    "/me/acceptances",
    protect,
    getMyLegalAcceptances
);

router.post(
    "/:id/accept",
    protect,
    acceptLegalDocument
);

export default router;
