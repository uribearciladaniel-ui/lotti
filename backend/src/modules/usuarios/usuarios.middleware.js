import * as usuariosService from './usuarios.services.js';
import { responder } from '../../utils/respuesta.js';

export function verificarAutenticacion(req, res, next) {
    const cabecera = req.headers.authorization ?? '';
    const [tipo, token] = cabecera.split(' ');

    if (tipo !== 'Bearer' || !token) {
        return responder(res, 401, 'Debes iniciar sesión');
    }

    try {
        req.usuario = usuariosService.verificarToken(token);
        next();
    } catch (error) {
        return responder(res, 401, 'La sesión no es válida o ha expirado');
    }
}
