import Client from './clients.model.js';
import Appointment from '../appointments/appointments.model.js';

export async function listClients() {
    return Client.find().sort({ name: 1 });
}

export async function getClientById(id) {
    return Client.findById(id);
}

export async function getClientByEmail(email) {
    return Client.findOne({ email: email.trim().toLowerCase() });
}

export async function emailExists(email, excludedId) {
    const filter = { email: email.trim().toLowerCase() };
    if (excludedId) {
        filter._id = { $ne: excludedId };
    }
    return Boolean(await Client.exists(filter));
}

export async function createClient(data) {
    return Client.create(data);
}

export async function updateClient(id, data) {
    return Client.findByIdAndUpdate(id, data, {
        returnDocument: 'after',
        runValidators: true
    });
}

export async function hasAppointments(id) {
    return Boolean(await Appointment.exists({ client_id: id }));
}

export async function deleteClient(id) {
    const deleted = await Client.findByIdAndDelete(id);
    return deleted !== null;
}
