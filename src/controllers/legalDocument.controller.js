import {
    createLegalDocumentService,
    adminListLegalDocumentsService,
    adminGetLegalDocumentService,
    updateLegalDocumentService,
    getActiveLegalDocumentsService,
    acceptLegalDocumentService,
    getMyLegalAcceptancesService,
} from "../services/legalDocument.service.js";

import { successResponse } from "../utils/response.js";

export const createLegalDocument = async (req, res, next) => {
    try {
        const document = await createLegalDocumentService(
            req.user.id,
            req.body
        );

        return successResponse(
            res,
            201,
            "Legal document created successfully.",
            document
        );
    } catch (error) {
        next(error);
    }
};

export const adminListLegalDocuments = async (req, res, next) => {
    try {
        const documents = await adminListLegalDocumentsService(
            req.query
        );

        return successResponse(
            res,
            200,
            "Legal documents retrieved successfully.",
            documents
        );
    } catch (error) {
        next(error);
    }
};

export const adminGetLegalDocument = async (req, res, next) => {
    try {
        const document = await adminGetLegalDocumentService(
            req.params.id
        );

        return successResponse(
            res,
            200,
            "Legal document retrieved successfully.",
            document
        );
    } catch (error) {
        next(error);
    }
};

export const updateLegalDocument = async (req, res, next) => {
    try {
        const document = await updateLegalDocumentService(
            req.params.id,
            req.body
        );

        return successResponse(
            res,
            200,
            "Legal document updated successfully.",
            document
        );
    } catch (error) {
        next(error);
    }
};

export const getActiveLegalDocuments = async (req, res, next) => {
    try {
        const documents = await getActiveLegalDocumentsService();

        return successResponse(
            res,
            200,
            "Legal documents retrieved successfully.",
            documents
        );
    } catch (error) {
        next(error);
    }
};

export const acceptLegalDocument = async (req, res, next) => {
    try {
        const result = await acceptLegalDocumentService(
            req.user.id,
            req.params.id
        );

        return successResponse(
            res,
            200,
            "Document accepted successfully.",
            result
        );
    } catch (error) {
        next(error);
    }
};

export const getMyLegalAcceptances = async (req, res, next) => {
    try {
        const acceptances = await getMyLegalAcceptancesService(
            req.user.id
        );

        return successResponse(
            res,
            200,
            "Legal acceptances retrieved successfully.",
            acceptances
        );
    } catch (error) {
        next(error);
    }
};
