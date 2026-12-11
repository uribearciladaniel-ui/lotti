import Appointment from './appointments.model.js';
import Client from '../clients/clients.model.js';
import Service from '../services/services.model.js';
import Slot from '../slots/slots.model.js';

const relations = [
    { path: 'client_id', select: 'name phone email' },
    { path: 'service_id', select: 'name duration price' }
];

export async function listAppointments({ client_id, from, to }) {
    const filter = {};
    if (client_id) {
        filter.client_id = client_id;
    }
    if (from || to) {
        filter.date = {};
        if (from) filter.date.$gte = from;
        if (to) filter.date.$lte = to;
    }
    return Appointment.find(filter).populate(relations).sort({ date: 1, time: 1 });
}

export async function getAppointmentById(id) {
    return Appointment.findById(id).populate(relations);
}

export async function clientExists(id) {
    return Boolean(await Client.exists({ _id: id }));
}

export async function serviceExists(id) {
    return Boolean(await Service.exists({ _id: id }));
}

export async function slotExists(date, time) {
    return Boolean(await Slot.exists({ date, time }));
}

export async function isSlotBooked(date, time, excludedId) {
    const filter = { date, time };
    if (excludedId) {
        filter._id = { $ne: excludedId };
    }
    return Boolean(await Appointment.exists(filter));
}

export async function createAppointment(data) {
    const appointment = await Appointment.create(data);
    return appointment.populate(relations);
}

export async function updateAppointment(id, data) {
    return Appointment.findByIdAndUpdate(id, data, {
        returnDocument: 'after',
        runValidators: true
    }).populate(relations);
}

export async function deleteAppointment(id) {
    const deleted = await Appointment.findByIdAndDelete(id);
    return deleted !== null;
}
