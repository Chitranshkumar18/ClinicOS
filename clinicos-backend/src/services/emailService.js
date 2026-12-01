import nodemailer from "nodemailer";

const isEmailConfigured = () => {
    return Boolean(
        process.env.EMAIL_HOST &&
        process.env.EMAIL_USER &&
        process.env.EMAIL_PASSWORD
    );
};

const createTransporter = () => {
    if (!isEmailConfigured()) {
        return null;
    }

    const port = Number(process.env.EMAIL_PORT || 587);

    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port,
        secure: port === 465,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD
        }
    });
};

const sendEmail = async ({ to, subject, text, html }) => {
    const transporter = createTransporter();

    if (!transporter) {
        return {
            sent: false,
            configured: false
        };
    }

    const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;

    const info = await transporter.sendMail({
        from,
        to,
        subject,
        text,
        html
    });

    return {
        sent: true,
        configured: true,
        messageId: info.messageId
    };
};

export {
    isEmailConfigured,
    sendEmail
};
