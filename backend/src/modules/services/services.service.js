import Service from './services.model.js';
import Appointment from '../appointments/appointments.model.js';

export async function listServices() {
    return Service.find().sort({ name: 1 });
}

export async function getServiceById(id) {
    return Service.findById(id);
}

export async function createService(data) {
    return Service.create(data);
}

export async function updateService(id, data) {
    return Service.findByIdAndUpdate(id, data, {
        returnDocument: 'after',
        runValidators: true
    });
}

export async function hasAppointments(id) {
    return Boolean(await Appointment.exists({ service_id: id }));
}

export async function deleteService(id) {
    const deleted = await Service.findByIdAndDelete(id);
    return deleted !== null;
}
