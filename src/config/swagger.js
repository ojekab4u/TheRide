// OpenAPI 3 specification for the TheRide API.
// Covers every router mounted in app.js. The role-separated HTML
// references in /docs remain available alongside this document.

const bearer = [{ bearerAuth: [] }];

const authErrors = {
    401: { $ref: "#/components/responses/Unauthorized" },
    403: { $ref: "#/components/responses/Forbidden" },
};

const validationErrors = {
    400: { $ref: "#/components/responses/ValidationError" },
};

const badRequest = {
    400: { $ref: "#/components/responses/BadRequest" },
};

const notFound = {
    404: { $ref: "#/components/responses/NotFound" },
};

const conflict = {
    409: { $ref: "#/components/responses/Conflict" },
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

const pathParam = (name, description, schema = { type: "string" }) => ({
    name,
    in: "path",
    required: true,
    description,
    schema,
});

const jsonBody = (schema) => ({
    required: true,
    content: { "application/json": { schema } },
});

const formBody = (properties, required = []) => ({
    required: true,
    content: {
        "multipart/form-data": {
            schema: {
                type: "object",
                properties,
                ...(required.length ? { required } : {}),
            },
        },
    },
});

const fileField = { type: "string", format: "binary" };

const swaggerSpec = {
    openapi: "3.0.3",
    info: {
        title: "TheRide API",
        version: "1.0.0",
        description:
            "Complete OpenAPI documentation for every endpoint mounted by the TheRide backend (Express 5). " +
            "All paths are relative to the server base URL, which already includes /api/v1. " +
            "Protected operations use a JWT in the Authorization header. " +
            "Role restrictions are noted in each operation description. " +
            "Validation failures return 400 with an errors object.",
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
        { name: "Auth", description: "Registration, login, onboarding and password management" },
        { name: "OTP", description: "Email and phone one-time codes" },
        { name: "Users", description: "Current user profile" },
        { name: "Rides", description: "Ride creation, search, lifecycle and live location" },
        { name: "Bookings", description: "Passenger bookings and driver decisions" },
        { name: "Payments", description: "Payment initialization, callbacks, refunds and history" },
        { name: "Drivers", description: "Driver profile" },
        { name: "Passengers", description: "Passenger profile and emergency contacts" },
        { name: "Vehicles", description: "Driver vehicles (multipart image upload)" },
        { name: "Vehicle Inspections", description: "Pre-ride vehicle inspection" },
        { name: "Driver Documents", description: "Driver identity and licence documents" },
        { name: "Passenger Documents", description: "Passenger identity documents" },
        { name: "Dashboard", description: "Role dashboards" },
        { name: "Notifications", description: "In-app notifications" },
        { name: "Notification Preferences", description: "Per-category notification settings" },
        { name: "Wallets", description: "Wallet balance, transactions and withdrawals" },
        { name: "Bank Accounts", description: "Payout bank accounts" },
        { name: "Earnings", description: "Driver earnings" },
        { name: "Admin", description: "Platform admin reviews and management" },
        { name: "Admin Console", description: "Platform admin views" },
        { name: "Corporate Portal", description: "Corporate profile, employees, trips and reports" },
        { name: "Booking Approvals", description: "Corporate booking approvals" },
        { name: "Maps", description: "Places, geocoding and routing. MAPS_PROVIDER=google (default, GOOGLE_MAPS_API_KEY) or mapbox (MAPBOX_ACCESS_TOKEN)." },
        { name: "Ratings", description: "Driver and passenger ratings" },
        { name: "Reports", description: "User reports" },
        { name: "Saved Locations", description: "Saved places" },
        { name: "Chat", description: "In-ride conversations. REST endpoints are documented here; realtime uses Socket.IO events at the API origin: conversation:join, message:send, message:new, conversation:read." },
        { name: "Admin Settings", description: "Platform settings sections and system status" },
        { name: "Legal Documents", description: "Terms, privacy and other legal documents plus user acceptance" },
        { name: "Security", description: "Two-factor authentication (TOTP) and biometrics preference" },
        { name: "Test", description: "Diagnostic upload and email routes" },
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
            RegisterRequest: {
                type: "object",
                required: ["email", "password", "confirmPassword"],
                description:
                    "role is required unless companyName + rcNumber are sent (corporate auto-detection). phoneNumber is required for drivers and passengers.",
                properties: {
                    firstName: { type: "string", minLength: 2, maxLength: 50 },
                    lastName: { type: "string", minLength: 2, maxLength: 50 },
                    fullName: { type: "string", minLength: 2, maxLength: 100 },
                    email: { type: "string", format: "email" },
                    phoneNumber: {
                        type: "string",
                        example: "08031234567",
                        description: "Nigerian phone number (0XXXXXXXXXX or +234XXXXXXXXXX).",
                    },
                    role: { type: "string", enum: ["DRIVER", "PASSENGER"] },
                    companyName: { type: "string" },
                    rcNumber: { type: "string" },
                    password: {
                        type: "string",
                        format: "password",
                        minLength: 8,
                        description:
                            "At least 8 characters with uppercase, lowercase, number and special character.",
                    },
                    confirmPassword: { type: "string", format: "password" },
                },
            },
            LoginRequest: {
                type: "object",
                required: ["password"],
                description:
                    "Provide one identifier: identifier (email, phone or DRV- Driver ID), driverId, email or phoneNumber.",
                properties: {
                    identifier: { type: "string", example: "ugo@example.com" },
                    driverId: { type: "string", example: "DRV-482913" },
                    email: { type: "string", format: "email" },
                    phoneNumber: { type: "string" },
                    password: { type: "string", format: "password" },
                },
            },
            SelectRoleRequest: {
                type: "object",
                required: ["role"],
                properties: {
                    role: { type: "string", enum: ["DRIVER", "PASSENGER"] },
                },
            },
            ChangePasswordRequest: {
                type: "object",
                required: ["currentPassword", "newPassword", "confirmPassword"],
                properties: {
                    currentPassword: { type: "string", format: "password" },
                    newPassword: {
                        type: "string",
                        format: "password",
                        minLength: 8,
                        description:
                            "At least 8 characters with uppercase, lowercase and number; must differ from currentPassword.",
                    },
                    confirmPassword: { type: "string", format: "password" },
                },
            },
            ForgotPasswordRequest: {
                type: "object",
                description: "Email or phoneNumber is required.",
                properties: {
                    email: { type: "string", format: "email" },
                    phoneNumber: { type: "string" },
                },
            },
            VerifyResetCodeRequest: {
                type: "object",
                required: ["email", "code"],
                properties: {
                    email: { type: "string", format: "email" },
                    code: { type: "string", pattern: "^\\d{4}$", example: "1550" },
                },
            },
            ResetPasswordRequest: {
                type: "object",
                required: ["newPassword", "confirmPassword"],
                properties: {
                    newPassword: { type: "string", format: "password", minLength: 8 },
                    confirmPassword: { type: "string", format: "password" },
                },
            },
            ResetPasswordByCodeRequest: {
                type: "object",
                required: ["email", "code", "newPassword", "confirmPassword"],
                properties: {
                    email: { type: "string", format: "email" },
                    code: { type: "string", pattern: "^\\d{4}$" },
                    newPassword: { type: "string", format: "password", minLength: 8 },
                    confirmPassword: { type: "string", format: "password" },
                },
            },
            EmailOTPRequest: {
                type: "object",
                required: ["email"],
                properties: { email: { type: "string", format: "email" } },
            },
            VerifyEmailOTPRequest: {
                type: "object",
                required: ["email", "code"],
                properties: {
                    email: { type: "string", format: "email" },
                    code: { type: "string", pattern: "^\\d{4}$" },
                },
            },
            PhoneOTPRequest: {
                type: "object",
                required: ["phoneNumber"],
                properties: { phoneNumber: { type: "string" } },
            },
            VerifyPhoneOTPRequest: {
                type: "object",
                required: ["phoneNumber", "code"],
                properties: {
                    phoneNumber: { type: "string" },
                    code: { type: "string", minLength: 4, maxLength: 4 },
                },
            },
            UpdateProfileRequest: {
                type: "object",
                properties: {
                    firstName: { type: "string" },
                    lastName: { type: "string" },
                    phoneNumber: { type: "string" },
                    profilePicture: { type: "string", description: "Image URL" },
                },
            },
            RideCreateRequest: {
                type: "object",
                required: [
                    "pickupLocation",
                    "pickupLatitude",
                    "pickupLongitude",
                    "destination",
                    "destinationLatitude",
                    "destinationLongitude",
                    "departureTime",
                    "availableSeats",
                    "pricePerSeat",
                    "vehicleId",
                ],
                properties: {
                    pickupLocation: { type: "string" },
                    pickupLatitude: { type: "number", minimum: -90, maximum: 90 },
                    pickupLongitude: { type: "number", minimum: -180, maximum: 180 },
                    destination: { type: "string" },
                    destinationLatitude: { type: "number", minimum: -90, maximum: 90 },
                    destinationLongitude: { type: "number", minimum: -180, maximum: 180 },
                    departureTime: { type: "string", format: "date-time" },
                    availableSeats: { type: "integer", minimum: 1 },
                    pricePerSeat: { type: "number", minimum: 0 },
                    allowRecurringBooking: { type: "boolean", default: false },
                    vehicleId: {
                        type: "string",
                        format: "uuid",
                        description:
                            "An APPROVED vehicle owned by the driver whose inspection PASSED.",
                    },
                },
            },
            RideUpdateRequest: {
                type: "object",
                description: "Every field is optional; only SCHEDULED rides can be updated.",
                properties: {
                    pickupLocation: { type: "string" },
                    pickupLatitude: { type: "number" },
                    pickupLongitude: { type: "number" },
                    destination: { type: "string" },
                    destinationLatitude: { type: "number" },
                    destinationLongitude: { type: "number" },
                    departureTime: { type: "string", format: "date-time" },
                    availableSeats: { type: "integer", minimum: 1 },
                    pricePerSeat: { type: "number", minimum: 0 },
                    allowRecurringBooking: { type: "boolean" },
                },
            },
            RideLocationRequest: {
                type: "object",
                required: ["latitude", "longitude"],
                properties: {
                    latitude: { type: "number", minimum: -90, maximum: 90 },
                    longitude: { type: "number", minimum: -180, maximum: 180 },
                },
            },
            RideCancelRequest: {
                type: "object",
                properties: { reason: { type: "string" } },
            },
            BookingCreateRequest: {
                type: "object",
                required: ["rideId", "numberOfSeats"],
                description:
                    "travelDate is required when isRecurring is false; recurrenceDays, recurrenceStartDate and recurrenceEndDate are required when isRecurring is true.",
                properties: {
                    rideId: { type: "string", format: "uuid" },
                    numberOfSeats: { type: "integer", minimum: 1 },
                    isRecurring: { type: "boolean" },
                    travelDate: { type: "string", format: "date" },
                    recurrenceDays: {
                        type: "array",
                        minItems: 1,
                        items: { type: "string", example: "MON" },
                    },
                    recurrenceStartDate: { type: "string", format: "date" },
                    recurrenceEndDate: { type: "string", format: "date" },
                },
            },
            BookingCancelRequest: {
                type: "object",
                properties: { reason: { type: "string" } },
            },
            BookingRejectRequest: {
                type: "object",
                required: ["reason"],
                properties: { reason: { type: "string" } },
            },
            PaymentInitializeRequest: {
                type: "object",
                required: ["amount", "paymentMethod", "paymentType"],
                properties: {
                    amount: { type: "number", minimum: 0, exclusiveMinimum: true },
                    paymentMethod: {
                        type: "string",
                        enum: ["CARD", "BANK_TRANSFER", "WALLET"],
                    },
                    paymentType: {
                        type: "string",
                        enum: ["BOOKING", "WALLET_TOPUP", "REFUND"],
                    },
                },
            },
            DriverProfileRequest: {
                type: "object",
                required: ["licenseNumber", "licenseExpiry", "yearsOfExperience"],
                properties: {
                    licenseNumber: { type: "string" },
                    licenseExpiry: { type: "string", format: "date" },
                    yearsOfExperience: { type: "integer", minimum: 0 },
                    preferredVehicleType: {
                        type: "string",
                        enum: ["SEDAN", "SUV", "MINIBUS", "TRUCK", "BIKE"],
                    },
                },
            },
            DriverProfileUpdateRequest: {
                type: "object",
                properties: {
                    licenseNumber: { type: "string" },
                    licenseExpiry: { type: "string", format: "date" },
                    yearsOfExperience: { type: "integer", minimum: 0 },
                    preferredVehicleType: {
                        type: "string",
                        enum: ["SEDAN", "SUV", "MINIBUS", "TRUCK", "BIKE"],
                    },
                },
            },
            PassengerProfileRequest: {
                type: "object",
                required: ["gender", "dateOfBirth", "homeLocation"],
                properties: {
                    gender: { type: "string", enum: ["MALE", "FEMALE", "OTHER"] },
                    dateOfBirth: { type: "string", format: "date" },
                    occupation: { type: "string" },
                    homeLocation: { type: "string" },
                    officeLocation: { type: "string" },
                },
            },
            PassengerProfileUpdateRequest: {
                type: "object",
                properties: {
                    gender: { type: "string", enum: ["MALE", "FEMALE", "OTHER"] },
                    dateOfBirth: { type: "string", format: "date" },
                    occupation: { type: "string" },
                    homeLocation: { type: "string" },
                    officeLocation: { type: "string" },
                },
            },
            EmergencyContactRequest: {
                type: "object",
                required: ["fullName", "phoneNumber", "relationship"],
                properties: {
                    fullName: { type: "string" },
                    phoneNumber: { type: "string" },
                    relationship: { type: "string" },
                },
            },
            AdminReviewRequest: {
                type: "object",
                required: ["status"],
                properties: {
                    status: { type: "string", enum: ["APPROVED", "REJECTED"] },
                    reason: {
                        type: "string",
                        description: "Optional note shown to the user on rejection.",
                    },
                    rejectionReason: {
                        type: "string",
                        description: "Read by the vehicle review endpoint.",
                    },
                },
            },
            InspectionReviewRequest: {
                type: "object",
                required: ["status"],
                properties: {
                    status: { type: "string", enum: ["PASSED", "FAILED"] },
                    reviewNote: { type: "string" },
                },
            },
            UserRoleRequest: {
                type: "object",
                required: ["role"],
                properties: {
                    role: {
                        type: "string",
                        enum: ["PASSENGER", "DRIVER", "CORPORATE_ADMIN", "PLATFORM_ADMIN"],
                    },
                },
            },
            CorporateProfileRequest: {
                type: "object",
                required: ["companyName", "rcNumber", "companyPhone", "companyAddress"],
                properties: {
                    companyName: { type: "string" },
                    rcNumber: { type: "string" },
                    companyPhone: { type: "string" },
                    companyAddress: { type: "string" },
                    industry: { type: "string" },
                },
            },
            CorporateProfileUpdateRequest: {
                type: "object",
                properties: {
                    companyName: { type: "string" },
                    rcNumber: { type: "string" },
                    companyPhone: { type: "string" },
                    companyAddress: { type: "string" },
                    industry: { type: "string" },
                    companyLogo: { type: "string", description: "Logo URL" },
                },
            },
            EmployeeCreateRequest: {
                type: "object",
                required: ["userId"],
                properties: {
                    userId: { type: "string", format: "uuid" },
                    department: { type: "string" },
                    employeeId: { type: "string" },
                    position: { type: "string" },
                },
            },
            EmployeeUpdateRequest: {
                type: "object",
                properties: {
                    department: { type: "string" },
                    employeeId: { type: "string" },
                    position: { type: "string" },
                    status: { type: "string", enum: ["ACTIVE", "INACTIVE"] },
                },
            },
            RatingRequest: {
                type: "object",
                required: ["rating"],
                properties: {
                    rating: { type: "integer", minimum: 1, maximum: 5 },
                    comment: { type: "string", maxLength: 500 },
                },
            },
            TestEmailRequest: {
                type: "object",
                required: ["email"],
                properties: {
                    email: { type: "string", format: "email" },
                    type: {
                        type: "string",
                        description: 'Send a password-reset email when type is "reset"; otherwise an OTP email.',
                    },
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
            BadRequest: {
                description: "Invalid request or business-rule violation",
                content: {
                    "application/json": {
                        schema: { $ref: "#/components/schemas/ErrorEnvelope" },
                    },
                },
            },
            NotFound: {
                description: "Resource not found",
                content: {
                    "application/json": {
                        schema: { $ref: "#/components/schemas/ErrorEnvelope" },
                    },
                },
            },
            Conflict: {
                description: "Duplicate resource or state conflict",
                content: {
                    "application/json": {
                        schema: { $ref: "#/components/schemas/ErrorEnvelope" },
                    },
                },
            },
        },
    },
    paths: {
        // -------- AUTH --------
        "/auth/register": {
            post: {
                tags: ["Auth"],
                summary: "Register a driver, passenger or corporate admin",
                description:
                    "Corporate accounts are auto-detected when companyName and rcNumber are sent instead of a role. " +
                    "Sends an email (and phone) OTP and creates the role profile and wallet.",
                requestBody: jsonBody({
                    $ref: "#/components/schemas/RegisterRequest",
                }),
                responses: {
                    201: {
                        description:
                            "Registered. Response includes email, role and role-specific fields (driverId for drivers, companyName/rcNumber for corporate).",
                    },
                    ...validationErrors,
                    ...conflict,
                },
            },
        },
        "/auth/login": {
            post: {
                tags: ["Auth"],
                summary: "Log in with email, phone or Driver ID",
                description:
                    "Returns a JWT and a role-specific user payload. Requires a verified email.",
                requestBody: jsonBody({
                    $ref: "#/components/schemas/LoginRequest",
                }),
                responses: {
                    200: { description: "Login successful; token and user returned." },
                    ...validationErrors,
                    401: { description: "Invalid credentials." },
                    403: { description: "Email not verified yet." },
                },
            },
        },
        "/auth/logout": {
            post: {
                tags: ["Auth"],
                summary: "Log out",
                description: "Stateless: the client discards the token.",
                security: bearer,
                responses: {
                    200: { description: "Logged out successfully." },
                    ...authErrors,
                },
            },
        },
        "/auth/onboarding-status": {
            get: {
                tags: ["Auth"],
                summary: "Onboarding status and next step for the current user",
                description:
                    "nextStep is one of VERIFY_EMAIL, COMPLETE_PROFILE, UPLOAD_DOCUMENTS, AWAIT_VERIFICATION, " +
                    "REUPLOAD_DOCUMENTS, ADD_VEHICLE or DASHBOARD depending on role and progress.",
                security: bearer,
                responses: {
                    200: { description: "Onboarding status." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/auth/select-role": {
            patch: {
                tags: ["Auth"],
                summary: "Select DRIVER or PASSENGER role",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/SelectRoleRequest",
                }),
                responses: {
                    200: { description: "Role selected successfully." },
                    ...validationErrors,
                    409: { description: "Role has already been selected." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/auth/change-password": {
            patch: {
                tags: ["Auth"],
                summary: "Change the current user's password",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/ChangePasswordRequest",
                }),
                responses: {
                    200: { description: "Password changed successfully." },
                    ...validationErrors,
                    ...authErrors,
                    404: { description: "User not found." },
                },
            },
        },
        "/auth/forgot-password": {
            post: {
                tags: ["Auth"],
                summary: "Request a password reset",
                description:
                    "Drivers and passengers receive a 4-digit code; some flows send a web reset link instead.",
                requestBody: jsonBody({
                    $ref: "#/components/schemas/ForgotPasswordRequest",
                }),
                responses: {
                    200: {
                        description:
                            "Reset instructions sent. The response is the same even when the account does not exist.",
                    },
                    ...validationErrors,
                    ...badRequest,
                },
            },
        },
        "/auth/verify-reset-code": {
            post: {
                tags: ["Auth"],
                summary: "Verify the 4-digit reset code",
                description: "Returns a short-lived resetToken used by the final reset step.",
                requestBody: jsonBody({
                    $ref: "#/components/schemas/VerifyResetCodeRequest",
                }),
                responses: {
                    200: { description: "Reset code verified; resetToken returned." },
                    ...validationErrors,
                    400: { description: "Invalid or expired reset code." },
                    404: { description: "User not found." },
                },
            },
        },
        "/auth/reset-password": {
            post: {
                tags: ["Auth"],
                summary: "Reset the password with email + code",
                requestBody: jsonBody({
                    $ref: "#/components/schemas/ResetPasswordByCodeRequest",
                }),
                responses: {
                    200: { description: "Password reset successfully." },
                    ...validationErrors,
                    400: { description: "Invalid or expired reset code." },
                    404: { description: "User not found." },
                },
            },
        },
        "/auth/reset-password/{token}": {
            post: {
                tags: ["Auth"],
                summary: "Reset the password with a reset token",
                parameters: [
                    pathParam("token", "Reset token from the emailed link or verify-reset-code."),
                ],
                requestBody: jsonBody({
                    $ref: "#/components/schemas/ResetPasswordRequest",
                }),
                responses: {
                    200: { description: "Password reset successfully." },
                    ...validationErrors,
                    400: { description: "Invalid or expired reset token." },
                },
            },
        },

        // -------- OTP --------
        "/otp/send-email": {
            post: {
                tags: ["OTP"],
                summary: "Send an email OTP",
                requestBody: jsonBody({
                    $ref: "#/components/schemas/EmailOTPRequest",
                }),
                responses: {
                    200: { description: "OTP sent successfully." },
                    ...validationErrors,
                    404: { description: "User not found." },
                },
            },
        },
        "/otp/resend-email": {
            post: {
                tags: ["OTP"],
                summary: "Resend an email OTP",
                requestBody: jsonBody({
                    $ref: "#/components/schemas/EmailOTPRequest",
                }),
                responses: {
                    200: { description: "OTP resent successfully." },
                    ...validationErrors,
                    404: { description: "User not found." },
                },
            },
        },
        "/otp/verify-email": {
            post: {
                tags: ["OTP"],
                summary: "Verify an email OTP",
                requestBody: jsonBody({
                    $ref: "#/components/schemas/VerifyEmailOTPRequest",
                }),
                responses: {
                    200: { description: "Email verified successfully." },
                    ...validationErrors,
                    400: { description: "Invalid or expired OTP." },
                    404: { description: "User not found." },
                },
            },
        },
        "/otp/send-phone": {
            post: {
                tags: ["OTP"],
                summary: "Send a phone (SMS) OTP",
                requestBody: jsonBody({
                    $ref: "#/components/schemas/PhoneOTPRequest",
                }),
                responses: {
                    200: { description: "Phone OTP sent successfully." },
                    ...validationErrors,
                    404: { description: "User not found." },
                },
            },
        },
        "/otp/verify-phone": {
            post: {
                tags: ["OTP"],
                summary: "Verify a phone (SMS) OTP",
                requestBody: jsonBody({
                    $ref: "#/components/schemas/VerifyPhoneOTPRequest",
                }),
                responses: {
                    200: { description: "Phone verified successfully." },
                    ...validationErrors,
                    400: { description: "Invalid or expired OTP." },
                    404: { description: "User not found." },
                },
            },
        },

        // -------- USERS --------
        "/users/profile": {
            get: {
                tags: ["Users"],
                summary: "Get my profile",
                security: bearer,
                responses: {
                    200: { description: "Profile retrieved." },
                    ...authErrors,
                    ...notFound,
                },
            },
            patch: {
                tags: ["Users"],
                summary: "Update my profile",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/UpdateProfileRequest",
                }),
                responses: {
                    200: { description: "Profile updated." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/users/avatar": {
            post: {
                tags: ["Users"],
                summary: "Upload my avatar (multipart/form-data)",
                description:
                    "The image is stored on Cloudinary and its URL saved to profilePicture.",
                security: bearer,
                requestBody: formBody(
                    {
                        avatar: fileField,
                    },
                    ["avatar"]
                ),
                responses: {
                    200: { description: "Avatar updated; profilePicture returned." },
                    400: { description: "Avatar image is required." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },

        // -------- RIDES --------
        "/rides": {
            post: {
                tags: ["Rides"],
                summary: "Create a ride (driver)",
                description:
                    "Requires DRIVER role and an APPROVED vehicle whose inspection has PASSED. Generates a short rideCode.",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/RideCreateRequest",
                }),
                responses: {
                    201: { description: "Ride created successfully." },
                    ...validationErrors,
                    ...badRequest,
                    ...authErrors,
                    404: { description: "Driver profile, vehicle or approved vehicle not found." },
                },
            },
            get: {
                tags: ["Rides"],
                summary: "List rides (public)",
                description:
                    "Public listing ordered by departure time. remainingSeats is recalculated per ride.",
                parameters: [
                    q("pickup", "Filter by pickup location (case-insensitive)"),
                    q("destination", "Filter by destination (case-insensitive)"),
                    q("status", "Ride status", {
                        type: "string",
                        enum: ["SCHEDULED", "ACCEPTED", "ONGOING", "COMPLETED", "CANCELLED"],
                    }),
                    ...pageParams,
                ],
                responses: {
                    200: { description: "Paginated rides with their vehicle." },
                },
            },
        },
        "/rides/search": {
            get: {
                tags: ["Rides"],
                summary: "Search available rides (passenger)",
                description:
                    "Only SCHEDULED/ACCEPTED rides with enough remaining seats are returned, with driver and vehicle summaries.",
                security: bearer,
                parameters: [
                    q("pickup", "Pickup text"),
                    q("destination", "Destination text"),
                    q("departureDate", "Departure day (YYYY-MM-DD)", {
                        type: "string",
                        format: "date",
                    }),
                    q("seats", "Minimum seats needed", {
                        type: "integer",
                        minimum: 1,
                        default: 1,
                    }),
                    q("minPrice", "Minimum price per seat", { type: "number", minimum: 0 }),
                    q("maxPrice", "Maximum price per seat", { type: "number", minimum: 0 }),
                    q("vehicleType", "Vehicle type", {
                        type: "string",
                        enum: ["SEDAN", "SUV", "MINIBUS", "TRUCK", "BIKE"],
                    }),
                    q("verifiedOnly", "Only verified drivers", { type: "boolean" }),
                    ...pageParams,
                ],
                responses: {
                    200: { description: "Matching rides." },
                    ...badRequest,
                    ...authErrors,
                },
            },
        },
        "/rides/history": {
            get: {
                tags: ["Rides"],
                summary: "Ride history for the current passenger or driver",
                description:
                    "Passengers get their bookings with rides; drivers get rides of their vehicle. Requires PASSENGER or DRIVER role.",
                security: bearer,
                parameters: [
                    q("status", "Booking status (passenger) or ride status (driver)"),
                    ...pageParams,
                ],
                responses: {
                    200: { description: "Paginated history." },
                    ...authErrors,
                    404: { description: "Driver profile or vehicle not found." },
                },
            },
        },
        "/rides/history/me": {
            get: {
                tags: ["Rides"],
                summary: "My rides as a driver",
                description: "Requires DRIVER role and an approved driver profile with an approved vehicle.",
                security: bearer,
                responses: {
                    200: { description: "Driver rides ordered by departure time." },
                    ...authErrors,
                    404: { description: "Approved driver profile or vehicle not found." },
                },
            },
        },
        "/rides/{id}": {
            get: {
                tags: ["Rides"],
                summary: "Get a ride by ID",
                description: "Includes vehicle, driver profile and driver user summary.",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Ride detail." },
                    400: { description: "Invalid ride ID." },
                    ...authErrors,
                    ...notFound,
                },
            },
            patch: {
                tags: ["Rides"],
                summary: "Update a ride (driver owner)",
                description: "Only rides with SCHEDULED status can be updated.",
                security: bearer,
                parameters: [pathId()],
                requestBody: jsonBody({
                    $ref: "#/components/schemas/RideUpdateRequest",
                }),
                responses: {
                    200: { description: "Ride updated." },
                    400: { description: "Invalid ride ID or ride is not SCHEDULED." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
                },
            },
            delete: {
                tags: ["Rides"],
                summary: "Delete a ride (driver owner)",
                description: "Only SCHEDULED rides can be deleted.",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Ride deleted." },
                    400: { description: "Invalid ride ID or ride is not SCHEDULED." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/rides/{id}/cancel": {
            patch: {
                tags: ["Rides"],
                summary: "Cancel a ride (driver owner)",
                description:
                    "Sets status CANCELLED, stores the optional reason and cancels every PENDING/ACCEPTED booking.",
                security: bearer,
                parameters: [pathId()],
                requestBody: {
                    required: false,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/RideCancelRequest" },
                        },
                    },
                },
                responses: {
                    200: { description: "Ride cancelled." },
                    400: { description: "Invalid ride ID, already cancelled or completed." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/rides/{id}/arrive": {
            patch: {
                tags: ["Rides"],
                summary: "Record driver arrival",
                description:
                    "Ride must be ACCEPTED. Notifies accepted passengers; each must acknowledge before the ride can start.",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Driver arrival recorded." },
                    400: { description: "Ride not accepted or arrival already recorded." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/rides/{id}/start": {
            patch: {
                tags: ["Rides"],
                summary: "Start a ride (driver owner)",
                description:
                    "Requires accepted bookings, all passengers acknowledged. Status becomes ONGOING.",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Ride started." },
                    400: {
                        description:
                            "Already started/completed/cancelled, no confirmed passengers, or unacknowledged passengers.",
                    },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/rides/{id}/complete": {
            patch: {
                tags: ["Rides"],
                summary: "Complete a ride (driver owner)",
                description:
                    "Only ONGOING rides. Charges each accepted passenger's wallet, credits the driver and marks bookings COMPLETED.",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Ride completed and payments settled." },
                    400: {
                        description:
                            "Ride not ongoing, already completed/cancelled, no accepted bookings or insufficient wallet balance.",
                    },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/rides/{id}/location": {
            patch: {
                tags: ["Rides"],
                summary: "Update live ride location (driver)",
                description: "Allowed only when the ride is ACCEPTED or ONGOING.",
                security: bearer,
                parameters: [pathId()],
                requestBody: jsonBody({
                    $ref: "#/components/schemas/RideLocationRequest",
                }),
                responses: {
                    200: { description: "Location updated." },
                    400: { description: "Ride not accepted/ongoing." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
                },
            },
            get: {
                tags: ["Rides"],
                summary: "Get live ride location (passenger)",
                description:
                    "Only a passenger with an ACCEPTED booking on the ride can read it.",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Latitude, longitude, last update and ride status." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },

        // -------- BOOKINGS --------
        "/bookings": {
            post: {
                tags: ["Bookings"],
                summary: "Book seats on a ride (passenger)",
                description:
                    "The ride must be SCHEDULED with enough seats and the wallet must cover the fare. Supports recurring bookings.",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/BookingCreateRequest",
                }),
                responses: {
                    201: { description: "Booking created (PENDING)." },
                    ...validationErrors,
                    ...badRequest,
                    ...authErrors,
                    ...notFound,
                },
            },
            get: {
                tags: ["Bookings"],
                summary: "List my bookings",
                description: "Returns bookings scoped to the current user and role.",
                security: bearer,
                responses: {
                    200: { description: "Bookings." },
                    ...authErrors,
                },
            },
        },
        "/bookings/driver": {
            get: {
                tags: ["Bookings"],
                summary: "Bookings received on my rides (driver)",
                description:
                    "Pending bookings older than 15 minutes are auto-cancelled and the passenger notified.",
                security: bearer,
                responses: {
                    200: { description: "Driver bookings." },
                    ...authErrors,
                },
            },
        },
        "/bookings/history": {
            get: {
                tags: ["Bookings"],
                summary: "My booking history (passenger)",
                security: bearer,
                parameters: [
                    q("status", "Booking status", {
                        type: "string",
                        enum: ["PENDING", "ACCEPTED", "REJECTED", "CANCELLED", "COMPLETED"],
                    }),
                    ...pageParams,
                ],
                responses: {
                    200: { description: "Paginated booking history with rides." },
                    ...authErrors,
                },
            },
        },
        "/bookings/{id}": {
            get: {
                tags: ["Bookings"],
                summary: "Get a booking by ID",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Booking with ride, vehicle and driver info." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/bookings/{id}/cancel": {
            patch: {
                tags: ["Bookings"],
                summary: "Cancel a booking (passenger)",
                description: "Held seats are released.",
                security: bearer,
                parameters: [pathId()],
                requestBody: {
                    required: false,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/BookingCancelRequest" },
                        },
                    },
                },
                responses: {
                    200: { description: "Booking cancelled." },
                    ...validationErrors,
                    ...badRequest,
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/bookings/{id}/accept": {
            patch: {
                tags: ["Bookings"],
                summary: "Accept a pending booking (driver)",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Booking accepted; passenger notified." },
                    ...badRequest,
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/bookings/{id}/acknowledge": {
            patch: {
                tags: ["Bookings"],
                summary: "Acknowledge driver arrival (passenger)",
                description: "Required before the driver can start the ride.",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Driver arrival acknowledged." },
                    ...badRequest,
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/bookings/{id}/reject": {
            patch: {
                tags: ["Bookings"],
                summary: "Reject a pending booking (driver)",
                security: bearer,
                parameters: [pathId()],
                requestBody: jsonBody({
                    $ref: "#/components/schemas/BookingRejectRequest",
                }),
                responses: {
                    200: { description: "Booking rejected; passenger notified." },
                    ...validationErrors,
                    ...badRequest,
                    ...authErrors,
                    ...notFound,
                },
            },
        },

        // -------- PAYMENTS --------
        "/payments/initialize": {
            post: {
                tags: ["Payments"],
                summary: "Initialize a payment",
                description:
                    "Creates a PENDING payment with a generated reference. When PAYSTACK_SECRET_KEY is set, the response also includes authorizationUrl and accessCode, and Paystack hosts the checkout. Otherwise a callback (or the mock callback) marks it SUCCESS and credits the wallet.",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/PaymentInitializeRequest",
                }),
                responses: {
                    201: { description: "Payment initialized; reference (and Paystack authorizationUrl when configured) returned." },
                    400: { description: "Amount must be greater than zero." },
                    ...authErrors,
                },
            },
        },
        "/payments/verify/{reference}": {
            get: {
                tags: ["Payments"],
                summary: "Verify a Paystack payment and credit the wallet",
                description:
                    "Idempotent. Requires Paystack to be configured; verifies with Paystack that the amount matches before crediting.",
                security: bearer,
                parameters: [
                    pathParam("reference", "Payment reference."),
                ],
                responses: {
                    200: { description: "Payment verified (or already successful)." },
                    400: { description: "Paystack is not configured, not successful, or amount mismatch." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/payments/webhook/paystack": {
            post: {
                tags: ["Payments"],
                summary: "Paystack webhook (public)",
                description:
                    "Set this URL in the Paystack dashboard. The x-paystack-signature header is verified with HMAC-SHA512 against the raw body; charge.success is confirmed idempotently.",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { type: "object" },
                        },
                    },
                },
                responses: {
                    200: { description: "Acknowledged." },
                    401: { description: "Invalid signature or Paystack not configured." },
                },
            },
        },
        "/payments/mock-callback/{reference}": {
            post: {
                tags: ["Payments"],
                summary: "Simulate the payment gateway callback (admin)",
                description: "Marks the payment SUCCESS and credits the wallet.",
                security: bearer,
                parameters: [
                    pathParam("reference", "Payment reference."),
                ],
                responses: {
                    200: { description: "Payment verified and wallet credited." },
                    400: { description: "Payment already verified." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/payments/refund/{reference}": {
            patch: {
                tags: ["Payments"],
                summary: "Refund a successful payment (admin)",
                description: "Marks the payment REFUNDED and credits the amount back to the wallet.",
                security: bearer,
                parameters: [
                    pathParam("reference", "Payment reference."),
                ],
                responses: {
                    200: { description: "Payment refunded." },
                    400: { description: "Already refunded or payment is not SUCCESS." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/payments/history": {
            get: {
                tags: ["Payments"],
                summary: "My payment history",
                security: bearer,
                responses: {
                    200: { description: "Payments ordered newest first." },
                    ...authErrors,
                },
            },
        },

        // -------- DRIVERS --------
        "/drivers/profile": {
            post: {
                tags: ["Drivers"],
                summary: "Create or complete my driver profile",
                description:
                    "Requires DRIVER role. A profile row already exists from registration; this completes it.",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/DriverProfileRequest",
                }),
                responses: {
                    201: { description: "Driver profile created/completed." },
                    ...validationErrors,
                    ...authErrors,
                    404: { description: "User not found." },
                    ...conflict,
                },
            },
            get: {
                tags: ["Drivers"],
                summary: "Get my driver profile with ratings",
                security: bearer,
                responses: {
                    200: { description: "Profile, driver details and average rating." },
                    ...authErrors,
                    ...notFound,
                },
            },
            patch: {
                tags: ["Drivers"],
                summary: "Update my driver profile",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/DriverProfileUpdateRequest",
                }),
                responses: {
                    200: { description: "Driver profile updated." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/drivers/stats": {
            get: {
                tags: ["Drivers"],
                summary: "Driver profile stats (trips, earnings, acceptance, rating)",
                security: bearer,
                responses: {
                    200: { description: "Stats: totalTrips, totalEarnings, averagePerTrip, acceptanceRate, rating { average, count }, yearsOfExperience, totalVehicles, memberSince." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },

        // -------- PASSENGERS --------
        "/passengers/profile": {
            post: {
                tags: ["Passengers"],
                summary: "Create or complete my passenger profile",
                description:
                    "Requires PASSENGER role. Sets profileCompleted, which moves onboarding to the next step.",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/PassengerProfileRequest",
                }),
                responses: {
                    201: { description: "Passenger profile created/completed." },
                    ...validationErrors,
                    ...authErrors,
                },
            },
            get: {
                tags: ["Passengers"],
                summary: "Get my passenger profile",
                description:
                    "Includes wallet, stats, ratings, profile completion and linked documents/emergency contact.",
                security: bearer,
                responses: {
                    200: { description: "Passenger profile." },
                    ...authErrors,
                    ...notFound,
                },
            },
            patch: {
                tags: ["Passengers"],
                summary: "Update my passenger profile",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/PassengerProfileUpdateRequest",
                }),
                responses: {
                    200: { description: "Passenger profile updated." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/passengers/stats": {
            get: {
                tags: ["Passengers"],
                summary: "Passenger profile stats (trips, spend, rating)",
                security: bearer,
                responses: {
                    200: { description: "Stats: totalTrips, totalSpent, averagePerTrip, rating { average, count }, memberSince." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/passengers/emergency-contact": {
            post: {
                tags: ["Passengers"],
                summary: "Add an emergency contact",
                description:
                    "Requires an existing passenger profile. Marks the user as verified. Only one contact is allowed.",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/EmergencyContactRequest",
                }),
                responses: {
                    201: { description: "Emergency contact created." },
                    ...validationErrors,
                    ...authErrors,
                    400: { description: "Passenger profile missing or contact already exists." },
                },
            },
        },

        // -------- VEHICLES --------
        "/vehicles": {
            post: {
                tags: ["Vehicles"],
                summary: "Register a vehicle (driver, multipart)",
                description:
                    "Image files are uploaded to Cloudinary. Only image mimetypes are accepted by the upload middleware.",
                security: bearer,
                requestBody: formBody(
                    {
                        brand: { type: "string" },
                        model: { type: "string" },
                        year: {
                            type: "integer",
                            minimum: 1990,
                            description: "Up to next calendar year.",
                        },
                        color: { type: "string" },
                        plateNumber: { type: "string" },
                        vehicleType: {
                            type: "string",
                            enum: ["SEDAN", "SUV", "MINIBUS", "TRUCK", "BIKE"],
                        },
                        seatCapacity: { type: "integer", minimum: 1, maximum: 80 },
                        insuranceExpiry: { type: "string", format: "date" },
                        frontImage: fileField,
                        rearImage: fileField,
                        leftImage: fileField,
                        rightImage: fileField,
                        interiorImage: fileField,
                    },
                    [
                        "brand",
                        "model",
                        "year",
                        "color",
                        "plateNumber",
                        "vehicleType",
                        "seatCapacity",
                    ]
                ),
                responses: {
                    201: { description: "Vehicle registered (verificationStatus PENDING)." },
                    ...validationErrors,
                    ...authErrors,
                    404: { description: "Driver profile not found." },
                },
            },
            get: {
                tags: ["Vehicles"],
                summary: "List my vehicles (driver)",
                security: bearer,
                responses: {
                    200: { description: "Owned vehicles." },
                    ...authErrors,
                },
            },
        },
        "/vehicles/{id}": {
            get: {
                tags: ["Vehicles"],
                summary: "Get one of my vehicles (driver)",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Vehicle detail." },
                    ...authErrors,
                    ...notFound,
                },
            },
            patch: {
                tags: ["Vehicles"],
                summary: "Update a vehicle (driver, multipart)",
                description: "Every field is optional, including the image file fields.",
                security: bearer,
                parameters: [pathId()],
                requestBody: formBody({
                    brand: { type: "string" },
                    model: { type: "string" },
                    year: { type: "integer", minimum: 1990 },
                    color: { type: "string" },
                    plateNumber: { type: "string" },
                    vehicleType: {
                        type: "string",
                        enum: ["SEDAN", "SUV", "MINIBUS", "TRUCK", "BIKE"],
                    },
                    seatCapacity: { type: "integer", minimum: 1, maximum: 80 },
                    insuranceExpiry: { type: "string", format: "date" },
                    frontImage: fileField,
                    rearImage: fileField,
                    leftImage: fileField,
                    rightImage: fileField,
                    interiorImage: fileField,
                }),
                responses: {
                    200: { description: "Vehicle updated." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
                },
            },
            delete: {
                tags: ["Vehicles"],
                summary: "Delete a vehicle (driver)",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Vehicle deleted." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },

        // -------- VEHICLE INSPECTIONS --------
        "/inspections/{vehicleId}": {
            post: {
                tags: ["Vehicle Inspections"],
                summary: "Submit a vehicle inspection (driver, multipart)",
                description:
                    "All six photos are required. A vehicle can have only one inspection. Photos go to Cloudinary.",
                security: bearer,
                parameters: [pathId("vehicleId")],
                requestBody: formBody(
                    {
                        frontPhoto: fileField,
                        rearPhoto: fileField,
                        dashboardPhoto: fileField,
                        odometerPhoto: fileField,
                        tyrePhoto: fileField,
                        safetyEquipmentPhoto: fileField,
                    },
                    [
                        "frontPhoto",
                        "rearPhoto",
                        "dashboardPhoto",
                        "odometerPhoto",
                        "tyrePhoto",
                        "safetyEquipmentPhoto",
                    ]
                ),
                responses: {
                    201: { description: "Inspection submitted (status PENDING)." },
                    400: { description: "Missing photo or inspection already exists." },
                    ...authErrors,
                    404: { description: "Driver profile or vehicle not found." },
                },
            },
            patch: {
                tags: ["Vehicle Inspections"],
                summary: "Re-upload inspection photos (driver, multipart)",
                description:
                    "Resets inspectionStatus to PENDING and clears the review note and reviewed date.",
                security: bearer,
                parameters: [pathId("vehicleId")],
                requestBody: formBody({
                    frontPhoto: fileField,
                    rearPhoto: fileField,
                    dashboardPhoto: fileField,
                    odometerPhoto: fileField,
                    tyrePhoto: fileField,
                    safetyEquipmentPhoto: fileField,
                }),
                responses: {
                    200: { description: "Inspection updated and reset to PENDING." },
                    ...authErrors,
                    404: { description: "Driver profile, vehicle or inspection not found." },
                },
            },
            get: {
                tags: ["Vehicle Inspections"],
                summary: "Get the inspection for a vehicle (driver)",
                security: bearer,
                parameters: [pathId("vehicleId")],
                responses: {
                    200: { description: "Inspection with photo URLs and status." },
                    ...authErrors,
                    404: { description: "Driver profile, vehicle or inspection not found." },
                },
            },
        },

        // -------- DRIVER DOCUMENTS --------
        "/driver-documents": {
            post: {
                tags: ["Driver Documents"],
                summary: "Upload driver documents (driver, multipart)",
                description:
                    "driverLicense, vehicleRegistration, insuranceCertificate and selfie are required. nationalId is optional. " +
                    "fullName is a fallback when OCR cannot read the licence, and driverLicenseExpiry (YYYY-MM-DD) drives expiry reminders.",
                security: bearer,
                requestBody: formBody({
                    nationalId: fileField,
                    driverLicense: fileField,
                    vehicleRegistration: fileField,
                    insuranceCertificate: fileField,
                    selfie: fileField,
                    fullName: { type: "string" },
                    driverLicenseExpiry: { type: "string", format: "date" },
                }),
                responses: {
                    201: { description: "Documents uploaded (status PENDING); extractedName returned." },
                    400: {
                        description:
                            "Missing required documents, invalid expiry date or documents already uploaded.",
                    },
                    ...authErrors,
                },
            },
            get: {
                tags: ["Driver Documents"],
                summary: "Get my driver documents",
                security: bearer,
                responses: {
                    200: { description: "Document URLs and verification status." },
                    ...authErrors,
                    ...notFound,
                },
            },
            patch: {
                tags: ["Driver Documents"],
                summary: "Re-upload driver documents (driver, multipart)",
                description:
                    "At least one file field is required. Resets verificationStatus to PENDING for a fresh admin review.",
                security: bearer,
                requestBody: formBody({
                    nationalId: fileField,
                    driverLicense: fileField,
                    vehicleRegistration: fileField,
                    insuranceCertificate: fileField,
                    selfie: fileField,
                    driverLicenseExpiry: { type: "string", format: "date" },
                }),
                responses: {
                    200: { description: "Documents updated and reset to PENDING." },
                    400: { description: "No file uploaded or invalid expiry date." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },

        // -------- PASSENGER DOCUMENTS --------
        "/passenger-documents": {
            post: {
                tags: ["Passenger Documents"],
                summary: "Upload passenger identity documents (passenger, multipart)",
                description:
                    "File fields: nationalIdFront, nationalIdBack, selfie. URL fields of the same names are accepted by the validator.",
                security: bearer,
                requestBody: formBody({
                    nationalIdFront: fileField,
                    nationalIdBack: fileField,
                    selfie: fileField,
                }),
                responses: {
                    200: { description: "Passenger documents uploaded." },
                    ...validationErrors,
                    ...authErrors,
                    400: { description: "Documents already uploaded." },
                    ...notFound,
                },
            },
            get: {
                tags: ["Passenger Documents"],
                summary: "Get my passenger documents",
                security: bearer,
                responses: {
                    200: { description: "Document URLs and verification status." },
                    ...authErrors,
                    ...notFound,
                },
            },
            patch: {
                tags: ["Passenger Documents"],
                summary: "Re-upload passenger documents (passenger, multipart)",
                security: bearer,
                requestBody: formBody({
                    nationalIdFront: fileField,
                    nationalIdBack: fileField,
                    selfie: fileField,
                }),
                responses: {
                    200: { description: "Passenger documents updated." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },

        // -------- DASHBOARD --------
        "/dashboard/driver": {
            get: {
                tags: ["Dashboard"],
                summary: "Driver dashboard",
                description:
                    "Profile, vehicle, wallet, trip stats, active/upcoming rides, document expiry reminders and unread notifications. " +
                    "Works before a vehicle exists (vehicle null, zeroed stats).",
                security: bearer,
                responses: {
                    200: { description: "Driver dashboard." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/dashboard/passenger": {
            get: {
                tags: ["Dashboard"],
                summary: "Passenger dashboard",
                description:
                    "Profile, wallet, trip stats, upcoming trip, pending booking with expiresAt, recommended rides, current trip and unread count.",
                security: bearer,
                responses: {
                    200: { description: "Passenger dashboard." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/dashboard/admin": {
            get: {
                tags: ["Dashboard"],
                summary: "Admin dashboard",
                description:
                    "Platform overview, rides, bookings, finance, verification counts, monthly revenue and recent activity.",
                security: bearer,
                responses: {
                    200: { description: "Admin dashboard." },
                    ...authErrors,
                },
            },
        },

        // -------- NOTIFICATIONS --------
        "/notifications": {
            get: {
                tags: ["Notifications"],
                summary: "List my notifications",
                security: bearer,
                responses: {
                    200: { description: "Notifications newest first." },
                    ...authErrors,
                },
            },
        },
        "/notifications/read-all": {
            patch: {
                tags: ["Notifications"],
                summary: "Mark all my notifications as read",
                security: bearer,
                responses: {
                    200: { description: "All notifications marked as read." },
                    ...authErrors,
                },
            },
        },
        "/notifications/{id}/read": {
            patch: {
                tags: ["Notifications"],
                summary: "Mark one notification as read",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Notification marked as read." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/notifications/{id}": {
            delete: {
                tags: ["Notifications"],
                summary: "Delete a notification",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Notification deleted." },
                    ...authErrors,
                    ...notFound,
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

        // -------- WALLETS --------
        "/wallets": {
            get: {
                tags: ["Wallets"],
                summary: "Get my wallet",
                description:
                    "Creates a zero-balance wallet on first access. Allowed roles: PASSENGER, DRIVER, CORPORATE_ADMIN.",
                security: bearer,
                responses: {
                    200: { description: "Wallet balance and currency." },
                    ...authErrors,
                },
            },
        },
        "/wallets/transactions": {
            get: {
                tags: ["Wallets"],
                summary: "List my wallet transactions",
                description:
                    "Types: TOP_UP, BOOKING_PAYMENT, TRIP_EARNING, WITHDRAWAL, REFUND, COMMISSION.",
                security: bearer,
                responses: {
                    200: { description: "Wallet movements newest first." },
                    ...authErrors,
                },
            },
        },
        "/wallets/withdraw": {
            post: {
                tags: ["Wallets"],
                summary: "Withdraw from my wallet",
                description:
                    "Minimum NGN 100. Uses the given bank account or the default/first one. Debits immediately and records a WITHDRAWAL transaction.",
                security: bearer,
                requestBody: jsonBody({
                    type: "object",
                    required: ["amount"],
                    properties: {
                        amount: { type: "number", minimum: 0, exclusiveMinimum: true },
                        bankAccountId: {
                            type: "string",
                            format: "uuid",
                            description: "Optional; defaults to the default account.",
                        },
                    },
                }),
                responses: {
                    200: { description: "Withdrawal successful; bank details and new balance returned." },
                    ...validationErrors,
                    400: {
                        description:
                            "Below minimum, insufficient balance or no bank account on file.",
                    },
                    ...authErrors,
                },
            },
        },

        // -------- BANK ACCOUNTS --------
        "/bank-accounts": {
            get: {
                tags: ["Bank Accounts"],
                summary: "List my bank accounts",
                security: bearer,
                responses: {
                    200: { description: "Bank accounts newest first." },
                    ...authErrors,
                },
            },
            post: {
                tags: ["Bank Accounts"],
                summary: "Add a bank account",
                description: "The first account saved becomes the default payout account.",
                security: bearer,
                requestBody: jsonBody({
                    type: "object",
                    required: ["bankName", "accountNumber", "accountName"],
                    properties: {
                        bankName: { type: "string" },
                        accountNumber: {
                            type: "string",
                            pattern: "^\\d{10}$",
                            example: "0123456789",
                        },
                        accountName: { type: "string" },
                    },
                }),
                responses: {
                    201: { description: "Bank account added." },
                    ...validationErrors,
                    ...authErrors,
                },
            },
        },
        "/bank-accounts/{id}": {
            delete: {
                tags: ["Bank Accounts"],
                summary: "Remove a bank account",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Bank account removed." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },

        // -------- EARNINGS --------
        "/driver/earnings": {
            get: {
                tags: ["Earnings"],
                summary: "Driver earnings totals (wallet, today/week/month/all-time)",
                description: "Computed from completed bookings on rides of the driver's vehicles.",
                security: bearer,
                responses: {
                    200: {
                        description:
                            "Wallet and available balance, period totals, total trips and average per trip.",
                    },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/driver/earnings/summary": {
            get: {
                tags: ["Earnings"],
                summary: "Earnings summary with 7-day chart and breakdown",
                security: bearer,
                responses: {
                    200: { description: "Totals, trip counts, rideFares breakdown and daily chart." },
                    ...authErrors,
                    ...notFound,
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
                    200: { description: "total, limit, offset and RIDE_FARE items." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },

        // -------- ADMIN --------
        "/admin/dashboard": {
            get: {
                tags: ["Admin"],
                summary: "Admin analytics dashboard",
                description:
                    "Overview, ride/booking counts, finance, verification queue counts, monthly revenue and recent activity.",
                security: bearer,
                responses: {
                    200: { description: "Admin analytics." },
                    ...authErrors,
                },
            },
        },
        "/admin/drivers": {
            get: {
                tags: ["Admin"],
                summary: "List driver profiles for review",
                description: "Includes user, vehicles/inspections and driver documents.",
                security: bearer,
                responses: {
                    200: { description: "Driver profiles." },
                    ...authErrors,
                },
            },
        },
        "/admin/drivers/{driverId}": {
            get: {
                tags: ["Admin"],
                summary: "Driver detail for review",
                parameters: [pathId("driverId")],
                security: bearer,
                responses: {
                    200: { description: "User, driver profile, documents and vehicles." },
                    ...authErrors,
                    ...notFound,
                },
            },
            patch: {
                tags: ["Admin"],
                summary: "Approve or reject a driver",
                description:
                    "Syncs DriverProfile, DriverDocument and User.isVerified and notifies the driver.",
                parameters: [pathId("driverId")],
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/AdminReviewRequest",
                }),
                responses: {
                    200: { description: "Driver reviewed." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/admin/passengers": {
            get: {
                tags: ["Admin"],
                summary: "List passenger profiles for review",
                security: bearer,
                responses: {
                    200: { description: "Passenger profiles with user, documents and emergency contact." },
                    ...authErrors,
                },
            },
        },
        "/admin/passengers/{passengerId}": {
            get: {
                tags: ["Admin"],
                summary: "Passenger detail for review",
                parameters: [pathId("passengerId")],
                security: bearer,
                responses: {
                    200: { description: "User, passenger profile, documents and emergency contact." },
                    ...authErrors,
                    ...notFound,
                },
            },
            patch: {
                tags: ["Admin"],
                summary: "Approve or reject a passenger's documents",
                parameters: [pathId("passengerId")],
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/AdminReviewRequest",
                }),
                responses: {
                    200: { description: "Passenger documents reviewed." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/admin/vehicles": {
            get: {
                tags: ["Admin"],
                summary: "List vehicles for review",
                security: bearer,
                parameters: [
                    q("status", "Verification status", {
                        type: "string",
                        enum: ["PENDING", "APPROVED", "REJECTED"],
                    }),
                    ...pageParams,
                ],
                responses: {
                    200: { description: "Paginated vehicles with driver and inspection." },
                    ...authErrors,
                },
            },
        },
        "/admin/vehicles/{id}": {
            get: {
                tags: ["Admin"],
                summary: "Vehicle detail for review",
                parameters: [pathId()],
                security: bearer,
                responses: {
                    200: { description: "Vehicle with driver and inspection." },
                    ...authErrors,
                    ...notFound,
                },
            },
            patch: {
                tags: ["Admin"],
                summary: "Approve or reject a vehicle",
                parameters: [pathId()],
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/AdminReviewRequest",
                }),
                responses: {
                    200: { description: "Vehicle reviewed." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/admin/inspections": {
            get: {
                tags: ["Admin"],
                summary: "List vehicle inspections for review",
                security: bearer,
                responses: {
                    200: { description: "Inspections with vehicle and driver." },
                    ...authErrors,
                },
            },
        },
        "/admin/inspections/{id}": {
            get: {
                tags: ["Admin"],
                summary: "Inspection detail for review",
                parameters: [pathId()],
                security: bearer,
                responses: {
                    200: { description: "Inspection with photos, vehicle and driver." },
                    ...authErrors,
                    ...notFound,
                },
            },
            patch: {
                tags: ["Admin"],
                summary: "Pass or fail an inspection",
                parameters: [pathId()],
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/InspectionReviewRequest",
                }),
                responses: {
                    200: { description: "Inspection reviewed." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/admin/users": {
            get: {
                tags: ["Admin"],
                summary: "List platform users",
                security: bearer,
                parameters: [
                    q("role", "Filter by role", {
                        type: "string",
                        enum: ["PASSENGER", "DRIVER", "CORPORATE_ADMIN", "PLATFORM_ADMIN"],
                    }),
                    q("status", "Filter by account status", {
                        type: "string",
                        enum: ["ACTIVE", "SUSPENDED", "DEACTIVATED"],
                    }),
                    q("search", "Search first name, last name, email or phone"),
                    ...pageParams,
                ],
                responses: {
                    200: { description: "Users with pagination metadata." },
                    ...authErrors,
                },
            },
        },
        "/admin/users/{id}/role": {
            patch: {
                tags: ["Admin"],
                summary: "Change a user's role",
                parameters: [pathId()],
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/UserRoleRequest",
                }),
                responses: {
                    200: { description: "Role updated." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/admin/corporates": {
            get: {
                tags: ["Admin"],
                summary: "List corporate profiles",
                security: bearer,
                responses: {
                    200: { description: "Corporates with user and documents." },
                    ...authErrors,
                },
            },
        },
        "/admin/corporates/{corporateId}": {
            get: {
                tags: ["Admin"],
                summary: "Corporate detail",
                parameters: [pathId("corporateId")],
                security: bearer,
                responses: {
                    200: { description: "User, corporate profile and documents." },
                    ...authErrors,
                    ...notFound,
                },
            },
            patch: {
                tags: ["Admin"],
                summary: "Approve or reject a corporate",
                parameters: [pathId("corporateId")],
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/AdminReviewRequest",
                }),
                responses: {
                    200: { description: "Corporate profile and document reviewed." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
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
                    q("status", "Booking status", {
                        type: "string",
                        enum: ["PENDING", "ACCEPTED", "REJECTED", "CANCELLED", "COMPLETED"],
                    }),
                    q("rideId", "Filter by ride", { type: "string", format: "uuid" }),
                    q("passengerId", "Filter by passenger", { type: "string", format: "uuid" }),
                    q("search", "Booking reference"),
                    ...pageParams,
                ],
                responses: { 200: { description: "Paginated bookings with ride and user." }, ...authErrors },
            },
        },
        "/admin/bookings/{id}": {
            get: {
                tags: ["Admin Console"],
                summary: "Booking detail with ride, passenger and payment",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Booking detail." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/admin/payments": {
            get: {
                tags: ["Admin Console"],
                summary: "Payments with totals",
                description: "Returns the paginated payments plus a summary (total amount, count, per-status totals).",
                security: bearer,
                parameters: [
                    q("status", "Payment status", {
                        type: "string",
                        enum: ["PENDING", "SUCCESS", "FAILED", "REFUNDED"],
                    }),
                    q("method", "Payment method", {
                        type: "string",
                        enum: ["CARD", "BANK_TRANSFER", "WALLET"],
                    }),
                    q("type", "Payment type", {
                        type: "string",
                        enum: ["BOOKING", "WALLET_TOPUP", "REFUND"],
                    }),
                    q("userId", "Filter by user", { type: "string", format: "uuid" }),
                    ...pageParams,
                ],
                responses: { 200: { description: "Payments + summary." }, ...authErrors },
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
                responses: {
                    200: { description: "Paginated reports with reporter and reported user." },
                    ...authErrors,
                },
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
                    200: { description: "Report updated." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/admin/verifications": {
            get: {
                tags: ["Admin Console"],
                summary: "Unified verification queue (driver/passenger documents, inspections)",
                description:
                    "Inspection statuses are mapped: APPROVED to PASSED and REJECTED to FAILED when filtering.",
                security: bearer,
                parameters: [
                    q("type", "Queue type", {
                        type: "string",
                        enum: ["DRIVER_DOCUMENT", "PASSENGER_DOCUMENT", "VEHICLE_INSPECTION"],
                    }),
                    q("status", "Status filter (PENDING | APPROVED | REJECTED)"),
                    ...pageParams,
                ],
                responses: {
                    200: { description: "Paginated queue items with user and document URLs." },
                    ...authErrors,
                },
            },
        },

        // -------- CORPORATE PORTAL --------
        "/corporate/profile": {
            post: {
                tags: ["Corporate Portal"],
                summary: "Create the corporate profile",
                description: "Requires CORPORATE_ADMIN. A profile row may already exist from registration.",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/CorporateProfileRequest",
                }),
                responses: {
                    201: { description: "Corporate profile created." },
                    ...validationErrors,
                    ...authErrors,
                    ...conflict,
                },
            },
            get: {
                tags: ["Corporate Portal"],
                summary: "Get my corporate profile",
                security: bearer,
                responses: {
                    200: { description: "Corporate profile with user summary." },
                    ...authErrors,
                    ...notFound,
                },
            },
            patch: {
                tags: ["Corporate Portal"],
                summary: "Update my corporate profile",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/CorporateProfileUpdateRequest",
                }),
                responses: {
                    200: { description: "Corporate profile updated." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/corporate/documents": {
            post: {
                tags: ["Corporate Portal"],
                summary: "Upload corporate documents (multipart)",
                security: bearer,
                requestBody: formBody({
                    cacCertificate: fileField,
                    taxCertificate: fileField,
                    businessLicense: fileField,
                }),
                responses: {
                    201: { description: "Corporate documents uploaded (status PENDING)." },
                    ...authErrors,
                    ...conflict,
                    ...notFound,
                },
            },
            get: {
                tags: ["Corporate Portal"],
                summary: "Get my corporate documents",
                security: bearer,
                responses: {
                    200: { description: "Document URLs and verification status." },
                    ...authErrors,
                    ...notFound,
                },
            },
            patch: {
                tags: ["Corporate Portal"],
                summary: "Re-upload corporate documents (multipart)",
                description: "Provided files replace the previous ones and reset verification to PENDING.",
                security: bearer,
                requestBody: formBody({
                    cacCertificate: fileField,
                    taxCertificate: fileField,
                    businessLicense: fileField,
                }),
                responses: {
                    200: { description: "Corporate documents updated and reset to PENDING." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/corporate/dashboard": {
            get: {
                tags: ["Corporate Portal"],
                summary: "Corporate dashboard",
                description: "Company summary, employee stats and recent employees.",
                security: bearer,
                responses: {
                    200: { description: "Corporate dashboard." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/corporate/employees": {
            post: {
                tags: ["Corporate Portal"],
                summary: "Add an employee",
                description: "Attaches an existing user (usually a passenger) to the company.",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/EmployeeCreateRequest",
                }),
                responses: {
                    201: { description: "Employee added." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
                    ...conflict,
                },
            },
            get: {
                tags: ["Corporate Portal"],
                summary: "List employees",
                security: bearer,
                responses: {
                    200: { description: "Employees with user summaries." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/corporate/employees/{id}": {
            get: {
                tags: ["Corporate Portal"],
                summary: "Employee detail with trip/spend stats",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Employee, user summary and stats." },
                    ...authErrors,
                    ...notFound,
                },
            },
            patch: {
                tags: ["Corporate Portal"],
                summary: "Update an employee",
                security: bearer,
                parameters: [pathId()],
                requestBody: jsonBody({
                    $ref: "#/components/schemas/EmployeeUpdateRequest",
                }),
                responses: {
                    200: { description: "Employee updated." },
                    ...validationErrors,
                    ...authErrors,
                    ...notFound,
                },
            },
            delete: {
                tags: ["Corporate Portal"],
                summary: "Remove an employee",
                description: "Soft-removes by setting status to INACTIVE.",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Employee removed." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/corporate/invitations": {
            post: {
                tags: ["Corporate Portal"],
                summary: "Invite an employee by email",
                description: "Invitations expire after 7 days and are emailed to the invitee.",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/InvitationCreate",
                }),
                responses: {
                    201: { description: "Invitation sent." },
                    ...validationErrors,
                    ...authErrors,
                    ...conflict,
                    ...notFound,
                },
            },
            get: {
                tags: ["Corporate Portal"],
                summary: "List invitations",
                security: bearer,
                parameters: [
                    q("status", "Invitation status", {
                        type: "string",
                        enum: ["PENDING", "ACCEPTED", "CANCELLED", "EXPIRED"],
                    }),
                ],
                responses: {
                    200: { description: "Invitations" },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/corporate/invitations/{id}": {
            delete: {
                tags: ["Corporate Portal"],
                summary: "Cancel a pending invitation",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Invitation cancelled." },
                    400: { description: "Invitation is not pending." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/corporate/invitations/accept": {
            post: {
                tags: ["Corporate Portal"],
                summary: "Accept an invitation (any logged-in user)",
                description:
                    "The logged-in user's email must match the invitation; creates the CorporateEmployee link.",
                security: bearer,
                requestBody: jsonBody({
                    $ref: "#/components/schemas/InvitationAccept",
                }),
                responses: {
                    200: { description: "Invitation accepted; employee link created." },
                    ...validationErrors,
                    400: { description: "Invitation no longer valid or expired." },
                    ...authErrors,
                    ...notFound,
                    ...conflict,
                },
            },
        },
        "/corporate/trips": {
            get: {
                tags: ["Corporate Portal"],
                summary: "Bookings made by company employees",
                security: bearer,
                parameters: [
                    q("status", "Booking status"),
                    q("employeeId", "Filter by employee", { type: "string", format: "uuid" }),
                    q("from", "Ride departure from (ISO date)", { type: "string", format: "date-time" }),
                    q("to", "Ride departure to (ISO date)", { type: "string", format: "date-time" }),
                    q("search", "Booking reference"),
                    ...pageParams,
                ],
                responses: {
                    200: { description: "Paginated trips with ride and employee." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/corporate/trips/{id}": {
            get: {
                tags: ["Corporate Portal"],
                summary: "Trip detail for one of my employees",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Booking with ride, employee and payment." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/corporate/reports/summary": {
            get: {
                tags: ["Corporate Portal"],
                summary: "Spend/trip report aggregates",
                description:
                    "Summary, monthly spend series, top routes and spend by department for the company's employees.",
                security: bearer,
                parameters: [
                    q("months", "Months in the spend series (1-24)", {
                        type: "integer",
                        minimum: 1,
                        maximum: 24,
                        default: 6,
                    }),
                ],
                responses: { 200: { description: "Report summary" }, ...authErrors, ...notFound },
            },
        },

        // -------- BOOKING APPROVALS --------
        "/corporate/approvals": {
            get: {
                tags: ["Booking Approvals"],
                summary: "Corporate approval queue (undecided bookings are PENDING)",
                security: bearer,
                parameters: [
                    q("status", "Approval status", {
                        type: "string",
                        enum: ["PENDING", "APPROVED", "DECLINED"],
                    }),
                    q("employeeId", "Filter by employee", { type: "string", format: "uuid" }),
                    ...pageParams,
                ],
                responses: {
                    200: { description: "Paginated approvals with booking, route and employee." },
                    ...authErrors,
                    ...notFound,
                },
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

        // -------- MAPS --------
        "/maps/autocomplete": {
            get: {
                tags: ["Maps"],
                summary: "Place autocomplete (public)",
                description:
                    "Proxies the configured maps provider (Google Places or Mapbox Geocoding) using the server's API key. Returns a normalized list.",
                parameters: [
                    {
                        name: "input",
                        in: "query",
                        required: true,
                        description: "Search text",
                        schema: { type: "string" },
                    },
                ],
                responses: {
                    200: { description: "{ provider, suggestions: [{ placeId, name, address, latitude, longitude }] }" },
                    400: { description: "Search text is required." },
                    500: { description: "Maps provider error." },
                },
            },
        },
        "/maps/place-details": {
            get: {
                tags: ["Maps"],
                summary: "Resolve a place_id (public)",
                description:
                    "Places API (New): returns name, formatted address and coordinates for an autocomplete suggestion.",
                parameters: [
                    {
                        name: "placeId",
                        in: "query",
                        required: true,
                        schema: { type: "string" },
                    },
                ],
                responses: {
                    200: { description: "{ placeId, name, address, latitude, longitude }" },
                    400: { description: "placeId is required." },
                    502: { description: "Places provider error." },
                },
            },
        },
        "/maps/geocode": {
            get: {
                tags: ["Maps"],
                summary: "Address to coordinates (public)",
                description:
                    "Uses Places Text Search (no Geocoding API billing needed).",
                parameters: [
                    {
                        name: "address",
                        in: "query",
                        required: true,
                        schema: { type: "string" },
                    },
                ],
                responses: {
                    200: { description: "{ address, latitude, longitude, placeId }" },
                    400: { description: "Address is required." },
                    404: { description: "No location found." },
                    502: { description: "Places provider error." },
                },
            },
        },
        "/maps/route": {
            get: {
                tags: ["Maps"],
                summary: "Route distance, duration and polyline (public)",
                description:
                    "Uses the Google Directions API. Requires billing enabled on the Google Cloud project and the Directions API enabled for the key; otherwise Google's message is returned with 502.",
                parameters: [
                    { name: "originLat", in: "query", required: true, schema: { type: "number" } },
                    { name: "originLng", in: "query", required: true, schema: { type: "number" } },
                    { name: "destLat", in: "query", required: true, schema: { type: "number" } },
                    { name: "destLng", in: "query", required: true, schema: { type: "number" } },
                ],
                responses: {
                    200: { description: "{ distanceMeters, distanceText, durationSeconds, durationText, startAddress, endAddress, polyline }" },
                    400: { description: "Validation failed." },
                    502: { description: "Directions API not enabled / billing missing." },
                },
            },
        },

        // -------- RATINGS --------
        "/ratings/driver/{id}": {
            get: {
                tags: ["Ratings"],
                summary: "Public ratings for a driver",
                description: "id is the driver profile ID. Returns averageRating, totalRatings and ratings.",
                parameters: [
                    pathParam("id", "Driver profile ID.", { type: "string", format: "uuid" }),
                ],
                responses: {
                    200: { description: "Driver ratings." },
                    ...notFound,
                },
            },
            post: {
                tags: ["Ratings"],
                summary: "Rate a driver (passenger)",
                description:
                    "id is the booking ID. The booking must be COMPLETED and belong to the passenger; one rating per booking.",
                security: bearer,
                parameters: [
                    pathParam("id", "Booking ID.", { type: "string", format: "uuid" }),
                ],
                requestBody: jsonBody({
                    $ref: "#/components/schemas/RatingRequest",
                }),
                responses: {
                    201: { description: "Driver rated." },
                    ...validationErrors,
                    400: { description: "Already rated." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/ratings/passenger/{id}": {
            get: {
                tags: ["Ratings"],
                summary: "Public ratings for a passenger",
                description: "id is the passenger user ID.",
                parameters: [
                    pathParam("id", "Passenger user ID.", { type: "string", format: "uuid" }),
                ],
                responses: {
                    200: { description: "Passenger ratings." },
                    ...notFound,
                },
            },
            post: {
                tags: ["Ratings"],
                summary: "Rate a passenger (driver)",
                description:
                    "id is the booking ID. The booking must be COMPLETED on one of the driver's rides; one rating per booking.",
                security: bearer,
                parameters: [
                    pathParam("id", "Booking ID.", { type: "string", format: "uuid" }),
                ],
                requestBody: jsonBody({
                    $ref: "#/components/schemas/RatingRequest",
                }),
                responses: {
                    201: { description: "Passenger rated." },
                    ...validationErrors,
                    400: { description: "Already rated." },
                    ...authErrors,
                    ...notFound,
                },
            },
        },
        "/ratings/me": {
            get: {
                tags: ["Ratings"],
                summary: "Ratings I received",
                description: "Requires PASSENGER or DRIVER role. Returns averageRating, totalRatings and ratings.",
                security: bearer,
                responses: {
                    200: { description: "My ratings." },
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
                    400: { description: "You cannot report yourself." },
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
                    400: { description: "Maximum of 20 saved locations reached." },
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
                    400: { description: "Cannot start a conversation with yourself." },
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
                description: "Only the two participants can access a thread.",
                security: bearer,
                parameters: [pathId(), ...offsetParams],
                responses: {
                    200: { description: "total, limit, offset and items." },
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
                    200: { description: "Conversation marked as read; updated count returned." },
                    ...authErrors,
                    404: { description: "Conversation not found" },
                },
            },
        },

        // -------- TEST --------
        "/test/upload": {
            post: {
                tags: ["Test"],
                summary: "Upload a test image (diagnostic)",
                description: "Uploads the image to Cloudinary under EcoRide/Test and returns its URL.",
                requestBody: formBody(
                    {
                        image: fileField,
                    },
                    ["image"]
                ),
                responses: {
                    200: { description: "Image uploaded; imageUrl returned." },
                    500: { description: "Upload failed." },
                },
            },
        },
        "/test/email": {
            post: {
                tags: ["Test"],
                summary: "Send a test OTP or reset email (diagnostic)",
                requestBody: jsonBody({
                    $ref: "#/components/schemas/TestEmailRequest",
                }),
                responses: {
                    200: { description: "Test email sent." },
                    400: { description: "Email is required." },
                    500: { description: "Email provider error." },
                },
            },
        },

        // -------- ADMIN SETTINGS & SYSTEM --------
        "/admin/settings": {
            get: {
                tags: ["Admin Settings"],
                summary: "All platform settings grouped by section",
                security: bearer,
                responses: {
                    200: { description: "Settings grouped by section" },
                    ...authErrors,
                },
            },
        },
        "/admin/settings/{section}": {
            get: {
                tags: ["Admin Settings"],
                summary: "One settings section",
                security: bearer,
                parameters: [
                    {
                        name: "section",
                        in: "path",
                        required: true,
                        schema: {
                            type: "string",
                            enum: [
                                "GENERAL",
                                "SECURITY",
                                "NOTIFICATION",
                                "PAYMENT",
                                "RIDERS_DRIVERS",
                                "APP",
                                "INTEGRATION",
                                "SYSTEM",
                            ],
                        },
                    },
                ],
                responses: {
                    200: { description: "Section settings" },
                    400: { description: "Unknown section" },
                    ...authErrors,
                },
            },
            patch: {
                tags: ["Admin Settings"],
                summary: "Upsert settings in a section",
                description:
                    "Each key is a primitive value (string, number or boolean); at most 50 keys per request.",
                security: bearer,
                parameters: [
                    {
                        name: "section",
                        in: "path",
                        required: true,
                        schema: { type: "string" },
                    },
                ],
                requestBody: jsonBody({
                    type: "object",
                    required: ["values"],
                    properties: {
                        values: {
                            type: "object",
                            additionalProperties: {
                                oneOf: [
                                    { type: "string" },
                                    { type: "number" },
                                    { type: "boolean" },
                                ],
                            },
                            example: {
                                companyName: "TheRide",
                                supportEmail: "support@theride.com",
                                maintenanceMode: false,
                            },
                        },
                    },
                }),
                responses: {
                    200: { description: "Updated section settings" },
                    400: { description: "Validation failed" },
                    ...authErrors,
                },
            },
        },
        "/admin/system/status": {
            get: {
                tags: ["Admin Settings"],
                summary: "System status (uptime, database, environment)",
                security: bearer,
                responses: {
                    200: { description: "System status" },
                    ...authErrors,
                },
            },
        },

        // -------- LEGAL DOCUMENTS --------
        "/legal-documents": {
            get: {
                tags: ["Legal Documents"],
                summary: "Current active legal document per type (public)",
                responses: {
                    200: { description: "Active documents with content" },
                },
            },
        },
        "/legal-documents/me/acceptances": {
            get: {
                tags: ["Legal Documents"],
                summary: "My accepted documents",
                security: bearer,
                responses: {
                    200: { description: "Acceptances with document summary" },
                    ...authErrors,
                },
            },
        },
        "/legal-documents/{id}/accept": {
            post: {
                tags: ["Legal Documents"],
                summary: "Accept the active version of a document",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Document accepted (idempotent)" },
                    ...authErrors,
                    400: { description: "Document is not active" },
                    404: { description: "Document not found" },
                },
            },
        },
        "/admin/legal-documents": {
            post: {
                tags: ["Legal Documents"],
                summary: "Create a legal document version",
                description:
                    "Creating an active document deactivates previous active versions of the same type.",
                security: bearer,
                requestBody: jsonBody({
                    type: "object",
                    required: ["type", "version", "title", "content"],
                    properties: {
                        type: {
                            type: "string",
                            example: "TERMS",
                            description: "Uppercase letters/underscores",
                        },
                        version: { type: "string", example: "1.1" },
                        title: { type: "string", example: "Terms of Service" },
                        content: { type: "string", description: "HTML body" },
                        effectiveAt: { type: "string", format: "date-time" },
                        isActive: { type: "boolean", default: true },
                    },
                }),
                responses: {
                    201: { description: "Document created" },
                    400: { description: "Validation failed" },
                    ...authErrors,
                },
            },
            get: {
                tags: ["Legal Documents"],
                summary: "List legal documents (admin, without content)",
                security: bearer,
                parameters: [
                    q("type", "Filter by type"),
                    q("active", "true | false"),
                ],
                responses: {
                    200: { description: "Documents" },
                    ...authErrors,
                },
            },
        },
        "/admin/legal-documents/{id}": {
            get: {
                tags: ["Legal Documents"],
                summary: "Legal document detail with content (admin)",
                security: bearer,
                parameters: [pathId()],
                responses: {
                    200: { description: "Document" },
                    ...authErrors,
                    404: { description: "Document not found" },
                },
            },
            patch: {
                tags: ["Legal Documents"],
                summary: "Update or (de)activate a legal document",
                security: bearer,
                parameters: [pathId()],
                requestBody: jsonBody({
                    type: "object",
                    properties: {
                        version: { type: "string" },
                        title: { type: "string" },
                        content: { type: "string" },
                        effectiveAt: { type: "string", format: "date-time" },
                        isActive: { type: "boolean" },
                    },
                }),
                responses: {
                    200: { description: "Document updated" },
                    400: { description: "Validation failed" },
                    ...authErrors,
                    404: { description: "Document not found" },
                },
            },
        },

        // -------- SECURITY (2FA & BIOMETRICS) --------
        "/security": {
            get: {
                tags: ["Security"],
                summary: "My security settings",
                security: bearer,
                responses: {
                    200: { description: "{ twoFactorEnabled, biometricsEnabled }" },
                    ...authErrors,
                },
            },
        },
        "/security/2fa/setup": {
            post: {
                tags: ["Security"],
                summary: "Start 2FA setup (returns secret + otpauth URL)",
                security: bearer,
                responses: {
                    200: { description: "Setup started" },
                    ...authErrors,
                    400: { description: "2FA already enabled" },
                },
            },
        },
        "/security/2fa/enable": {
            post: {
                tags: ["Security"],
                summary: "Confirm 2FA with a code from the authenticator app",
                security: bearer,
                requestBody: jsonBody({
                    type: "object",
                    required: ["code"],
                    properties: {
                        code: { type: "string", pattern: "^\\d{6}$" },
                    },
                }),
                responses: {
                    200: { description: "2FA enabled" },
                    ...validationErrors,
                    ...authErrors,
                    400: { description: "Invalid code or setup not started" },
                },
            },
        },
        "/security/2fa/disable": {
            post: {
                tags: ["Security"],
                summary: "Disable 2FA (password required)",
                security: bearer,
                requestBody: jsonBody({
                    type: "object",
                    required: ["password"],
                    properties: { password: { type: "string" } },
                }),
                responses: {
                    200: { description: "2FA disabled" },
                    ...validationErrors,
                    ...authErrors,
                },
            },
        },
        "/security/2fa/verify-login": {
            post: {
                tags: ["Security"],
                summary: "Second login step when 2FA is enabled",
                description:
                    "POST /auth/login returns { requiresTwoFactor: true, challengeToken } instead of a token when 2FA is enabled for the account.",
                requestBody: jsonBody({
                    type: "object",
                    required: ["challengeToken", "code"],
                    properties: {
                        challengeToken: { type: "string" },
                        code: { type: "string", pattern: "^\\d{6}$" },
                    },
                }),
                responses: {
                    200: { description: "Login token + user payload" },
                    ...validationErrors,
                    401: { description: "Invalid or expired challenge/code" },
                },
            },
        },
        "/security/biometrics": {
            patch: {
                tags: ["Security"],
                summary: "Biometrics opt-in preference",
                security: bearer,
                requestBody: jsonBody({
                    type: "object",
                    required: ["enabled"],
                    properties: { enabled: { type: "boolean" } },
                }),
                responses: {
                    200: { description: "Preference updated" },
                    ...validationErrors,
                    ...authErrors,
                },
            },
        },

    },
};

export default swaggerSpec;
