export function responder(res, statusCode, message, data) {
    return res.status(statusCode).json({
        statusCode,
        success: statusCode < 400,
        message,
        data
    });
}

export function esTexto(valor) {
    return typeof valor === 'string' && valor.trim().length > 0;
}

export function esFecha(valor) {
    return typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor) && !isNaN(new Date(valor));
}

export function esHora(valor) {
    return typeof valor === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(valor);
}
