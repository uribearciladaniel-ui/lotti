export function respond(res, statusCode, message, data) {
    return res.status(statusCode).json({
        statusCode,
        success: statusCode < 400,
        message,
        data
    });
}

export function isText(value) {
    return typeof value === 'string' && value.trim().length > 0;
}

export function isDate(value) {
    return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(new Date(value));
}

export function isTime(value) {
    return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
