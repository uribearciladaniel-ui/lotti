import { Router } from 'express';
import {
    listadoClientes,
    obtenerClientePorId,
    crearCliente,
    actualizarCliente,
    eliminarCliente
} from './clientes.controller.js';
import { verificarAutenticacion, verificarSesion } from '../usuarios/usuarios.middleware.js';

const router = Router();

router.get('/', verificarAutenticacion, listadoClientes);
router.get('/:id', verificarAutenticacion, obtenerClientePorId);
router.post('/', crearCliente);
router.put('/:id', verificarSesion, actualizarCliente);
router.delete('/:id', verificarAutenticacion, eliminarCliente);

export default router;
