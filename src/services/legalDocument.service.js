import { Op } from "sequelize";

import LegalDocument from "../models/legalDocument.model.js";
import UserLegalAcceptance from "../models/userLegalAcceptance.model.js";
import AppError from "../utils/AppError.js";

const normalizeType = (type) => String(type).trim().toUpperCase();

// Admin: creating/activating a document makes it the only
// active one for its type.
const deactivateOthers = async (type, keepId) => {
    await LegalDocument.update(
        { isActive: false },
        {
            where: {
                type,
                isActive: true,
                ...(keepId ? { id: { [Op.ne]: keepId } } : {}),
            },
        }
    );
};

export const createLegalDocumentService = async (
    adminUserId,
    {
        type,
        version,
        title,
        content,
        effectiveAt = null,
        isActive = true,
    }
) => {
    const normalizedType = normalizeType(type);

    if (isActive) {
        await deactivateOthers(normalizedType);
    }

    return await LegalDocument.create({
        type: normalizedType,
        version: String(version).trim(),
        title: String(title).trim(),
        content,
        effectiveAt,
        isActive,
        createdByUserId: adminUserId,
    });
};

export const adminListLegalDocumentsService = async (query = {}) => {
    const where = {};

    if (query.type) {
        where.type = normalizeType(query.type);
    }

    if (query.active !== undefined) {
        where.isActive = String(query.active) === "true";
    }

    return await LegalDocument.findAll({
        where,
        attributes: { exclude: ["content"] },
        order: [["createdAt", "DESC"]],
    });
};

export const adminGetLegalDocumentService = async (id) => {
    const document = await LegalDocument.findByPk(id);

    if (!document) {
        throw new AppError("Legal document not found.", 404);
    }

    return document;
};

export const updateLegalDocumentService = async (
    id,
    payload
) => {
    const document = await adminGetLegalDocumentService(id);

    for (const field of [
        "version",
        "title",
        "content",
        "effectiveAt",
    ]) {
        if (payload[field] !== undefined) {
            document[field] = payload[field];
        }
    }

    if (payload.isActive === true) {
        await deactivateOthers(document.type, document.id);
        document.isActive = true;
    } else if (payload.isActive === false) {
        document.isActive = false;
    }

    await document.save();

    return document;
};

// Public: the current active document per type.
export const getActiveLegalDocumentsService = async () => {
    const documents = await LegalDocument.findAll({
        where: { isActive: true },
        order: [["createdAt", "DESC"]],
    });

    const latestByType = new Map();

    for (const document of documents) {
        if (!latestByType.has(document.type)) {
            latestByType.set(document.type, document);
        }
    }

    return [...latestByType.values()];
};

export const acceptLegalDocumentService = async (
    userId,
    documentId
) => {
    const document = await LegalDocument.findByPk(documentId);

    if (!document) {
        throw new AppError("Legal document not found.", 404);
    }

    if (!document.isActive) {
        throw new AppError(
            "This document version is no longer active.",
            400
        );
    }

    const [acceptance] = await UserLegalAcceptance.findOrCreate({
        where: { userId, documentId },
        defaults: { acceptedAt: new Date() },
    });

    return {
        document: {
            id: document.id,
            type: document.type,
            version: document.version,
            title: document.title,
        },
        acceptedAt: acceptance.acceptedAt,
    };
};

export const getMyLegalAcceptancesService = async (userId) => {
    const rows = await UserLegalAcceptance.findAll({
        where: { userId },
        include: [
            {
                model: LegalDocument,
                attributes: [
                    "id",
                    "type",
                    "version",
                    "title",
                    "isActive",
                ],
            },
        ],
        order: [["acceptedAt", "DESC"]],
    });

    return rows;
};
