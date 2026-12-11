import * as usuariosService from './usuarios.services.js';
import { responder } from '../../utils/respuesta.js';

export async function iniciarSesion(req, res) {
    try {
        const { email, password } = req.body ?? {};
        if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
            return responder(res, 400, 'El email y la contraseña son requeridos');
        }

        const usuario = await usuariosService.obtenerUsuarioPorEmail(email);
        if (!usuario || !await usuariosService.verificarPassword(password, usuario.password)) {
            return responder(res, 401, 'Email o contraseña incorrectos');
        }

        responder(res, 200, 'Sesión iniciada correctamente', {
            token: usuariosService.generarToken(usuario),
            usuario: { _id: usuario._id, nombre: usuario.nombre, email: usuario.email }
        });
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        responder(res, 500, 'Error al iniciar sesión');
    }
}
