import { Router } from "express";

import {
    getDoctorProfile,
    updateDoctorProfile,
    getClinicDetails,
    updateClinicDetails
} from "../controllers/doctorController.js";
import { getDoctorDashboard } from "../controllers/dashboardController.js";
import {
    generateReceptionistCode,
    getReceptionistCodeStatus,
    revokeReceptionistCode
} from "../controllers/receptionistAccessController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import clinicMiddleware from "../middleware/clinicMiddleware.js";

const router = Router();

// All routes require Doctor authentication + active clinic verification
router.use(authMiddleware);
router.use(roleMiddleware("Doctor"));
router.use(clinicMiddleware);

// Doctor Profile & Dashboard
router.get("/profile", getDoctorProfile);
router.patch("/profile", updateDoctorProfile);
router.get("/dashboard", getDoctorDashboard);

// Clinic Details
router.get("/clinic", getClinicDetails);
router.patch("/clinic", updateClinicDetails);

// Receptionist Access Code Management
router.post("/receptionist-access-codes", generateReceptionistCode);
router.get("/receptionist-access-codes/status", getReceptionistCodeStatus);
router.patch("/receptionist-access-codes/revoke", revokeReceptionistCode);

export default router;
