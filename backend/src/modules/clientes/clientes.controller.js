import mongoose from 'mongoose';
import * as clientesService from './clientes.services.js';
import { responder, esTexto } from '../../utils/respuesta.js';
import { esAdmin } from '../usuarios/usuarios.middleware.js';
import { generarTokenCliente } from '../usuarios/usuarios.services.js';

function soloDigitos(telefono) {
    return String(telefono ?? '').replace(/\D/g, '');
}

function validarDatosCliente(datos) {
    if (!esTexto(datos.nombre) || datos.nombre.trim().length < 3 || datos.nombre.trim().length > 200) {
        return 'El nombre debe tener entre 3 y 200 caracteres';
    }
    if (!esTexto(datos.telefono) || !/^[0-9+\s-]{7,20}$/.test(datos.telefono.trim())) {
        return 'Ingresa un teléfono válido';
    }
    if (!esTexto(datos.correo) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo.trim())) {
        return 'Ingresa un correo válido';
    }
    return null;
}

function datosCliente(body) {
    return {
        nombre: body.nombre,
        telefono: body.telefono,
        correo: body.correo
    };
}

export async function listadoClientes(req, res) {
    try {
        const clientes = await clientesService.listadoClientes();
        responder(res, 200, 'Clientes obtenidos correctamente', clientes);
    } catch (error) {
        console.error('Error al obtener los clientes:', error);
        responder(res, 500, 'Error al obtener los clientes');
    }
}

export async function obtenerClientePorId(req, res) {
    const { id } = req.params;
    try {
        if (!mongoose.isValidObjectId(id)) {
            return responder(res, 400, 'Ingresa un ID de cliente válido');
        }

        const cliente = await clientesService.obtenerClientePorId(id);
        if (!cliente) {
            return responder(res, 404, 'Cliente no encontrado');
        }

        responder(res, 200, 'Cliente obtenido correctamente', cliente);
    } catch (error) {
        console.error('Error al obtener el cliente:', error);
        responder(res, 500, 'Error al obtener el cliente');
    }
}

export async function crearCliente(req, res) {
    try {
        const datos = req.body ?? {};
        const errorValidacion = validarDatosCliente(datos);
        if (errorValidacion) {
            return responder(res, 400, errorValidacion);
        }

        // Si el cliente ya existe (por ejemplo, en otro dispositivo), se recupera su sesión
        // solo cuando el correo y el teléfono coinciden con los registrados
        const existente = await clientesService.obtenerClientePorCorreo(datos.correo);
        if (existente) {
            if (soloDigitos(existente.telefono) !== soloDigitos(datos.telefono)) {
                return responder(res, 409, 'Ya existe un cliente con ese correo y otro teléfono');
            }
            return responder(res, 200, 'Bienvenida de nuevo', {
                cliente: existente,
                token: generarTokenCliente(existente)
            });
        }

        const cliente = await clientesService.crearCliente(datosCliente(datos));
        responder(res, 201, 'Cliente registrado correctamente', {
            cliente,
            token: generarTokenCliente(cliente)
        });
    } catch (error) {
        console.error('Error al registrar el cliente:', error);
        responder(res, 500, 'Error al registrar el cliente');
    }
}

export async function actualizarCliente(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return responder(res, 400, 'Ingresa un ID de cliente válido');
        }

        // Un cliente solo puede editar sus propios datos
        if (!esAdmin(req) && id !== String(req.usuario.id)) {
            return responder(res, 403, 'Solo puedes modificar tus propios datos');
        }

        const datos = req.body ?? {};
        const errorValidacion = validarDatosCliente(datos);
        if (errorValidacion) {
            return responder(res, 400, errorValidacion);
        }

        if (await clientesService.existeCorreo(datos.correo, id)) {
            return responder(res, 409, 'Ya existe un cliente registrado con ese correo');
        }

        const cliente = await clientesService.actualizarCliente(id, datosCliente(datos));
        if (!cliente) {
            return responder(res, 404, 'El cliente no fue encontrado');
        }

        responder(res, 200, 'Cliente actualizado correctamente', cliente);
    } catch (error) {
        console.error('Error al actualizar el cliente:', error);
        responder(res, 500, 'Error al actualizar el cliente');
    }
}

export async function eliminarCliente(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return responder(res, 400, 'Ingresa un ID de cliente válido');
        }

        if (await clientesService.tieneCitas(id)) {
            return responder(res, 409, 'El cliente tiene citas agendadas, cancélalas antes de eliminarlo');
        }

        const eliminado = await clientesService.eliminarCliente(id);
        if (!eliminado) {
            return responder(res, 404, 'El cliente no fue encontrado');
        }

        responder(res, 200, 'Cliente eliminado correctamente', eliminado);
    } catch (error) {
        console.error('Error al eliminar el cliente:', error);
        responder(res, 500, 'Error al eliminar el cliente');
    }
}
