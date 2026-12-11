import { Router } from 'express';
import {
    listadoServicios,
    obtenerServicioPorId,
    crearServicio,
    actualizarServicio,
    eliminarServicio
} from './servicios.controller.js';
import { verificarAutenticacion } from '../usuarios/usuarios.middleware.js';

const router = Router();

router.get('/', listadoServicios);
router.get('/:id', obtenerServicioPorId);
router.post('/', verificarAutenticacion, crearServicio);
router.put('/:id', verificarAutenticacion, actualizarServicio);
router.delete('/:id', verificarAutenticacion, eliminarServicio);

export default router;
