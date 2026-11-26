import mongoose from 'mongoose';
import * as horariosService from './horarios.services.js';
import { responder, esFecha, esHora } from '../../utils/respuesta.js';

function validarDatosHorario(datos) {
    if (!esFecha(datos.fecha)) {
        return 'La fecha debe tener el formato AAAA-MM-DD';
    }
    if (!esHora(datos.hora)) {
        return 'La hora debe tener el formato HH:MM';
    }
    return null;
}

export async function listadoHorarios(req, res) {
    try {
        const horarios = await horariosService.listadoHorarios(req.query.disponibles === 'true');
        responder(res, 200, 'Horarios obtenidos correctamente', horarios);
    } catch (error) {
        console.error('Error al obtener los horarios:', error);
        responder(res, 500, 'Error al obtener los horarios');
    }
}

export async function obtenerHorarioPorId(req, res) {
    const { id } = req.params;
    try {
        if (!mongoose.isValidObjectId(id)) {
            return responder(res, 400, 'Ingresa un ID de horario válido');
        }

        const horario = await horariosService.obtenerHorarioPorId(id);
        if (!horario) {
            return responder(res, 404, 'Horario no encontrado');
        }

        responder(res, 200, 'Horario obtenido correctamente', horario);
    } catch (error) {
        console.error('Error al obtener el horario:', error);
        responder(res, 500, 'Error al obtener el horario');
    }
}

export async function crearHorario(req, res) {
    try {
        const { fecha, hora } = req.body ?? {};
        const errorValidacion = validarDatosHorario({ fecha, hora });
        if (errorValidacion) {
            return responder(res, 400, errorValidacion);
        }

        if (await horariosService.existeHorario(fecha, hora)) {
            return responder(res, 409, `Ya existe un horario el ${fecha} a las ${hora}`);
        }

        const horario = await horariosService.crearHorario({ fecha, hora });
        responder(res, 201, 'Horario creado correctamente', horario);
    } catch (error) {
        console.error('Error al crear el horario:', error);
        responder(res, 500, 'Error al crear el horario');
    }
}

export async function actualizarHorario(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return responder(res, 400, 'Ingresa un ID de horario válido');
        }

        const { fecha, hora } = req.body ?? {};
        const errorValidacion = validarDatosHorario({ fecha, hora });
        if (errorValidacion) {
            return responder(res, 400, errorValidacion);
        }

        const horarioActual = await horariosService.obtenerHorarioPorId(id);
        if (!horarioActual) {
            return responder(res, 404, 'El horario no fue encontrado');
        }

        if (await horariosService.estaOcupado(horarioActual)) {
            return responder(res, 409, 'El horario tiene una cita agendada, reprográmala antes de cambiarlo');
        }

        if (await horariosService.existeHorario(fecha, hora, id)) {
            return responder(res, 409, `Ya existe un horario el ${fecha} a las ${hora}`);
        }

        const horario = await horariosService.actualizarHorario(id, { fecha, hora });
        responder(res, 200, 'Horario actualizado correctamente', horario);
    } catch (error) {
        console.error('Error al actualizar el horario:', error);
        responder(res, 500, 'Error al actualizar el horario');
    }
}

export async function eliminarHorario(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return responder(res, 400, 'Ingresa un ID de horario válido');
        }

        const horarioActual = await horariosService.obtenerHorarioPorId(id);
        if (!horarioActual) {
            return responder(res, 404, 'El horario no fue encontrado');
        }

        if (await horariosService.estaOcupado(horarioActual)) {
            return responder(res, 409, 'El horario tiene una cita agendada, cancélala antes de eliminarlo');
        }

        const eliminado = await horariosService.eliminarHorario(id);
        responder(res, 200, 'Horario eliminado correctamente', eliminado);
    } catch (error) {
        console.error('Error al eliminar el horario:', error);
        responder(res, 500, 'Error al eliminar el horario');
    }
}
