const formatClinic = (clinic) => {
    if (!clinic) return null;
    return {
        id: clinic._id.toString(),
        name: clinic.name,
        email: clinic.email,
        phone: clinic.phone,
        address: clinic.address,
        registrationNumber: clinic.registrationNumber || null
    };
};

const formatAuthUser = (account, role, clinic = null) => {
    const normalizedRole = String(role || "").toLowerCase();

    if (normalizedRole === "doctor") {
        return {
            id: account._id.toString(),
            name: account.name,
            email: account.email,
            phone: account.phone,
            role: "doctor",
            clinicId: clinic ? clinic._id.toString() : account.clinicId?.toString() || null,
            clinicName: clinic?.name || null,
            specialization: account.specialization,
            medicalRegistrationNumber: account.medicalRegistrationNumber,
            isVerified: Boolean(account.isVerified)
        };
    }

    if (normalizedRole === "receptionist") {
        return {
            id: account._id.toString(),
            name: account.name,
            email: account.email,
            phone: account.phone,
            role: "receptionist",
            clinicId: clinic ? clinic._id.toString() : account.clinicId?.toString() || null,
            clinicName: clinic?.name || null,
            permissions: account.permissions || {}
        };
    }

    return {
        id: account._id.toString(),
        patientId: account.patientId || null,
        name: account.name,
        email: account.email || null,
        phone: account.phone,
        gender: account.gender || null,
        age: account.age ?? null,
        dateOfBirth: account.dateOfBirth || null,
        role: "patient",
        clinicIds: (account.clinicIds || []).map((id) => id.toString()),
        isVerified: Boolean(account.isVerified)
    };
};

export { formatAuthUser, formatClinic };
