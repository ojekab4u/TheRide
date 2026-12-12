import crypto from "node:crypto";

import CorporateProfile from "../models/corporateProfile.model.js";
import CorporateEmployee from "../models/corporateEmployee.model.js";
import CorporateInvitation from "../models/corporateInvitation.model.js";
import AppError from "../utils/AppError.js";
import { sendCorporateInvitationEmail } from "./email.service.js";

const INVITATION_TTL_DAYS = 7;

const getCorporate = async (corporateUserId) => {
    const corporate = await CorporateProfile.findOne({
        where: { userId: corporateUserId },
    });

    if (!corporate) {
        throw new AppError("Corporate profile not found.", 404);
    }

    return corporate;
};

export const createInvitationService = async (
    corporateUserId,
    email
) => {
    const corporate = await getCorporate(corporateUserId);
    const normalizedEmail = String(email).trim().toLowerCase();

    const existing = await CorporateInvitation.findOne({
        where: {
            corporateId: corporate.id,
            email: normalizedEmail,
            status: "PENDING",
        },
    });

    if (existing) {
        throw new AppError(
            "A pending invitation already exists for this email.",
            409
        );
    }

    const invitation = await CorporateInvitation.create({
        corporateId: corporate.id,
        email: normalizedEmail,
        invitedByUserId: corporateUserId,
        token: crypto.randomUUID(),
        expiresAt: new Date(
            Date.now() + INVITATION_TTL_DAYS * 24 * 60 * 60 * 1000
        ),
    });

    // Fire-and-forget: the invitation exists even if email delivery fails.
    sendCorporateInvitationEmail(
        normalizedEmail,
        corporate.companyName,
        invitation.token
    ).catch((error) =>
        console.error(
            "INVITATION EMAIL ERROR:",
            error.body || error.message || error
        )
    );

    return invitation;
};

export const getInvitationsService = async (
    corporateUserId,
    query = {}
) => {
    const corporate = await getCorporate(corporateUserId);

    const where = { corporateId: corporate.id };

    if (query.status) {
        where.status = String(query.status).toUpperCase();
    }

    return await CorporateInvitation.findAll({
        where,
        order: [["createdAt", "DESC"]],
    });
};

export const cancelInvitationService = async (
    corporateUserId,
    invitationId
) => {
    const corporate = await getCorporate(corporateUserId);

    const invitation = await CorporateInvitation.findOne({
        where: {
            id: invitationId,
            corporateId: corporate.id,
        },
    });

    if (!invitation) {
        throw new AppError("Invitation not found.", 404);
    }

    if (invitation.status !== "PENDING") {
        throw new AppError(
            "Only pending invitations can be cancelled.",
            400
        );
    }

    invitation.status = "CANCELLED";

    await invitation.save();

    return invitation;
};

export const acceptInvitationService = async (user, token) => {
    const invitation = await CorporateInvitation.findOne({
        where: { token },
    });

    if (!invitation) {
        throw new AppError("Invitation not found.", 404);
    }

    if (invitation.status !== "PENDING") {
        throw new AppError("Invitation is no longer valid.", 400);
    }

    if (new Date(invitation.expiresAt) < new Date()) {
        invitation.status = "EXPIRED";
        await invitation.save();
        throw new AppError("Invitation has expired.", 400);
    }

    if (
        String(user.email).toLowerCase() !==
        String(invitation.email).toLowerCase()
    ) {
        throw new AppError(
            "This invitation was sent to a different email address.",
            403
        );
    }

    const existing = await CorporateEmployee.findOne({
        where: { userId: user.id },
    });

    if (existing) {
        throw new AppError(
            "User already belongs to a corporate account.",
            409
        );
    }

    const employee = await CorporateEmployee.create({
        corporateId: invitation.corporateId,
        userId: user.id,
        status: "ACTIVE",
    });

    invitation.status = "ACCEPTED";
    invitation.acceptedAt = new Date();

    await invitation.save();

    return employee;
};
