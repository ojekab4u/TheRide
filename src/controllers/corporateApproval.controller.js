import {
    getCorporateApprovalsService,
    reviewCorporateApprovalService,
} from "../services/corporateApproval.service.js";

import { successResponse } from "../utils/response.js";

export const getCorporateApprovals = async (req, res, next) => {
    try {
        const approvals = await getCorporateApprovalsService(
            req.user.id,
            req.query
        );

        return successResponse(
            res,
            200,
            "Corporate approvals retrieved successfully.",
            approvals
        );
    } catch (error) {
        next(error);
    }
};

export const reviewCorporateApproval = async (req, res, next) => {
    try {
        const approval = await reviewCorporateApprovalService(
            req.user.id,
            req.params.bookingId,
            req.body
        );

        return successResponse(
            res,
            200,
            "Corporate approval updated successfully.",
            approval
        );
    } catch (error) {
        next(error);
    }
};
