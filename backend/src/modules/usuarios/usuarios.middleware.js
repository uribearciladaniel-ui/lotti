import * as usuariosService from './usuarios.services.js';
import { responder } from '../../utils/respuesta.js';

function leerToken(req) {
    const cabecera = req.headers.authorization ?? '';
    const [tipo, token] = cabecera.split(' ');
    if (tipo !== 'Bearer' || !token) {
        return null;
    }
    try {
        const usuario = usuariosService.verificarToken(token);
        // Tokens anteriores sin rol se tratan como sesión vencida
        return usuario.rol ? usuario : undefined;
    } catch {
        return undefined;
    }
}

function exigirRoles(roles) {
    return (req, res, next) => {
        const usuario = leerToken(req);
        if (usuario === null) {
            return responder(res, 401, 'Debes iniciar sesión');
        }
        if (usuario === undefined) {
            return responder(res, 401, 'La sesión no es válida o ha expirado');
        }
        if (!roles.includes(usuario.rol)) {
            return responder(res, 403, 'No tienes permiso para realizar esta acción');
        }
        req.usuario = usuario;
        next();
    };
}

// Solo la administradora
export const verificarAutenticacion = exigirRoles(['admin']);

// La administradora o un cliente registrado (el controlador limita al cliente a sus propios datos)
export const verificarSesion = exigirRoles(['admin', 'cliente']);

export function esAdmin(req) {
    return req.usuario?.rol === 'admin';
}
