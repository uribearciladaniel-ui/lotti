import { Router } from 'express';
import {
    listadoCitas,
    obtenerCitaPorId,
    crearCita,
    actualizarCita,
    eliminarCita
} from './citas.controller.js';
import { verificarAutenticacion } from '../usuarios/usuarios.middleware.js';

const router = Router();

function autenticarSinCliente(req, res, next) {
    if (req.query.cliente_id) {
        return next();
    }
    return verificarAutenticacion(req, res, next);
}

router.get('/', autenticarSinCliente, listadoCitas);
router.get('/:id', verificarAutenticacion, obtenerCitaPorId);
router.post('/', crearCita);
router.put('/:id', actualizarCita);
router.delete('/:id', eliminarCita);

export default router;
