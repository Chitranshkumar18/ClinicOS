import Clinic from "./models/Clinic.js";
import Doctor from "./models/Doctor.js";
import Receptionist from "./models/Receptionist.js";
import Patient from "./models/Patient.js";
import Appointment from "./models/Appointment.js";
import Queue from "./models/Queue.js";
import MedicalRecord from "./models/MedicalRecord.js";
import Prescription from "./models/Prescription.js";
import LabReport from "./models/LabReport.js";
import Billing from "./models/Billing.js";
import Notification from "./models/Notification.js";
import OTP from "./models/OTP.js";
import ReceptionistAccessCode from "./models/ReceptionistAccessCode.js";
import AuditLog from "./models/AuditLog.js";

const models = [
    Clinic,
    Doctor,
    Receptionist,
    Patient,
    Appointment,
    Queue,
    MedicalRecord,
    Prescription,
    LabReport,
    Billing,
    Notification,
    OTP,
    ReceptionistAccessCode,
    AuditLog
];

console.log("ClinicOS Model Verification");

models.forEach((model) => {
    console.log(`✓ ${model.modelName}`);
});

console.log(`\nTotal models loaded: ${models.length}`);
