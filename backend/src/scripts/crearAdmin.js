import mongoose from 'mongoose';
import { connectDB } from '../config/database.js';
import * as usuariosService from '../modules/usuarios/usuarios.services.js';

const [nombre, email, password] = process.argv.slice(2);

if (!nombre || !email || !password || password.length < 6) {
    console.error('Uso: npm run crear-admin -- "Nombre" correo@ejemplo.com contraseña (mínimo 6 caracteres)');
    process.exit(1);
}

try {
    await connectDB();

    if (await usuariosService.obtenerUsuarioPorEmail(email)) {
        console.error(`Ya existe un usuario con el email ${email}`);
        process.exitCode = 1;
    } else {
        const usuario = await usuariosService.crearUsuario({ nombre, email, password });
        console.log(`Administradora creada: ${usuario.nombre} (${usuario.email})`);
    }
} catch (error) {
    console.error('Error al crear la administradora:', error);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
