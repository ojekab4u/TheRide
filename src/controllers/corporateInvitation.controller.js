import {
    createInvitationService,
    getInvitationsService,
    cancelInvitationService,
    acceptInvitationService,
} from "../services/corporateInvitation.service.js";

import { successResponse } from "../utils/response.js";

export const createInvitation = async (
    req,
    res,
    next
) => {
    try {

        const invitation = await createInvitationService(
            req.user.id,
            req.body.email
        );

        return successResponse(
            res,
            201,
            "Invitation sent successfully.",
            invitation
        );

    } catch (error) {

        next(error);

    }
};

export const getInvitations = async (
    req,
    res,
    next
) => {
    try {

        const invitations = await getInvitationsService(
            req.user.id,
            req.query
        );

        return successResponse(
            res,
            200,
            "Invitations retrieved successfully.",
            invitations
        );

    } catch (error) {

        next(error);

    }
};

export const cancelInvitation = async (
    req,
    res,
    next
) => {
    try {

        const invitation = await cancelInvitationService(
            req.user.id,
            req.params.id
        );

        return successResponse(
            res,
            200,
            "Invitation cancelled successfully.",
            invitation
        );

    } catch (error) {

        next(error);

    }
};

export const acceptInvitation = async (
    req,
    res,
    next
) => {
    try {

        const employee = await acceptInvitationService(
            req.user,
            req.body.token
        );

        return successResponse(
            res,
            200,
            "Invitation accepted successfully.",
            employee
        );

    } catch (error) {

        next(error);

    }
};
