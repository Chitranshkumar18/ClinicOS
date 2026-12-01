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
import clinicMiddleware from "../middleware/clinicMiddleware.js";
import permissionMiddleware from "../middleware/permissionMiddleware.js";

const router = Router();

router.use(authMiddleware);

// Create Invoice — Doctor or authorized Receptionist
router.post(
    "/",
    roleMiddleware("Doctor", "Receptionist"),
    clinicMiddleware,
    permissionMiddleware("manageBilling"),
    createInvoice
);

// Get Clinic Billing — Doctor or authorized Receptionist
router.get(
    "/clinic",
    roleMiddleware("Doctor", "Receptionist"),
    clinicMiddleware,
    permissionMiddleware("manageBilling"),
    getClinicBilling
);

// Get Patient Billing — Patient
router.get(
    "/patient",
    roleMiddleware("Patient"),
    getPatientBilling
);

// Get Invoice — Doctor, Receptionist (same clinic + permission), or Patient owner
router.get(
    "/:invoiceId",
    roleMiddleware("Doctor", "Receptionist", "Patient"),
    getInvoiceById
);

// Record Payment — Doctor or authorized Receptionist
router.patch(
    "/:invoiceId/payment",
    roleMiddleware("Doctor", "Receptionist"),
    clinicMiddleware,
    permissionMiddleware("manageBilling"),
    recordPayment
);

export default router;
