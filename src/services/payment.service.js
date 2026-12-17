import Payment from "../models/payment.model.js";
import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import generatePaymentReference from "../utils/generatePaymentReference.js";
import { createNotification } from "./notification.service.js";
import { creditWallet } from "./wallet.service.js";
import {createWalletTransaction } from "../utils/createWalletTransaction.js"
import {
    isPaystackEnabled,
    initializePaystackTransaction,
    verifyPaystackTransaction,
} from "./paystack.service.js";


export const initializePaymentService = async (
    userId,
    paymentData
) => {

    const {
        amount,
        paymentMethod,
        paymentType,
    } = paymentData;

    if (amount <= 0) {

        throw new AppError(
            "Amount must be greater than zero.",
            400
        );

    }

    const payment =
        await Payment.create({
            userId,
            amount,
            paymentMethod,
            paymentType,
            paymentStatus: "PENDING",
            reference:
                generatePaymentReference(),

        });

        await createNotification({
        userId,
        title: "Payment Initiated",
        message: `Your payment of ₦${amount} has been initiated.`,
        type: "PAYMENT",
        referenceId: payment.id,
    });

    // Real gateway when configured; otherwise the existing
    // mock flow (admin mock-callback) stays in place.
    if (isPaystackEnabled()) {

        const user = await User.findByPk(userId);

        if (!user) {
            throw new AppError("User not found.", 404);
        }

        const paystack = await initializePaystackTransaction({
            email: user.email,
            amount,
            reference: payment.reference,
            callbackUrl: process.env.PAYSTACK_CALLBACK_URL,
            metadata: {
                paymentId: payment.id,
                userId,
                paymentType,
            },
        });

        return {
            payment,
            authorizationUrl: paystack.authorization_url,
            accessCode: paystack.access_code,
        };
    }

    return payment;

};

export const verifyPaymentService = async (
    reference
) => {

    if (isPaystackEnabled()) {
        throw new AppError(
            "Mock callback is disabled while Paystack is configured.",
            403
        );
    }

    const payment = await Payment.findOne({
        where: { reference },
    });

    if (!payment) {
        throw new AppError(
            "Payment not found.",
            404
        );
    }

    if (payment.paymentStatus === "SUCCESS") {
        throw new AppError(
            "Payment already verified.",
            400
        );
    }

    payment.paymentStatus = "SUCCESS";

    await payment.save();

    const wallet = await creditWallet(
        payment.userId,
        payment.amount,
         {
        paymentId: payment.id,
        type: "TOP_UP",
        description: "Wallet funded successfully",
    }
    );

    await createNotification({
        userId: payment.userId,
        title: "Payment Successful",
        message: `₦${payment.amount} has been added to your wallet.`,
        type: "PAYMENT",
        referenceId: payment.id,
    });

    return {
        payment,
        wallet,
    };

};

// Confirms a Paystack payment and credits the wallet once.
// Used by both the webhook and the authenticated verify endpoint.
export const confirmPaystackPaymentService = async (
    reference,
    { userId = null } = {}
) => {

    if (!isPaystackEnabled()) {
        throw new AppError(
            "Paystack is not configured.",
            400
        );
    }

    const payment = await Payment.findOne({
        where: { reference },
    });

    if (!payment) {
        throw new AppError("Payment not found.", 404);
    }

    if (userId && payment.userId !== userId) {
        throw new AppError("Payment not found.", 404);
    }

    // Idempotent: webhooks are delivered more than once.
    if (payment.paymentStatus === "SUCCESS") {
        return payment;
    }

    const verified = await verifyPaystackTransaction(reference);

    if (verified.status !== "success") {
        throw new AppError("Payment not successful.", 400);
    }

    if (
        Number(verified.amount) !==
        Math.round(Number(payment.amount) * 100)
    ) {
        throw new AppError("Payment amount mismatch.", 400);
    }

    payment.paymentStatus = "SUCCESS";

    await payment.save();

    const wallet = await creditWallet(
        payment.userId,
        payment.amount,
        {
            paymentId: payment.id,
            type: "TOP_UP",
            description: "Wallet funded successfully",
        }
    );

    await createNotification({
        userId: payment.userId,
        title: "Payment Successful",
        message: `₦${payment.amount} has been added to your wallet.`,
        type: "PAYMENT",
        referenceId: payment.id,
    });

    return {
        payment,
        wallet,
    };

};

export const getPaymentHistoryService = async (
    userId
) => {
    const payments = await Payment.findAll({
        where: {
            userId,
        },
        order: [
            ["createdAt", "DESC"],
        ],

    });
    return payments;

};

export const refundPaymentService = async (
    reference
) => {

    const payment = await Payment.findOne({
        where: { reference },
    });

    if (!payment) {
        throw new AppError(
            "Payment not found.",
            404
        );
    }

    if (payment.paymentStatus === "REFUNDED") {
        throw new AppError(
            "Payment has already been refunded.",
            400
        );
    }

    if (payment.paymentStatus !== "SUCCESS") {
        throw new AppError(
            "Only successful payments can be refunded.",
            400
        );
    }

    payment.paymentStatus = "REFUNDED";
    await payment.save();

    const wallet = await creditWallet(
        payment.userId,
        payment.amount,
        {
            paymentId: payment.id,
            type: "REFUND",
            description: `Refund for payment ${payment.reference}`,
        }
    );

    await createNotification({
        userId: payment.userId,
        title: "Refund Successful",
        message: `₦${payment.amount} has been refunded to your wallet.`,
        type: "PAYMENT",
        referenceId: payment.id,
    });

    return {
        payment,
        wallet,
    };
};