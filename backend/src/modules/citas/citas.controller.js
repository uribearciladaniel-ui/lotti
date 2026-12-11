import mongoose from 'mongoose';
import * as citasService from './citas.services.js';
import { responder, esFecha, esHora } from '../../utils/respuesta.js';
import { esAdmin } from '../usuarios/usuarios.middleware.js';

// La administradora puede ver cualquier cita; un cliente solo las suyas
function puedeVerCita(req, cita) {
    if (esAdmin(req)) {
        return true;
    }
    const duenoId = cita.cliente_id?._id ?? cita.cliente_id;
    return String(duenoId) === String(req.usuario.id);
}

function validarDatosCita(datos) {
    if (typeof datos.servicio_id !== 'string' || !mongoose.isValidObjectId(datos.servicio_id)) {
        return 'Selecciona un servicio válido';
    }
    if (!esFecha(datos.fecha)) {
        return 'La fecha debe tener el formato AAAA-MM-DD';
    }
    if (!esHora(datos.hora)) {
        return 'La hora debe tener el formato HH:MM';
    }
    return null;
}

async function validarDisponibilidad(datos, idExcluido) {
    if (!await citasService.existeServicio(datos.servicio_id)) {
        return { statusCode: 404, message: 'El servicio indicado no fue encontrado' };
    }
    if (!await citasService.existeHorario(datos.fecha, datos.hora)) {
        return { statusCode: 404, message: `No hay atención el ${datos.fecha} a las ${datos.hora}` };
    }
    if (await citasService.horarioOcupado(datos.fecha, datos.hora, idExcluido)) {
        return { statusCode: 409, message: `El horario del ${datos.fecha} a las ${datos.hora} ya está ocupado` };
    }
    return null;
}

function esDuplicado(error) {
    return error?.code === 11000;
}

export async function listadoCitas(req, res) {
    try {
        const { desde, hasta } = req.query;
        const cliente_id = esAdmin(req) ? req.query.cliente_id : req.usuario.id;
        if (cliente_id && !mongoose.isValidObjectId(cliente_id)) {
            return responder(res, 400, 'Ingresa un ID de cliente válido');
        }
        if ((desde && !esFecha(desde)) || (hasta && !esFecha(hasta))) {
            return responder(res, 400, 'Las fechas deben tener el formato AAAA-MM-DD');
        }

        const citas = await citasService.listadoCitas({ cliente_id, desde, hasta });
        responder(res, 200, 'Citas obtenidas correctamente', citas);
    } catch (error) {
        console.error('Error al obtener las citas:', error);
        responder(res, 500, 'Error al obtener las citas');
    }
}

export async function obtenerCitaPorId(req, res) {
    const { id } = req.params;
    try {
        if (!mongoose.isValidObjectId(id)) {
            return responder(res, 400, 'Ingresa un ID de cita válido');
        }

        const cita = await citasService.obtenerCitaPorId(id);
        if (!cita || !puedeVerCita(req, cita)) {
            return responder(res, 404, 'Cita no encontrada');
        }

        responder(res, 200, 'Cita obtenida correctamente', cita);
    } catch (error) {
        console.error('Error al obtener la cita:', error);
        responder(res, 500, 'Error al obtener la cita');
    }
}

export async function crearCita(req, res) {
    try {
        const { servicio_id, fecha, hora } = req.body ?? {};
        // Un cliente solo puede agendar a su nombre: el ID sale de su token, no del body
        const cliente_id = esAdmin(req) ? req.body?.cliente_id : String(req.usuario.id);
        if (typeof cliente_id !== 'string' || !mongoose.isValidObjectId(cliente_id)) {
            return responder(res, 400, 'Ingresa un ID de cliente válido');
        }

        const datos = { servicio_id, fecha, hora };
        const errorValidacion = validarDatosCita(datos);
        if (errorValidacion) {
            return responder(res, 400, errorValidacion);
        }

        if (!await citasService.existeCliente(cliente_id)) {
            return responder(res, 404, 'El cliente indicado no fue encontrado');
        }

        const errorDisponibilidad = await validarDisponibilidad(datos);
        if (errorDisponibilidad) {
            return responder(res, errorDisponibilidad.statusCode, errorDisponibilidad.message);
        }

        const cita = await citasService.crearCita({ cliente_id, ...datos });
        responder(res, 201, 'Cita agendada correctamente', cita);
    } catch (error) {
        if (esDuplicado(error)) {
            return responder(res, 409, 'El horario seleccionado ya está ocupado');
        }
        console.error('Error al agendar la cita:', error);
        responder(res, 500, 'Error al agendar la cita');
    }
}

export async function actualizarCita(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return responder(res, 400, 'Ingresa un ID de cita válido');
        }

        const { servicio_id, fecha, hora } = req.body ?? {};
        const datos = { servicio_id, fecha, hora };
        const errorValidacion = validarDatosCita(datos);
        if (errorValidacion) {
            return responder(res, 400, errorValidacion);
        }

        const citaActual = await citasService.obtenerCitaPorId(id);
        if (!citaActual || !puedeVerCita(req, citaActual)) {
            return responder(res, 404, 'La cita no fue encontrada');
        }

        const errorDisponibilidad = await validarDisponibilidad(datos, id);
        if (errorDisponibilidad) {
            return responder(res, errorDisponibilidad.statusCode, errorDisponibilidad.message);
        }

        const cita = await citasService.actualizarCita(id, datos);
        responder(res, 200, 'Cita reprogramada correctamente', cita);
    } catch (error) {
        if (esDuplicado(error)) {
            return responder(res, 409, 'El horario seleccionado ya está ocupado');
        }
        console.error('Error al reprogramar la cita:', error);
        responder(res, 500, 'Error al reprogramar la cita');
    }
}

export async function eliminarCita(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return responder(res, 400, 'Ingresa un ID de cita válido');
        }

        const cita = await citasService.obtenerCitaPorId(id);
        if (!cita || !puedeVerCita(req, cita)) {
            return responder(res, 404, 'La cita no fue encontrada');
        }

        const eliminado = await citasService.eliminarCita(id);
        if (!eliminado) {
            return responder(res, 404, 'La cita no fue encontrada');
        }

        responder(res, 200, 'Cita cancelada correctamente', eliminado);
    } catch (error) {
        console.error('Error al cancelar la cita:', error);
        responder(res, 500, 'Error al cancelar la cita');
    }
}
