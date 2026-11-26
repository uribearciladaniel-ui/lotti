import { Router } from 'express';
import {
    listadoCitas,
    obtenerCitaPorId,
    crearCita,
    actualizarCita,
    eliminarCita
} from './citas.controller.js';

const router = Router();

router.get('/', listadoCitas);
router.get('/:id', obtenerCitaPorId);
router.post('/', crearCita);
router.put('/:id', actualizarCita);
router.delete('/:id', eliminarCita);

export default router;
