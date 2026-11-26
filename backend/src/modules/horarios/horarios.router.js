import { Router } from 'express';
import {
    listadoHorarios,
    obtenerHorarioPorId,
    crearHorario,
    actualizarHorario,
    eliminarHorario
} from './horarios.controller.js';

const router = Router();

router.get('/', listadoHorarios);
router.get('/:id', obtenerHorarioPorId);
router.post('/', crearHorario);
router.put('/:id', actualizarHorario);
router.delete('/:id', eliminarHorario);

export default router;
