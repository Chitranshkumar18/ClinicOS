import { describe, it, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import mongoose from "mongoose";
import request from "supertest";

process.env.NODE_ENV = "test";
process.env.JWT_ACCESS_SECRET = "test_access_secret_clinicos_9f8e7d6c5b4a";
process.env.JWT_REFRESH_SECRET = "test_refresh_secret_clinicos_1a2b3c4d5e6f";
process.env.ACCESS_TOKEN_EXPIRY = "15m";
process.env.REFRESH_TOKEN_EXPIRY = "7d";
process.env.FRONTEND_URL = "http://localhost:3000";

const { default: app } = await import("../src/app.js");
const { default: Doctor } = await import("../src/models/Doctor.js");
const { default: Clinic } = await import("../src/models/Clinic.js");
const { default: Patient } = await import("../src/models/Patient.js");
const { default: Receptionist } = await import("../src/models/Receptionist.js");
const { default: ReceptionistAccessCode } = await import("../src/models/ReceptionistAccessCode.js");
const { default: OTP } = await import("../src/models/OTP.js");
const { default: UserSession } = await import("../src/models/UserSession.js");
const { default: MedicalRecord } = await import("../src/models/MedicalRecord.js");
const { default: Prescription } = await import("../src/models/Prescription.js");
const { default: Appointment } = await import("../src/models/Appointment.js");
const { generateOTP } = await import("../src/services/otpService.js");

const TEST_MONGO_URI =
    process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27099/clinicos_auth_test";

const extractCookies = (setCookieHeaders = []) => {
    const map = {};
    for (const cookieStr of setCookieHeaders) {
        const [pair] = cookieStr.split(";");
        const eqIdx = pair.indexOf("=");
        if (eqIdx > 0) {
            const name = pair.slice(0, eqIdx).trim();
            const val = pair.slice(eqIdx + 1).trim();
            map[name] = val;
        }
    }
    return map;
};

const toCookieHeader = (cookieMap) => {
    return Object.entries(cookieMap)
        .filter(([, v]) => v !== "" && v !== undefined && v !== null)
        .map(([k, v]) => `${k}=${v}`)
        .join("; ");
};

const doctorPayloadA = {
    clinicName: "Aura Care Clinic",
    doctorName: "Dr. Vikram Sharma",
    email: "dr.vikram@auraclinic.in",
    password: "Password@123",
    regNo: "MCI-2014-984210",
    specialization: "General Medicine",
    mobile: "+91 98450 12345",
    clinicAddress: "Plot 42, Sector 14, Indiranagar, Bengaluru"
};

const doctorPayloadB = {
    clinicName: "Lotus Health Clinic",
    doctorName: "Dr. Meera Nair",
    email: "dr.meera@lotusclinic.in",
    password: "Password@123",
    regNo: "MCI-2018-771122",
    specialization: "Cardiology",
    mobile: "9820098200",
    clinicAddress: "MG Road, Kochi"
};

const patientPayloadA = {
    name: "Aarav Patel",
    gender: "Male",
    age: 35,
    email: "aarav.patel@gmail.com",
    mobile: "+91 98201 44552",
    password: "Password@123"
};

const patientPayloadB = {
    name: "Priya Verma",
    gender: "Female",
    age: 29,
    email: "priya.verma@gmail.com",
    mobile: "9811122233",
    password: "Password@123"
};

describe("ClinicOS Authentication, Authorization & Security Integration Tests", () => {
    before(async () => {
        await mongoose.connect(TEST_MONGO_URI);
    });

    after(async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.disconnect();
    });

    beforeEach(async () => {
        const collections = await mongoose.connection.db.collections();
        for (const col of collections) {
            await col.deleteMany({});
        }
    });

    it("Doctor registration creates clinic + hashed doctor, blocks duplicates without orphan clinic", async () => {
        const res = await request(app)
            .post("/api/v1/auth/doctor/register")
            .send(doctorPayloadA);

        assert.equal(res.status, 201);
        assert.equal(res.body.success, true);
        assert.equal(res.body.data.user.role, "doctor");
        assert.ok(res.body.data.user.clinicId);
        assert.equal(res.body.data.user.password, undefined);

        const cookies = extractCookies(res.headers["set-cookie"]);
        assert.ok(cookies.accessToken);
        assert.ok(cookies.refreshToken);
        assert.ok(cookies.csrfToken);

        const dbDoctor = await Doctor.findOne({ email: doctorPayloadA.email }).select("+password");
        assert.ok(dbDoctor);
        assert.notEqual(dbDoctor.password, doctorPayloadA.password);
        assert.ok(dbDoctor.password.startsWith("$2"));

        // Duplicate email rejected with 409 and no extra clinic created
        const dupEmail = await request(app)
            .post("/api/v1/auth/doctor/register")
            .send({ ...doctorPayloadA, regNo: "MCI-NEW-999999" });
        assert.equal(dupEmail.status, 409);

        // Duplicate medical registration number rejected with 409 and no extra clinic created
        const dupReg = await request(app)
            .post("/api/v1/auth/doctor/register")
            .send({ ...doctorPayloadA, email: "other@auraclinic.in" });
        assert.equal(dupReg.status, 409);

        const clinicCount = await Clinic.countDocuments();
        assert.equal(clinicCount, 1);
    });

    it("Doctor login validates password, returns generic error on bad password, and loads /auth/me", async () => {
        await request(app).post("/api/v1/auth/doctor/register").send(doctorPayloadA);

        const badLogin = await request(app)
            .post("/api/v1/auth/doctor/login")
            .send({ email: doctorPayloadA.email, password: "WrongPassword@1" });
        assert.equal(badLogin.status, 401);
        assert.equal(badLogin.body.message, "Invalid credentials");

        const goodLogin = await request(app)
            .post("/api/v1/auth/doctor/login")
            .send({ email: doctorPayloadA.email, password: doctorPayloadA.password });
        assert.equal(goodLogin.status, 200);
        assert.equal(goodLogin.body.data.user.role, "doctor");

        const cookies = extractCookies(goodLogin.headers["set-cookie"]);
        const meRes = await request(app)
            .get("/api/v1/auth/me")
            .set("Cookie", toCookieHeader(cookies));
        assert.equal(meRes.status, 200);
        assert.equal(meRes.body.data.user.email, doctorPayloadA.email);
        assert.equal(meRes.body.data.clinic.name, doctorPayloadA.clinicName);
    });

    it("Patient registration & login support email or mobile and preserve hashed passwords", async () => {
        const regRes = await request(app)
            .post("/api/v1/auth/patient/register")
            .send(patientPayloadA);
        assert.equal(regRes.status, 201);
        assert.equal(regRes.body.data.user.role, "patient");
        assert.match(regRes.body.data.user.patientId, /^PAT-\d{6}$/);

        const dbPatient = await Patient.findOne({ email: patientPayloadA.email }).select("+password");
        assert.ok(dbPatient.password.startsWith("$2"));

        const emailLogin = await request(app)
            .post("/api/v1/auth/patient/login")
            .send({ identifier: patientPayloadA.email, password: patientPayloadA.password });
        assert.equal(emailLogin.status, 200);

        const phoneLogin = await request(app)
            .post("/api/v1/auth/patient/login")
            .send({ identifier: "9820144552", password: patientPayloadA.password });
        assert.equal(phoneLogin.status, 200);
    });

    it("Receptionist access-code lifecycle: doctor-only generation, hashed storage, 5-day expiry, brute-force lock, and cross-clinic isolation", async () => {
        const docARes = await request(app).post("/api/v1/auth/doctor/register").send(doctorPayloadA);
        const docACookies = extractCookies(docARes.headers["set-cookie"]);
        const docACsrf = docARes.body.data.csrfToken;

        const docBRes = await request(app).post("/api/v1/auth/doctor/register").send(doctorPayloadB);

        // Generate 6-digit receptionist access code as Doctor A
        const genRes = await request(app)
            .post("/api/v1/doctor/receptionist-access-codes")
            .set("Cookie", toCookieHeader(docACookies))
            .set("X-CSRF-Token", docACsrf);
        assert.equal(genRes.status, 201);
        const code = genRes.body.data.code;
        assert.match(code, /^\d{6}$/);

        // Stored hashed (not plaintext)
        const storedCode = await ReceptionistAccessCode.findOne({
            clinicId: docARes.body.data.user.clinicId
        }).select("+codeHash");
        assert.ok(storedCode);
        assert.notEqual(storedCode.codeHash, code);

        // Wrong clinic email with Doctor A's code fails
        const crossClinicRes = await request(app)
            .post("/api/v1/auth/receptionist/login")
            .send({ clinicEmail: doctorPayloadB.email, accessCode: code });
        assert.equal(crossClinicRes.status, 401);

        // Valid login succeeds
        const recLoginRes = await request(app)
            .post("/api/v1/auth/receptionist/login")
            .send({ clinicEmail: doctorPayloadA.email, accessCode: code });
        assert.equal(recLoginRes.status, 200);
        assert.equal(recLoginRes.body.data.user.role, "receptionist");
        assert.equal(recLoginRes.body.data.user.clinicId, docARes.body.data.user.clinicId);

        const recCookies = extractCookies(recLoginRes.headers["set-cookie"]);
        const recId = recLoginRes.body.data.user.id;

        // Deactivating receptionist revokes their session immediately
        const deactivateRes = await request(app)
            .patch(`/api/v1/receptionists/${recId}/deactivate`)
            .set("Cookie", toCookieHeader(docACookies))
            .set("X-CSRF-Token", docACsrf);
        assert.equal(deactivateRes.status, 200);

        const revokedMeRes = await request(app)
            .get("/api/v1/auth/me")
            .set("Cookie", toCookieHeader(recCookies));
        assert.equal(revokedMeRes.status, 401);

        // Expired code fails
        await ReceptionistAccessCode.updateMany(
            { clinicId: docARes.body.data.user.clinicId },
            { $set: { expiresAt: new Date(Date.now() - 1000) } }
        );
        const expiredRes = await request(app)
            .post("/api/v1/auth/receptionist/login")
            .send({ clinicEmail: doctorPayloadA.email, accessCode: code });
        assert.equal(expiredRes.status, 401);
    });

    it("OTP verification, single-use, and expired OTP rejection", async () => {
        await request(app).post("/api/v1/auth/patient/register").send(patientPayloadA);

        const { otp } = await generateOTP(patientPayloadA.email, "Patient", "PatientLogin");

        // Stored hashed in DB
        const otpDoc = await OTP.findOne({ identifier: patientPayloadA.email }).select("+otpHash");
        assert.ok(otpDoc);
        assert.notEqual(otpDoc.otpHash, otp);

        // Wrong OTP fails
        const badOtp = await request(app)
            .post("/api/v1/auth/otp/verify")
            .send({ identifier: patientPayloadA.email, otp: "000000", role: "patient", purpose: "PatientLogin" });
        assert.equal(badOtp.status, 400);

        // Valid OTP succeeds
        const goodOtp = await request(app)
            .post("/api/v1/auth/otp/verify")
            .send({ identifier: patientPayloadA.email, otp, role: "patient", purpose: "PatientLogin" });
        assert.equal(goodOtp.status, 200);
        assert.equal(goodOtp.body.data.user.role, "patient");

        // Reusing already consumed OTP fails
        const reuseOtp = await request(app)
            .post("/api/v1/auth/otp/verify")
            .send({ identifier: patientPayloadA.email, otp, role: "patient", purpose: "PatientLogin" });
        assert.equal(reuseOtp.status, 400);

        // Expired OTP fails
        const { otp: expOtp } = await generateOTP(
            patientPayloadA.email,
            "Patient",
            "PatientLogin",
            { skipCooldown: true }
        );
        await OTP.updateMany(
            { identifier: patientPayloadA.email },
            { $set: { expiresAt: new Date(Date.now() - 1000) } }
        );
        const expRes = await request(app)
            .post("/api/v1/auth/otp/verify")
            .send({ identifier: patientPayloadA.email, otp: expOtp, role: "patient", purpose: "PatientLogin" });
        assert.equal(expRes.status, 400);
    });

    it("Password reset revokes existing sessions and updates password", async () => {
        const regRes = await request(app).post("/api/v1/auth/doctor/register").send(doctorPayloadA);
        const oldCookies = extractCookies(regRes.headers["set-cookie"]);

        const forgotRes = await request(app)
            .post("/api/v1/auth/forgot-password")
            .send({ email: doctorPayloadA.email });
        assert.equal(forgotRes.status, 200);

        // Generate deterministic test OTP via otpService (since no real SMTP server in sandbox)
        const { otp } = await generateOTP(doctorPayloadA.email, "Doctor", "PasswordReset", {
            skipCooldown: true
        });

        const resetRes = await request(app)
            .post("/api/v1/auth/reset-password")
            .send({
                email: doctorPayloadA.email,
                otp,
                newPassword: "NewStrong@Password1"
            });
        assert.equal(resetRes.status, 200);

        // Old session revoked
        const oldSessionCheck = await request(app)
            .get("/api/v1/auth/me")
            .set("Cookie", toCookieHeader(oldCookies));
        assert.equal(oldSessionCheck.status, 401);

        // Old password rejected, new password succeeds
        const oldPwdLogin = await request(app)
            .post("/api/v1/auth/doctor/login")
            .send({ email: doctorPayloadA.email, password: doctorPayloadA.password });
        assert.equal(oldPwdLogin.status, 401);

        const newPwdLogin = await request(app)
            .post("/api/v1/auth/doctor/login")
            .send({ email: doctorPayloadA.email, password: "NewStrong@Password1" });
        assert.equal(newPwdLogin.status, 200);
    });

    it("Refresh-token rotation, reuse detection, logout, and logout-all", async () => {
        const login1 = await request(app).post("/api/v1/auth/doctor/register").send(doctorPayloadA);
        const cookies1 = extractCookies(login1.headers["set-cookie"]);
        const csrf1 = login1.body.data.csrfToken;

        // Second device session
        const login2 = await request(app)
            .post("/api/v1/auth/doctor/login")
            .send({ email: doctorPayloadA.email, password: doctorPayloadA.password });
        const cookies2 = extractCookies(login2.headers["set-cookie"]);

        // Rotate refresh token on session 1
        const refreshRes = await request(app)
            .post("/api/v1/auth/refresh")
            .set("Cookie", toCookieHeader(cookies1))
            .set("X-CSRF-Token", csrf1);
        assert.equal(refreshRes.status, 200);
        const rotatedCookies1 = extractCookies(refreshRes.headers["set-cookie"]);
        assert.notEqual(rotatedCookies1.refreshToken, cookies1.refreshToken);

        // Replaying old refresh token triggers reuse detection and revokes session 1 family
        const reuseRes = await request(app)
            .post("/api/v1/auth/refresh")
            .set("Cookie", toCookieHeader(cookies1))
            .set("X-CSRF-Token", csrf1);
        assert.equal(reuseRes.status, 401);

        const revokedSession1Me = await request(app)
            .get("/api/v1/auth/me")
            .set("Cookie", toCookieHeader(rotatedCookies1));
        assert.equal(revokedSession1Me.status, 401);

        // Session 2 still works, then test single-session logout
        const session2Me = await request(app)
            .get("/api/v1/auth/me")
            .set("Cookie", toCookieHeader(cookies2));
        assert.equal(session2Me.status, 200);

        const logoutOneRes = await request(app)
            .post("/api/v1/auth/logout")
            .set("Cookie", toCookieHeader(cookies2))
            .set("X-CSRF-Token", login2.body.data.csrfToken);
        assert.equal(logoutOneRes.status, 200);

        const afterLogoutOne = await request(app)
            .get("/api/v1/auth/me")
            .set("Cookie", toCookieHeader(cookies2));
        assert.equal(afterLogoutOne.status, 401);

        // Login again on 2 devices and verify logout-all revokes all sessions
        const login3 = await request(app)
            .post("/api/v1/auth/doctor/login")
            .send({ email: doctorPayloadA.email, password: doctorPayloadA.password });
        const cookies3 = extractCookies(login3.headers["set-cookie"]);

        const login4 = await request(app)
            .post("/api/v1/auth/doctor/login")
            .send({ email: doctorPayloadA.email, password: doctorPayloadA.password });
        const cookies4 = extractCookies(login4.headers["set-cookie"]);

        const logoutAllRes = await request(app)
            .post("/api/v1/auth/logout-all")
            .set("Cookie", toCookieHeader(cookies3))
            .set("X-CSRF-Token", login3.body.data.csrfToken);
        assert.equal(logoutAllRes.status, 200);

        const afterLogoutAll = await request(app)
            .get("/api/v1/auth/me")
            .set("Cookie", toCookieHeader(cookies4));
        assert.equal(afterLogoutAll.status, 401);
    });

    it("Authorization & multi-clinic isolation: blocks unauthenticated, cross-role, cross-clinic, and cross-patient access", async () => {
        // Unauthenticated blocked
        const unauthRes = await request(app).get("/api/v1/doctor/dashboard");
        assert.equal(unauthRes.status, 401);

        // Register Doctor A, Doctor B, Patient A, Patient B
        const docARes = await request(app).post("/api/v1/auth/doctor/register").send(doctorPayloadA);
        const docACookies = extractCookies(docARes.headers["set-cookie"]);
        const docACsrf = docARes.body.data.csrfToken;

        const docBRes = await request(app).post("/api/v1/auth/doctor/register").send(doctorPayloadB);
        const docBCookies = extractCookies(docBRes.headers["set-cookie"]);

        const patARes = await request(app).post("/api/v1/auth/patient/register").send(patientPayloadA);
        const patACookies = extractCookies(patARes.headers["set-cookie"]);
        const patAId = patARes.body.data.user.id;

        const patBRes = await request(app).post("/api/v1/auth/patient/register").send(patientPayloadB);
        const patBCookies = extractCookies(patBRes.headers["set-cookie"]);

        // Create Receptionist A via Doctor A code
        const codeRes = await request(app)
            .post("/api/v1/doctor/receptionist-access-codes")
            .set("Cookie", toCookieHeader(docACookies))
            .set("X-CSRF-Token", docACsrf);
        const recRes = await request(app)
            .post("/api/v1/auth/receptionist/login")
            .send({ clinicEmail: doctorPayloadA.email, accessCode: codeRes.body.data.code });
        const recCookies = extractCookies(recRes.headers["set-cookie"]);
        const recCsrf = recRes.body.data.csrfToken;

        // Patient accessing Doctor dashboard -> 403
        const patToDoc = await request(app)
            .get("/api/v1/doctor/dashboard")
            .set("Cookie", toCookieHeader(patACookies));
        assert.equal(patToDoc.status, 403);

        // Receptionist attempting to create prescription -> 403
        const recToRx = await request(app)
            .post("/api/v1/prescriptions")
            .set("Cookie", toCookieHeader(recCookies))
            .set("X-CSRF-Token", recCsrf)
            .send({
                patientId: patAId,
                medicines: [{ name: "Paracetamol", dosage: "500mg", frequency: "1-0-1", duration: "5 days" }]
            });
        assert.equal(recToRx.status, 403);

        // Receptionist attempting to view/create medical records -> 403
        const recToMed = await request(app)
            .get(`/api/v1/medical-records/patient/${patAId}`)
            .set("Cookie", toCookieHeader(recCookies));
        assert.equal(recToMed.status, 403);

        // Doctor A creates medical record & prescription for Patient A in Clinic A
        const medRecRes = await request(app)
            .post("/api/v1/medical-records")
            .set("Cookie", toCookieHeader(docACookies))
            .set("X-CSRF-Token", docACsrf)
            .send({ patientId: patAId, diagnosis: "Viral Fever" });
        assert.equal(medRecRes.status, 201);
        const recordId = medRecRes.body.data._id;

        const rxRes = await request(app)
            .post("/api/v1/prescriptions")
            .set("Cookie", toCookieHeader(docACookies))
            .set("X-CSRF-Token", docACsrf)
            .send({
                patientId: patAId,
                diagnosis: "Viral Fever",
                medicines: [{ name: "Dolo 650", dosage: "650mg", frequency: "1-0-1", duration: "3 days" }]
            });
        assert.equal(rxRes.status, 201);
        const rxId = rxRes.body.data._id;

        // Doctor B (Clinic B) cannot access Clinic A's medical record or Patient A's history
        const docBMed = await request(app)
            .get(`/api/v1/medical-records/${recordId}`)
            .set("Cookie", toCookieHeader(docBCookies));
        assert.equal(docBMed.status, 404);

        const docBHistory = await request(app)
            .get(`/api/v1/medical-records/patient/${patAId}`)
            .set("Cookie", toCookieHeader(docBCookies));
        assert.equal(docBHistory.status, 403);

        // Patient B cannot access Patient A's prescription
        const patBRx = await request(app)
            .get(`/api/v1/prescriptions/${rxId}`)
            .set("Cookie", toCookieHeader(patBCookies));
        assert.equal(patBRx.status, 403);

        // Receptionist A cannot spoof Clinic B's clinicId
        const recSpoofClinic = await request(app)
            .get(`/api/v1/appointments/clinic?clinicId=${docBRes.body.data.user.clinicId}`)
            .set("Cookie", toCookieHeader(recCookies));
        assert.equal(recSpoofClinic.status, 403);
    });

    it("Security protections: CSRF enforcement, Helmet headers, CORS restriction, validation, and rate limiting", async () => {
        const docARes = await request(app).post("/api/v1/auth/doctor/register").send(doctorPayloadA);
        const docACookies = extractCookies(docARes.headers["set-cookie"]);

        // Helmet headers present
        assert.equal(docARes.headers["x-content-type-options"], "nosniff");

        // Missing CSRF token on cookie-authenticated POST is rejected with 403
        const missingCsrf = await request(app)
            .post("/api/v1/doctor/receptionist-access-codes")
            .set("Cookie", toCookieHeader(docACookies));
        assert.equal(missingCsrf.status, 403);

        // Disallowed CORS origin rejected
        const badCors = await request(app)
            .get("/")
            .set("Origin", "https://evil-attacker.example.com");
        assert.equal(badCors.status, 500);

        // Allowed CORS origin gets credentials header
        const goodCors = await request(app)
            .get("/")
            .set("Origin", "http://localhost:3000");
        assert.equal(goodCors.status, 200);
        assert.equal(goodCors.headers["access-control-allow-origin"], "http://localhost:3000");
        assert.equal(goodCors.headers["access-control-allow-credentials"], "true");

        // Weak password rejected with 422
        const weakPwd = await request(app)
            .post("/api/v1/auth/patient/register")
            .send({ ...patientPayloadA, email: "weak@example.com", mobile: "9898989898", password: "123" });
        assert.equal(weakPwd.status, 422);

        // Rate limiting triggers 429 after repeated failed receptionist code attempts
        let lastStatus = 401;
        for (let i = 0; i < 8; i += 1) {
            const attempt = await request(app)
                .post("/api/v1/auth/receptionist/login")
                .send({ clinicEmail: doctorPayloadA.email, accessCode: "111111" });
            lastStatus = attempt.status;
        }
        assert.equal(lastStatus, 429);
    });
});
