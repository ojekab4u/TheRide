import {
    initializePaymentService,
    verifyPaymentService,
    getPaymentHistoryService,
    refundPaymentService,
    confirmPaystackPaymentService,
} from "../services/payment.service.js";

import {
    isPaystackEnabled,
    verifyPaystackWebhookSignature,
} from "../services/paystack.service.js";

import { successResponse } from "../utils/response.js";


export const initializePayment = async (
    req,
    res,
    next
) => {

    try {

        const payment =
            await initializePaymentService(
                req.user.id,
                req.body
            );

        return successResponse(
            res,
            201,
            "Payment initialized successfully.",
            payment
        );

    } catch (error) {

        next(error);

    }

};

export const mockPaymentCallback = async (
    req,
    res,
    next
) => {

    try {

        const payment =
            await verifyPaymentService(
                req.params.reference
            );

        return successResponse(
            res,
            200,
            "Mock payment callback processed successfully.",
            payment
        );

    } catch (error) {

        next(error);

    }

};

export const getPaymentHistory = async (
    req,
    res,
    next
) => {

    try {

        const payments =
            await getPaymentHistoryService(
                req.user.id
            );

        return successResponse(
            res,
            200,
            "Payment history retrieved successfully.",
            payments
        );

    } catch (error) {

        next(error);

    }

};

export const refundPayment = async (
    req,
    res,
    next
) => {

    try {

        const payment =
            await refundPaymentService(
                req.params.reference
            );

        return successResponse(
            res,
            200,
            "Payment refunded successfully.",
            payment
        );

    } catch (error) {

        next(error);

    }

};

// Public: Paystack calls this URL. Signature is verified
// against the raw body, and the handler is idempotent.
export const paystackWebhook = async (
    req,
    res
) => {

    try {

        const signature =
            req.headers["x-paystack-signature"];

        if (
            !isPaystackEnabled() ||
            !req.rawBody ||
            !verifyPaystackWebhookSignature(
                req.rawBody,
                signature
            )
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid Paystack signature.",
            });
        }

        const event = JSON.parse(
            req.rawBody.toString("utf8")
        );

        if (
            event.event === "charge.success" &&
            event.data?.reference
        ) {
            await confirmPaystackPaymentService(
                event.data.reference
            );
        }

        return res.status(200).json({ received: true });

    } catch (error) {

        console.error(
            "PAYSTACK WEBHOOK ERROR:",
            error.message
        );

        // Acknowledge so Paystack does not retry forever.
        return res.status(200).json({ received: true });

    }

};

export const verifyPaystackPayment = async (
    req,
    res,
    next
) => {

    try {

        const result =
            await confirmPaystackPaymentService(
                req.params.reference,
                { userId: req.user.id }
            );

        return successResponse(
            res,
            200,
            "Payment verified successfully.",
            result
        );

    } catch (error) {

        next(error);

    }

};