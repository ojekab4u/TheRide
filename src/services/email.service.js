import dns from "node:dns";
import nodemailer from "nodemailer";
import {
    MailerSend,
    EmailParams,
    Sender,
    Recipient,
} from "mailersend";

// Render's IPv6 route to Gmail is unreachable (ENETUNREACH) —
// force every lookup to prefer IPv4 so SMTP actually connects.
dns.setDefaultResultOrder("ipv4first");

const mailerSend = new MailerSend({
    apiKey: process.env.MAILERSEND_API_KEY,
});

const FROM_EMAIL =
    "noreply@test-r83ql3p82pmgzw1j.mlsender.net";

const FROM_NAME = "EcoRide";

// Gmail SMTP — primary channel (free, no domain, works on Render).
// Requires EMAIL_USER + EMAIL_PASS (a Google App Password) in .env.
const smtpTransporter =
    process.env.EMAIL_USER && process.env.EMAIL_PASS
        ? nodemailer.createTransport({
              host: "smtp.gmail.com",
              // Port 465 (implicit TLS) hangs from Render's network
              // (ENETUNREACH/timeout); 587 + STARTTLS is reliable.
              port: 587,
              secure: false,
              requireTLS: true,
              auth: {
                  user: process.env.EMAIL_USER,
                  pass: process.env.EMAIL_PASS,
              },
              connectionTimeout: 15000,
              greetingTimeout: 10000,
          })
        : null;

// Brevo HTTPS API — primary channel when BREVO_API_KEY is set.
// HTTPS only (no SMTP), so it works from Render's network.
// Free plan: 300 emails/day, single-sender verification, no domain.
const sendViaBrevo = async (to, subject, html) => {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) return false;

    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
            "api-key": apiKey,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            sender: {
                name: FROM_NAME,
                email: process.env.BREVO_SENDER_EMAIL || process.env.EMAIL_USER,
            },
            to: [{ email: to }],
            subject,
            htmlContent: html,
        }),
    });

    if (!res.ok) {
        throw new Error(`Brevo ${res.status}: ${await res.text()}`);
    }
    return true;
};

// Delivery order: Brevo (HTTPS) → Gmail SMTP → MailerSend.
// Callers turn failures into the [DEV FALLBACK] log so no
// endpoint ever breaks.
const deliverEmail = async (to, subject, html) => {
    // Brevo first — only when the API key exists
    if (process.env.BREVO_API_KEY) {
        return await sendViaBrevo(to, subject, html);
    }

    if (smtpTransporter) {
        return await smtpTransporter.sendMail({
            from: `"${FROM_NAME}" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html,
        });
    }

    const emailParams = new EmailParams()
        .setFrom(new Sender(FROM_EMAIL, FROM_NAME))
        .setTo([new Recipient(to)])
        .setSubject(subject)
        .setHtml(html);

    return await mailerSend.email.send(emailParams);
};

export const sendOTPEmail = async (email, otp) => {
    try {
        const subject = "Verify Your EcoRide Account";

        const html = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                    <h2>Email Verification</h2>

                    <p>Welcome to EcoRide.</p>

                    <p>Your verification code is:</p>

                    <h1 style="letter-spacing: 8px; text-align: center;">
                        ${otp}
                    </h1>

                    <p>
                        This code expires in
                        <strong>10 minutes</strong>.
                    </p>

                    <p>
                        If you did not create an EcoRide account,
                        you can ignore this email.
                    </p>
                </div>
            `;

        return await deliverEmail(email, subject, html);
    } catch (error) {
        console.error(
            "EMAIL SEND ERROR:",
            error.body || error.message || error
        );

        // Rethrow the real error so /api/v1/test/email shows it
        throw error;
    }
};

export const sendResetEmail = async (
    email,
    resetToken,
    frontendUrl,
    resetCode,
    linkOnly = false
) => {
    try {
        const baseUrl =
            frontendUrl ||
            process.env.FRONTEND_URL ||
            "http://localhost:5500";

        const resetUrl =
            `${baseUrl}` +
            `/ResetPassword.html?token=${resetToken}`;

        // Corporate/platform: link only.
        // Drivers/passengers: code only (no link to a web page).
        const codeBlock = linkOnly
            ? ""
            : `
                    <p>
                        Enter this code in the app to reset
                        your password:
                    </p>

                    <h1 style="letter-spacing: 8px; text-align: center;">
                        ${resetCode || "------"}
                    </h1>

                    <p>
                        This code expires in
                        <strong>10 minutes</strong>.
                    </p>
            `;

        const linkBlock = linkOnly
            ? `
                    <p>
                        Click the button below to reset
                        your password:
                    </p>

                    <a
                        href="${resetUrl}"
                        style="
                            display: inline-block;
                            padding: 12px 20px;
                            background: #000;
                            color: #fff;
                            text-decoration: none;
                            border-radius: 5px;
                        "
                    >
                        Reset Password
                    </a>

                    <p>
                        This link expires in
                        <strong>15 minutes</strong>.
                    </p>
            `
            : "";

        const subject = "Reset Your EcoRide Password";

        const html = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                    <h2>Reset Password</h2>
                    ${codeBlock}
                    ${linkBlock}
                    <p>
                        If you did not request a password reset,
                        you can ignore this email.
                    </p>
                </div>
            `;

        return await deliverEmail(email, subject, html);
    } catch (error) {
        console.error(
            "EMAIL SEND ERROR:",
            error.body || error.message || error
        );

        // Rethrow the real error so /api/v1/test/email shows it
        throw error;
    }
};

export const sendCorporateInvitationEmail = async (
    email,
    companyName,
    token
) => {
    try {
        const baseUrl =
            process.env.FRONTEND_URL || "http://localhost:5500";

        const inviteUrl =
            `${baseUrl}/AcceptInvitation.html?token=${token}`;

        const subject =
            `You're invited to join ${companyName} on TheRide`;

        const html = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                    <h2>Join ${companyName}</h2>
                    <p>
                        ${companyName} has invited you to join their
                        corporate account on TheRide.
                    </p>
                    <p>
                        Click the button below to accept the invitation:
                    </p>
                    <a
                        href="${inviteUrl}"
                        style="
                            display: inline-block;
                            padding: 12px 20px;
                            background: #000;
                            color: #fff;
                            text-decoration: none;
                            border-radius: 5px;
                        "
                    >
                        Accept Invitation
                    </a>
                    <p>This invitation expires in 7 days.</p>
                    <p>
                        If you were not expecting this invitation,
                        you can ignore this email.
                    </p>
                </div>
            `;

        return await deliverEmail(email, subject, html);
    } catch (error) {
        console.error(
            "EMAIL SEND ERROR:",
            error.body || error.message || error
        );

        throw error;
    }
};