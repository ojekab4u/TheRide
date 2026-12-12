// OpenAPI 3 specification for the modules documented so far.
// Incremental: new modules are added here as they ship; the
// role-separated HTML references in /docs remain available.

const bearer = [{ bearerAuth: [] }];

const authErrors = {
    401: { $ref: "#/components/responses/Unauthorized" },
    403: { $ref: "#/components/responses/Forbidden" },
};

const validationErrors = {
    400: { $ref: "#/components/responses/ValidationError" },
};

const q = (name, description, schema = { type: "string" }) => ({
    name,
    in: "query",
    description,
    schema,
});

const pageParams = [
    q("page", "Page number", { type: "integer", minimum: 1, default: 1 }),
    q("limit", "Items per page (max 100)", {
        type: "integer",
        minimum: 1,
        maximum: 100,
        default: 10,
    }),
];

const offsetParams = [
    q("limit", "Items per page (max 100)", {
        type: "integer",
        minimum: 1,
        maximum: 100,
        default: 20,
    }),
    q("offset", "Items to skip", {
        type: "integer",
        minimum: 0,
        default: 0,
    }),
];

const pathId = (name = "id") => ({
    name,
    in: "path",
    required: true,
    schema: { type: "string", format: "uuid" },
});

const jsonBody = (schema) => ({
    required: true,
    content: { "application/json": { schema } },
});

const swaggerSpec = {
    openapi: "3.0.3",
    info: {
        title: "TheRide API",
        version: "1.0.0",
        description:
            "Incremental OpenAPI documentation (currently covers the modules added after Nov 2026: earnings, reports, saved locations, chat, admin console, corporate portal and notification preferences). The full role-separated reference lives at /docs.",
    },
    servers: [
        {
            url: "https://ecoride-backend-0ll4.onrender.com/api/v1",
            description: "Production (Render)",
        },
        {
            url: "http://localhost:3000/api/v1",
            description: "Local development",
        },
    ],
    tags: [
        { name: "Earnings", description: "Driver earnings" },
        { name: "Reports", description: "User reports" },
        { name: "Saved Locations", description: "Saved places" },
        { name: "Chat", description: "In-ride conversations" },
        { name: "Admin Console", description: "Platform admin views" },
        { name: "Corporate Portal", description: "Corporate trips, reports and invitations" },
        { name: "Booking Approvals", description: "Corporate booking approvals" },
        { name: "Notification Preferences", description: "Per-category notification settings" },
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT",
            },
        },
        schemas: {
            SuccessEnvelope: {
                type: "object",
                properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { nullable: true },
                },
            },
            ErrorEnvelope: {
                type: "object",
                properties: {
                    success: { type: "boolean", example: false },
                    message: { type: "string" },
                    errors: { type: "object", nullable: true },
                },
            },
            ReportCreate: {
                type: "object",
                required: ["reportedUserId", "reason"],
                properties: {
                    reportedUserId: { type: "string", format: "uuid" },
                    rideId: { type: "string", format: "uuid" },
                    bookingId: { type: "string", format: "uuid" },
                    reason: {
                        type: "string",
                        enum: [
                            "NO_PAYMENT",
                            "NO_SHOW",
                            "WRONG_LOCATION",
                            "CHANGE_OF_PLANS",
                            "HARASSMENT",
                            "OTHER",
                        ],
                    },
                    details: { type: "string", maxLength: 1000 },
                },
            },
            SavedLocation: {
                type: "object",
                required: ["label", "address"],
                properties: {
                    label: { type: "string", maxLength: 30 },
                    address: { type: "string", maxLength: 200 },
                    latitude: { type: "number", minimum: -90, maximum: 90 },
                    longitude: { type: "number", minimum: -180, maximum: 180 },
                },
            },
            SavedLocationUpdate: {
                type: "object",
                properties: {
                    label: { type: "string", maxLength: 30 },
                    address: { type: "string", maxLength: 200 },
                    latitude: { type: "number", minimum: -90, maximum: 90 },
                    longitude: { type: "number", minimum: -180, maximum: 180 },
                },
            },
            ConversationCreate: {
                type: "object",
                required: ["otherUserId"],
                properties: {
                    otherUserId: { type: "string", format: "uuid" },
                    rideId: { type: "string", format: "uuid" },
                    bookingId: { type: "string", format: "uuid" },
                },
            },
            MessageCreate: {
                type: "object",
                required: ["body"],
                properties: {
                    body: { type: "string", minLength: 1, maxLength: 2000 },
                },
            },
            ReportStatusUpdate: {
                type: "object",
                required: ["status"],
                properties: {
                    status: {
                        type: "string",
                        enum: ["PENDING", "REVIEWED", "RESOLVED", "DISMISSED"],
                    },
                },
            },
            InvitationCreate: {
                type: "object",
                required: ["email"],
                properties: {
                    email: { type: "string", format: "email" },
                },
            },
            InvitationAccept: {
                type: "object",
                required: ["token"],
                properties: { token: { type: "string" } },
            },
            ApprovalReview: {
                type: "object",
                required: ["status"],
                properties: {
                    status: {
                        type: "string",
                        enum: ["APPROVED", "DECLINED"],
                    },
                    note: { type: "string", maxLength: 500 },
                },
            },
            NotificationPreferences: {
                type: "object",
                properties: {
                    bookingUpdates: { type: "boolean" },
                    rideUpdates: { type: "boolean" },
                    paymentUpdates: { type: "boolean" },
                    systemUpdates: { type: "boolean" },
                    corporateUpdates: { type: "boolean" },
                    promotions: { type: "boolean" },
                    emailEnabled: { type: "boolean" },
                    pushEnabled: { type: "boolean" },
                },
            },
        },
        responses: {
            Unauthorized: {
                description: "Missing or invalid token",
                content: {
                    "application/json": {
                        schema: { $ref: "#/components/schemas/ErrorEnvelope" },
                    },
                },
            },
            Forbidden: {
                description: "Authenticated but not allowed",
                content: {
                    "application/json": {
                        schema: { $ref: "#/components/schemas/ErrorEnvelope" },
                    },
                },
            },
            ValidationError: {
                description: "Validation failed",
                content: {
                    "application/json": {
                        schema: { $ref: "#/components/schemas/ErrorEnvelope" },
                    },
                },
            },
        },
    },
    paths: {
        // -------- EARNINGS --------
        "/driver/earnings": {
            get: {
                tags: ["Earnings"],
                summary: "Driver earnings totals (wallet, today/week/month/all-time)",
                security: bearer,
                responses: {
                    200: { description: "Earnings totals" },
                    ...authErrors,
                },
            },
        },
        "/driver/earnings/summary": {
            get: {
                tags: ["Earnings"],
                summary: "Earnings summary with 7-day chart and breakdown",
                security: bearer,
                responses: {
                    200: { description: "Earnings summary" },
                    ...authErrors,
                },
            },
        },
        "/driver/earnings/history": {
            get: {
                tags: ["Earnings"],
                summary: "Paginated earning history from completed trips",
                security: bearer,
                parameters: offsetParams,
                responses: {
                    200: { description: "Earning history" },
                    ...authErrors,
                },
            },
        },

        // -------- REPORTS --------
        "/reports": {
            post: {
                tags: ["Reports"],
                summary: "Report a passenger or driver",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/ReportCreate",
                }),
                responses: {
                    201: { description: "Report submitted" },
                    ...validationErrors,
                    ...authErrors,
                    404: { description: "Reported user not found" },
                },
            },
        },
        "/reports/me": {
            get: {
                tags: ["Reports"],
                summary: "Reports I submitted",
                security: bearer,
                responses: {
                    200: { description: "My reports" },
                    ...authErrors,
                },
            },
        },

        // -------- SAVED LOCATIONS --------
        "/saved-locations": {
            get: {
                tags: ["Saved Locations"],
                summary: "List my saved locations",
                security: bearer,
                responses: { 200: { description: "Saved locations" }, ...authErrors },
            },
            post: {
                tags: ["Saved Locations"],
                summary: "Save a location (max 20; same label updates)",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/SavedLocation",
                }),
                responses: {
                    201: { description: "Saved location created" },
                    ...validationErrors,
                    ...authErrors,
                },
            },
        },
        "/saved-locations/{id}": {
            patch: {
                tags: ["Saved Locations"],
                summary: "Update a saved location",
                security: bearer,
                parameters: [pathId()],
                requestBody: jsonBody({
                    $ref: "#/components/schemas/SavedLocationUpdate",
                }),
                responses: {
                    200: { description: "Saved location updated" },
                    ...validationErrors,
                    ...authErrors,
                    404: { description: "Saved location not found" },
                },
            },
            delete: {
                tags: ["Saved Locations"],
                summary: "Delete a saved location",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Saved location deleted" },
                    ...authErrors,
                    404: { description: "Saved location not found" },
                },
            },
        },

        // -------- CHAT --------
        "/conversations": {
            post: {
                tags: ["Chat"],
                summary: "Start (or reuse) a conversation",
                description: "Returns 201 when created, 200 when the thread already exists.",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/ConversationCreate",
                }),
                responses: {
                    200: { description: "Conversation already exists" },
                    201: { description: "Conversation created" },
                    ...validationErrors,
                    ...authErrors,
                    404: { description: "User not found" },
                },
            },
            get: {
                tags: ["Chat"],
                summary: "My conversations with unread counts",
                security: bearer,
                responses: { 200: { description: "Conversations" }, ...authErrors },
            },
        },
        "/conversations/{id}/messages": {
            get: {
                tags: ["Chat"],
                summary: "Messages in a conversation (newest first)",
                security: bearer,
                parameters: [pathId(), ...offsetParams],
                responses: {
                    200: { description: "Messages" },
                    ...authErrors,
                    404: { description: "Conversation not found" },
                },
            },
            post: {
                tags: ["Chat"],
                summary: "Send a message",
                security: bearer,
                parameters: [pathId()],
                requestBody: jsonBody({
                    $ref: "#/components/schemas/MessageCreate",
                }),
                responses: {
                    201: { description: "Message sent" },
                    ...validationErrors,
                    ...authErrors,
                    404: { description: "Conversation not found" },
                },
            },
        },
        "/conversations/{id}/read": {
            patch: {
                tags: ["Chat"],
                summary: "Mark the other side's messages as read",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Conversation marked as read" },
                    ...authErrors,
                    404: { description: "Conversation not found" },
                },
            },
        },

        // -------- ADMIN CONSOLE --------
        "/admin/bookings": {
            get: {
                tags: ["Admin Console"],
                summary: "All platform bookings",
                security: bearer,
                parameters: [
                    q("status", "Booking status"),
                    q("rideId", "Filter by ride", { type: "string", format: "uuid" }),
                    q("passengerId", "Filter by passenger", { type: "string", format: "uuid" }),
                    q("search", "Booking reference"),
                    ...pageParams,
                ],
                responses: { 200: { description: "Bookings" }, ...authErrors },
            },
        },
        "/admin/bookings/{id}": {
            get: {
                tags: ["Admin Console"],
                summary: "Booking detail with ride, passenger and payment",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Booking" },
                    ...authErrors,
                    404: { description: "Booking not found" },
                },
            },
        },
        "/admin/payments": {
            get: {
                tags: ["Admin Console"],
                summary: "Payments with totals",
                security: bearer,
                parameters: [
                    q("status", "Payment status"),
                    q("method", "CARD | BANK_TRANSFER | WALLET"),
                    q("type", "BOOKING | WALLET_TOPUP | REFUND"),
                    q("userId", "Filter by user", { type: "string", format: "uuid" }),
                    ...pageParams,
                ],
                responses: { 200: { description: "Payments + summary" }, ...authErrors },
            },
        },
        "/admin/reports": {
            get: {
                tags: ["Admin Console"],
                summary: "User reports",
                security: bearer,
                parameters: [
                    q("status", "PENDING | REVIEWED | RESOLVED | DISMISSED"),
                    q("reason", "Report reason"),
                    ...pageParams,
                ],
                responses: { 200: { description: "Reports" }, ...authErrors },
            },
        },
        "/admin/reports/{id}": {
            patch: {
                tags: ["Admin Console"],
                summary: "Update a report's status",
                security: bearer,
                parameters: [pathId()],
                requestBody: jsonBody({
                    $ref: "#/components/schemas/ReportStatusUpdate",
                }),
                responses: {
                    200: { description: "Report updated" },
                    ...validationErrors,
                    ...authErrors,
                    404: { description: "Report not found" },
                },
            },
        },
        "/admin/verifications": {
            get: {
                tags: ["Admin Console"],
                summary: "Unified verification queue (driver/passenger documents, inspections)",
                security: bearer,
                parameters: [
                    q("type", "DRIVER_DOCUMENT | PASSENGER_DOCUMENT | VEHICLE_INSPECTION"),
                    q("status", "PENDING | APPROVED | REJECTED (mapped to PASSED/FAILED for inspections)"),
                    ...pageParams,
                ],
                responses: { 200: { description: "Verification queue" }, ...authErrors },
            },
        },

        // -------- CORPORATE PORTAL --------
        "/corporate/trips": {
            get: {
                tags: ["Corporate Portal"],
                summary: "Bookings made by company employees",
                security: bearer,
                parameters: [
                    q("status", "Booking status"),
                    q("employeeId", "Filter by employee", { type: "string", format: "uuid" }),
                    q("from", "Ride departure from (ISO date)"),
                    q("to", "Ride departure to (ISO date)"),
                    q("search", "Booking reference"),
                    ...pageParams,
                ],
                responses: { 200: { description: "Trips" }, ...authErrors },
            },
        },
        "/corporate/trips/{id}": {
            get: {
                tags: ["Corporate Portal"],
                summary: "Trip detail for one of my employees",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Trip" },
                    ...authErrors,
                    404: { description: "Trip not found" },
                },
            },
        },
        "/corporate/reports/summary": {
            get: {
                tags: ["Corporate Portal"],
                summary: "Spend/trip report aggregates",
                security: bearer,
                parameters: [
                    q("months", "Months in the spend series (1-24)", {
                        type: "integer",
                        minimum: 1,
                        maximum: 24,
                        default: 6,
                    }),
                ],
                responses: { 200: { description: "Report summary" }, ...authErrors },
            },
        },
        "/corporate/invitations": {
            post: {
                tags: ["Corporate Portal"],
                summary: "Invite an employee by email",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/InvitationCreate",
                }),
                responses: {
                    201: { description: "Invitation sent" },
                    ...validationErrors,
                    ...authErrors,
                    409: { description: "Pending invitation already exists" },
                },
            },
            get: {
                tags: ["Corporate Portal"],
                summary: "List invitations",
                security: bearer,
                parameters: [q("status", "PENDING | ACCEPTED | CANCELLED | EXPIRED")],
                responses: { 200: { description: "Invitations" }, ...authErrors },
            },
        },
        "/corporate/invitations/{id}": {
            delete: {
                tags: ["Corporate Portal"],
                summary: "Cancel a pending invitation",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Invitation cancelled" },
                    ...authErrors,
                    400: { description: "Invitation is not pending" },
                    404: { description: "Invitation not found" },
                },
            },
        },
        "/corporate/invitations/accept": {
            post: {
                tags: ["Corporate Portal"],
                summary: "Accept an invitation (any logged-in user)",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/InvitationAccept",
                }),
                responses: {
                    200: { description: "Invitation accepted; employee link created" },
                    ...validationErrors,
                    ...authErrors,
                    404: { description: "Invitation not found" },
                    409: { description: "User already belongs to a corporate account" },
                },
            },
        },

        // -------- BOOKING APPROVALS --------
        "/corporate/approvals": {
            get: {
                tags: ["Booking Approvals"],
                summary: "Corporate approval queue (undecided bookings are PENDING)",
                security: bearer,
                parameters: [
                    q("status", "PENDING | APPROVED | DECLINED"),
                    q("employeeId", "Filter by employee", { type: "string", format: "uuid" }),
                    ...pageParams,
                ],
                responses: { 200: { description: "Approvals" }, ...authErrors },
            },
        },
        "/corporate/approvals/{bookingId}": {
            patch: {
                tags: ["Booking Approvals"],
                summary: "Approve or decline an employee's booking",
                description: "Informational for now: it does not block the ride.",
                security: bearer,
                parameters: [pathId("bookingId")],
                requestBody: jsonBody({
                    $ref: "#/components/schemas/ApprovalReview",
                }),
                responses: {
                    200: { description: "Approval updated" },
                    ...validationErrors,
                    ...authErrors,
                    404: { description: "Booking not found or not in this corporate account" },
                },
            },
        },

        // -------- NOTIFICATION PREFERENCES --------
        "/notifications/preferences": {
            get: {
                tags: ["Notification Preferences"],
                summary: "My notification preferences",
                security: bearer,
                responses: { 200: { description: "Preferences" }, ...authErrors },
            },
            patch: {
                tags: ["Notification Preferences"],
                summary: "Update notification preferences",
                description:
                    "Stored now; enforcement is opt-in with ENFORCE_NOTIFICATION_PREFERENCES.",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/NotificationPreferences",
                }),
                responses: {
                    200: { description: "Preferences updated" },
                    ...validationErrors,
                    ...authErrors,
                },
            },
        },
    },
};

export default swaggerSpec;
