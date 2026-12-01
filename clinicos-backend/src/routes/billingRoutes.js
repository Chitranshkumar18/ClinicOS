import { Router } from "express";

import {
    createInvoice,
    getClinicBilling,
    getPatientBilling,
    getInvoiceById,
    recordPayment
} from "../controllers/billingController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = Router();

router.use(authMiddleware);

// Create Invoice — Doctor
router.post(
    "/",
    roleMiddleware("Doctor"),
    createInvoice
);

// Get Clinic Billing — Doctor
router.get(
    "/clinic",
    roleMiddleware("Doctor"),
    getClinicBilling
);

// Get Patient Billing — Patient
router.get(
    "/patient",
    roleMiddleware("Patient"),
    getPatientBilling
);

// Get Invoice — Doctor or Patient
router.get(
    "/:invoiceId",
    roleMiddleware("Doctor", "Patient"),
    getInvoiceById
);

// Record Payment — Doctor
router.patch(
    "/:invoiceId/payment",
    roleMiddleware("Doctor"),
    recordPayment
);

export default router;