import { Router } from 'express';
import {
    listadoCitas,
    obtenerCitaPorId,
    crearCita,
    actualizarCita,
    eliminarCita
} from './citas.controller.js';
import { verificarSesion } from '../usuarios/usuarios.middleware.js';

const router = Router();


// La administradora ve y gestiona todas las citas; un cliente solo las suyas
router.get('/', verificarSesion, listadoCitas);
router.get('/:id', verificarSesion, obtenerCitaPorId);
router.post('/', verificarSesion, crearCita);
router.put('/:id', verificarSesion, actualizarCita);
router.delete('/:id', verificarSesion, eliminarCita);

export default router;
