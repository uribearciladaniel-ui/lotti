import mongoose from 'mongoose';
import * as appointmentsService from './appointments.service.js';
import { respond, isDate, isTime } from '../../utils/response.js';
import { isAdmin } from '../users/users.middleware.js';

// The admin can access any appointment; a client can only access their own
function canAccess(req, appointment) {
    if (isAdmin(req)) {
        return true;
    }
    const ownerId = appointment.client_id?._id ?? appointment.client_id;
    return String(ownerId) === String(req.user.id);
}

function validateAppointment(data) {
    if (typeof data.service_id !== 'string' || !mongoose.isValidObjectId(data.service_id)) {
        return 'Select a valid service';
    }
    if (!isDate(data.date)) {
        return 'The date must use the YYYY-MM-DD format';
    }
    if (!isTime(data.time)) {
        return 'The time must use the HH:MM format';
    }
    return null;
}

async function checkAvailability(data, excludedId) {
    if (!await appointmentsService.serviceExists(data.service_id)) {
        return { statusCode: 404, message: 'The selected service was not found' };
    }
    if (!await appointmentsService.slotExists(data.date, data.time)) {
        return { statusCode: 404, message: `There are no openings on ${data.date} at ${data.time}` };
    }
    if (await appointmentsService.isSlotBooked(data.date, data.time, excludedId)) {
        return { statusCode: 409, message: `The ${data.date} ${data.time} time slot is already booked` };
    }
    return null;
}

function isDuplicate(error) {
    return error?.code === 11000;
}

export async function listAppointments(req, res) {
    try {
        const { from, to } = req.query;
        // A client always gets only their own appointments, whatever the query says
        const client_id = isAdmin(req) ? req.query.client_id : req.user.id;
        if (client_id && !mongoose.isValidObjectId(client_id)) {
            return respond(res, 400, 'Enter a valid client ID');
        }
        if ((from && !isDate(from)) || (to && !isDate(to))) {
            return respond(res, 400, 'Dates must use the YYYY-MM-DD format');
        }

        const appointments = await appointmentsService.listAppointments({ client_id, from, to });
        respond(res, 200, 'Appointments retrieved successfully', appointments);
    } catch (error) {
        console.error('Error retrieving appointments:', error);
        respond(res, 500, 'Error retrieving appointments');
    }
}

export async function getAppointmentById(req, res) {
    const { id } = req.params;
    try {
        if (!mongoose.isValidObjectId(id)) {
            return respond(res, 400, 'Enter a valid appointment ID');
        }

        const appointment = await appointmentsService.getAppointmentById(id);
        if (!appointment || !canAccess(req, appointment)) {
            return respond(res, 404, 'Appointment not found');
        }

        respond(res, 200, 'Appointment retrieved successfully', appointment);
    } catch (error) {
        console.error('Error retrieving the appointment:', error);
        respond(res, 500, 'Error retrieving the appointment');
    }
}

export async function createAppointment(req, res) {
    try {
        const { service_id, date, time } = req.body ?? {};
        // A client can only book for themselves: the ID comes from their token, not the request body
        const client_id = isAdmin(req) ? req.body?.client_id : String(req.user.id);
        if (typeof client_id !== 'string' || !mongoose.isValidObjectId(client_id)) {
            return respond(res, 400, 'Enter a valid client ID');
        }

        const data = { service_id, date, time };
        const validationError = validateAppointment(data);
        if (validationError) {
            return respond(res, 400, validationError);
        }

        if (!await appointmentsService.clientExists(client_id)) {
            return respond(res, 404, 'The client was not found');
        }

        const availabilityError = await checkAvailability(data);
        if (availabilityError) {
            return respond(res, availabilityError.statusCode, availabilityError.message);
        }

        const appointment = await appointmentsService.createAppointment({ client_id, ...data });
        respond(res, 201, 'Appointment booked successfully', appointment);
    } catch (error) {
        if (isDuplicate(error)) {
            return respond(res, 409, 'The selected time slot is already booked');
        }
        console.error('Error booking the appointment:', error);
        respond(res, 500, 'Error booking the appointment');
    }
}

export async function updateAppointment(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return respond(res, 400, 'Enter a valid appointment ID');
        }

        const { service_id, date, time } = req.body ?? {};
        const data = { service_id, date, time };
        const validationError = validateAppointment(data);
        if (validationError) {
            return respond(res, 400, validationError);
        }

        const current = await appointmentsService.getAppointmentById(id);
        if (!current || !canAccess(req, current)) {
            return respond(res, 404, 'Appointment not found');
        }

        const availabilityError = await checkAvailability(data, id);
        if (availabilityError) {
            return respond(res, availabilityError.statusCode, availabilityError.message);
        }

        const appointment = await appointmentsService.updateAppointment(id, data);
        respond(res, 200, 'Appointment rescheduled successfully', appointment);
    } catch (error) {
        if (isDuplicate(error)) {
            return respond(res, 409, 'The selected time slot is already booked');
        }
        console.error('Error rescheduling the appointment:', error);
        respond(res, 500, 'Error rescheduling the appointment');
    }
}

export async function deleteAppointment(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return respond(res, 400, 'Enter a valid appointment ID');
        }

        const appointment = await appointmentsService.getAppointmentById(id);
        if (!appointment || !canAccess(req, appointment)) {
            return respond(res, 404, 'Appointment not found');
        }

        const deleted = await appointmentsService.deleteAppointment(id);
        respond(res, 200, 'Appointment cancelled successfully', deleted);
    } catch (error) {
        console.error('Error cancelling the appointment:', error);
        respond(res, 500, 'Error cancelling the appointment');
    }
}
