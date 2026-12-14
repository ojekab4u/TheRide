import crypto from "node:crypto";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const TIME_STEP_SECONDS = 30;
const DIGITS = 6;

export const base32Encode = (buffer) => {
    let bits = 0;
    let value = 0;
    let output = "";

    for (const byte of buffer) {
        value = (value << 8) | byte;
        bits += 8;

        while (bits >= 5) {
            output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
            bits -= 5;
        }
    }

    if (bits > 0) {
        output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
    }

    return output;
};

export const base32Decode = (input) => {
    const clean = String(input)
        .toUpperCase()
        .replace(/=+$/, "")
        .replace(/\s+/g, "");

    let bits = 0;
    let value = 0;

    const bytes = [];

    for (const char of clean) {
        const index = BASE32_ALPHABET.indexOf(char);

        if (index === -1) {
            throw new Error("Invalid base32 secret.");
        }

        value = (value << 5) | index;
        bits += 5;

        if (bits >= 8) {
            bytes.push((value >>> (bits - 8)) & 0xff);
            bits -= 8;
        }
    }

    return Buffer.from(bytes);
};

export const generateTotpSecret = () =>
    base32Encode(crypto.randomBytes(20));

const hotp = (secret, counter) => {
    const key = base32Decode(secret);

    const buffer = Buffer.alloc(8);
    buffer.writeBigUInt64BE(BigInt(counter));

    const digest = crypto
        .createHmac("sha1", key)
        .update(buffer)
        .digest();

    const offset = digest[digest.length - 1] & 0x0f;

    const binary =
        ((digest[offset] & 0x7f) << 24) |
        (digest[offset + 1] << 16) |
        (digest[offset + 2] << 8) |
        digest[offset + 3];

    return String(binary % 10 ** DIGITS).padStart(DIGITS, "0");
};

const currentTimeStep = () =>
    Math.floor(Date.now() / 1000 / TIME_STEP_SECONDS);

export const generateTotpCode = (secret, stepOffset = 0) =>
    hotp(secret, currentTimeStep() + stepOffset);

export const verifyTotpCode = (secret, code, window = 1) => {
    const normalized = String(code || "").trim();

    if (!new RegExp(`^\\d{${DIGITS}}$`).test(normalized)) {
        return false;
    }

    for (let offset = -window; offset <= window; offset++) {
        if (hotp(secret, currentTimeStep() + offset) === normalized) {
            return true;
        }
    }

    return false;
};

export const buildOtpauthUrl = (secret, email) =>
    `otpauth://totp/TheRide:${encodeURIComponent(email)}` +
    `?secret=${secret}&issuer=TheRide&algorithm=SHA1&digits=${DIGITS}&period=${TIME_STEP_SECONDS}`;
