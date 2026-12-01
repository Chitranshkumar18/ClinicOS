import AuditLog from "../models/AuditLog.js";

const recordAuditLog = async ({
    clinicId = null,
    actorId = null,
    actorRole = "Anonymous",
    action,
    resourceType,
    resourceId = null,
    metadata = {},
    req = null
}) => {
    try {
        await AuditLog.create({
            clinicId: clinicId || null,
            actorId: actorId || null,
            actorRole,
            action,
            resourceType,
            resourceId: resourceId || null,
            metadata,
            ipAddress: req?.ip || null,
            userAgent: req?.headers?.["user-agent"] || null
        });
    } catch (error) {
        if (process.env.NODE_ENV !== "production") {
            console.error("Audit log failed:", error.message);
        }
    }
};

export { recordAuditLog };
