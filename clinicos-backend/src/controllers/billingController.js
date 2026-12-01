
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import Billing from "../models/Billing.js";
import Patient from "../models/Patient.js";

// Create Invoice
const createInvoice = asyncHandler(async (req, res) => {
    const {
        patientId,
        appointmentId,
        items,
        discount,
        paymentMethod
    } = req.body;

    if (!items || items.length === 0) {
        throw new ApiError(400, "At least one billing item is required");
    }

    const patient = await Patient.findById(patientId);

    if (!patient) {
        throw new ApiError(404, "Patient not found");
    }

    // Calculate totals on the backend
    const subtotal = items.reduce((total, item) => {
        return total + item.quantity * item.price;
    }, 0);

    const discountAmount = Number(discount || 0);

    if (
        !Number.isFinite(discountAmount) ||
        discountAmount < 0 ||
        discountAmount > subtotal
    ) {
        throw new ApiError(400, "Invalid discount amount");
    }

    const totalAmount = subtotal - discountAmount;

    const invoiceNumber = `CL-${Date.now()}-${Math.floor(
        1000 + Math.random() * 9000
    )}`;

    const invoice = await Billing.create({
        clinicId: req.user.clinicId,
        patientId,
        doctorId: req.user.userId,
        appointmentId,
        invoiceNumber,
        items,
        subtotal,
        discount: discountAmount,
        totalAmount,
        paidAmount: 0,
        paymentMethod,
        paymentStatus: "Pending"
    });

    res.status(201).json(
        new ApiResponse(201, invoice, "Invoice created successfully")
    );
});

// Get Clinic Billing History
const getClinicBilling = asyncHandler(async (req, res) => {
    const bills = await Billing.find({
        clinicId: req.user.clinicId
    })
        .populate("patientId", "name phone")
        .sort({ createdAt: -1 });

    res.status(200).json(
        new ApiResponse(200, bills, "Billing history fetched successfully")
    );
});

// Get Patient Billing History
const getPatientBilling = asyncHandler(async (req, res) => {
    const bills = await Billing.find({
        patientId: req.user.userId
    })
        .populate("clinicId", "name address")
        .sort({ createdAt: -1 });

    res.status(200).json(
        new ApiResponse(200, bills, "Patient billing history fetched successfully")
    );
});

// Get Single Invoice
const getInvoiceById = asyncHandler(async (req, res) => {
    const invoice = await Billing.findById(req.params.invoiceId)
        .populate("patientId", "name phone")
        .populate("doctorId", "name specialization")
        .populate("clinicId", "name address");

    if (!invoice) {
        throw new ApiError(404, "Invoice not found");
    }

    const isPatientOwner =
        req.user.role === "Patient" &&
        invoice.patientId._id.toString() === req.user.userId;

    const isClinicMember =
        ["Doctor", "Receptionist"].includes(req.user.role) &&
        invoice.clinicId._id.toString() === req.user.clinicId;

    if (!isPatientOwner && !isClinicMember) {
        throw new ApiError(403, "You are not allowed to access this invoice");
    }

    res.status(200).json(
        new ApiResponse(200, invoice, "Invoice fetched successfully")
    );
});

// Record Payment
const recordPayment = asyncHandler(async (req, res) => {
    const { amount, paymentMethod } = req.body;

    if (
        typeof amount !== "number" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        throw new ApiError(400, "Enter a valid payment amount");
    }

    const invoice = await Billing.findOne({
        _id: req.params.invoiceId,
        clinicId: req.user.clinicId
    });

    if (!invoice) {
        throw new ApiError(404, "Invoice not found");
    }

    const balance = invoice.totalAmount - invoice.paidAmount;

    if (amount > balance) {
        throw new ApiError(400, "Payment exceeds the remaining balance");
    }

    invoice.paidAmount += amount;

    invoice.paymentMethod = paymentMethod;

    invoice.paymentStatus =
        invoice.paidAmount === invoice.totalAmount
            ? "Paid"
            : "Partial";

    await invoice.save();

    res.status(200).json(
        new ApiResponse(200, invoice, "Payment recorded successfully")
    );
});

export {
    createInvoice,
    getClinicBilling,
    getPatientBilling,
    getInvoiceById,
    recordPayment
};
