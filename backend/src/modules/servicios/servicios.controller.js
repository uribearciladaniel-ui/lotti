import mongoose from 'mongoose';
import * as serviciosService from './servicios.services.js';
import { responder, esTexto } from '../../utils/respuesta.js';

function validarDatosServicio(datos) {
    if (!esTexto(datos.nombre) || datos.nombre.trim().length < 3 || datos.nombre.trim().length > 200) {
        return 'El nombre del servicio debe tener entre 3 y 200 caracteres';
    }
    if (!esTexto(datos.descripcion)) {
        return 'La descripción del servicio es requerida';
    }
    if (!Number.isInteger(Number(datos.duracion)) || Number(datos.duracion) < 1) {
        return 'La duración debe ser un número entero de minutos mayor a 0';
    }
    if (datos.precio === '' || isNaN(Number(datos.precio)) || Number(datos.precio) < 0) {
        return 'El precio debe ser un número mayor o igual a 0';
    }
    return null;
}

function datosServicio(body) {
    return {
        nombre: body.nombre,
        descripcion: body.descripcion,
        duracion: Number(body.duracion),
        precio: Number(body.precio)
    };
}

export async function listadoServicios(req, res) {
    try {
        const servicios = await serviciosService.listadoServicios();
        responder(res, 200, 'Servicios obtenidos correctamente', servicios);
    } catch (error) {
        console.error('Error al obtener los servicios:', error);
        responder(res, 500, 'Error al obtener los servicios');
    }
}

export async function obtenerServicioPorId(req, res) {
    const { id } = req.params;
    try {
        if (!mongoose.isValidObjectId(id)) {
            return responder(res, 400, 'Ingresa un ID de servicio válido');
        }

        const servicio = await serviciosService.obtenerServicioPorId(id);
        if (!servicio) {
            return responder(res, 404, 'Servicio no encontrado');
        }

        responder(res, 200, 'Servicio obtenido correctamente', servicio);
    } catch (error) {
        console.error('Error al obtener el servicio:', error);
        responder(res, 500, 'Error al obtener el servicio');
    }
}

export async function crearServicio(req, res) {
    try {
        const datos = req.body ?? {};
        const errorValidacion = validarDatosServicio(datos);
        if (errorValidacion) {
            return responder(res, 400, errorValidacion);
        }

        const servicio = await serviciosService.crearServicio(datosServicio(datos));
        responder(res, 201, 'Servicio creado correctamente', servicio);
    } catch (error) {
        console.error('Error al crear el servicio:', error);
        responder(res, 500, 'Error al crear el servicio');
    }
}

export async function actualizarServicio(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return responder(res, 400, 'Ingresa un ID de servicio válido');
        }

        const datos = req.body ?? {};
        const errorValidacion = validarDatosServicio(datos);
        if (errorValidacion) {
            return responder(res, 400, errorValidacion);
        }

        const servicio = await serviciosService.actualizarServicio(id, datosServicio(datos));
        if (!servicio) {
            return responder(res, 404, 'El servicio no fue encontrado');
        }

        responder(res, 200, 'Servicio actualizado correctamente', servicio);
    } catch (error) {
        console.error('Error al actualizar el servicio:', error);
        responder(res, 500, 'Error al actualizar el servicio');
    }
}

export async function eliminarServicio(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return responder(res, 400, 'Ingresa un ID de servicio válido');
        }

        if (await serviciosService.tieneCitas(id)) {
            return responder(res, 409, 'El servicio tiene citas agendadas, cancélalas antes de eliminarlo');
        }

        const eliminado = await serviciosService.eliminarServicio(id);
        if (!eliminado) {
            return responder(res, 404, 'El servicio no fue encontrado');
        }

        responder(res, 200, 'Servicio eliminado correctamente', eliminado);
    } catch (error) {
        console.error('Error al eliminar el servicio:', error);
        responder(res, 500, 'Error al eliminar el servicio');
    }
}
