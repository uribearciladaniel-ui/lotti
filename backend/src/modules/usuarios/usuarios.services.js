import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Usuarios from './usuarios.model.js';

export async function obtenerUsuarioPorEmail(email) {
    return Usuarios.findOne({ email: email.trim().toLowerCase() });
}

export async function crearUsuario(datos) {
    const password = await bcrypt.hash(datos.password, 10);
    const usuario = await Usuarios.create({
        nombre: datos.nombre,
        email: datos.email,
        password
    });
    return { _id: usuario._id, nombre: usuario.nombre, email: usuario.email };
}

export async function verificarPassword(password, hash) {
    return bcrypt.compare(password, hash);
}

export function generarToken(usuario) {
    return jwt.sign(
        { id: usuario._id, email: usuario.email, rol: 'admin' },
        process.env.JWT_SECRET,
        { expiresIn: '8h' }
    );
}

export function generarTokenCliente(cliente) {
    return jwt.sign(
        { id: cliente._id, rol: 'cliente' },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
    );
}

export function verificarToken(token) {
    return jwt.verify(token, process.env.JWT_SECRET);
}
