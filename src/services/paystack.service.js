import crypto from "node:crypto";

import AppError from "../utils/AppError.js";

const PAYSTACK_BASE_URL = "https://api.paystack.co";

// The adapter is inert until a secret key is configured.
export const isPaystackEnabled = () =>
    Boolean(process.env.PAYSTACK_SECRET_KEY);

const paystackRequest = async (path, options = {}) => {
    const response = await fetch(
        `${PAYSTACK_BASE_URL}${path}`,
        {
            ...options,
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
                "Content-Type": "application/json",
                ...(options.headers || {}),
            },
        }
    );

    const body = await response.json().catch(() => ({}));

    if (!response.ok || body.status === false) {
        throw new AppError(
            body.message || `Paystack error (${response.status}).`,
            502
        );
    }

    return body.data;
};

export const initializePaystackTransaction = async ({
    email,
    amount,
    reference,
    callbackUrl,
    metadata,
}) => {
    return await paystackRequest(
        "/transaction/initialize",
        {
            method: "POST",
            body: JSON.stringify({
                email,
                // Paystack expects the smallest unit: kobo.
                amount: Math.round(Number(amount) * 100),
                currency: "NGN",
                reference,
                ...(callbackUrl
                    ? { callback_url: callbackUrl }
                    : {}),
                ...(metadata ? { metadata } : {}),
            }),
        }
    );
};

export const verifyPaystackTransaction = async (
    reference
) => {
    return await paystackRequest(
        `/transaction/verify/${encodeURIComponent(reference)}`
    );
};

export const verifyPaystackWebhookSignature = (
    rawBody,
    signature
) => {
    if (!signature || !rawBody) {
        return false;
    }

    const expected = crypto
        .createHmac(
            "sha512",
            process.env.PAYSTACK_SECRET_KEY
        )
        .update(rawBody)
        .digest("hex");

    const expectedBuffer = Buffer.from(expected);
    const receivedBuffer = Buffer.from(String(signature));

    return (
        expectedBuffer.length === receivedBuffer.length &&
        crypto.timingSafeEqual(
            expectedBuffer,
            receivedBuffer
        )
    );
};
