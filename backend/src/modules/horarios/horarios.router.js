import { Router } from 'express';
import {
    listadoHorarios,
    obtenerHorarioPorId,
    crearHorario,
    actualizarHorario,
    eliminarHorario
} from './horarios.controller.js';
import { verificarAutenticacion } from '../usuarios/usuarios.middleware.js';

const router = Router();

router.get('/', listadoHorarios);
router.get('/:id', obtenerHorarioPorId);
router.post('/', verificarAutenticacion, crearHorario);
router.put('/:id', verificarAutenticacion, actualizarHorario);
router.delete('/:id', verificarAutenticacion, eliminarHorario);

export default router;
