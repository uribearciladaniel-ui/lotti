import Slot from './slots.model.js';
import Appointment from '../appointments/appointments.model.js';

function today() {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 10);
}

export async function listSlots(availableOnly) {
    const filter = availableOnly ? { date: { $gte: today() } } : {};
    const [slots, appointments] = await Promise.all([
        Slot.find(filter).sort({ date: 1, time: 1 }).lean(),
        Appointment.find(filter, { date: 1, time: 1 }).lean()
    ]);

    const booked = new Set(appointments.map((a) => `${a.date} ${a.time}`));
    const list = slots.map((s) => ({ ...s, available: !booked.has(`${s.date} ${s.time}`) }));

    return availableOnly ? list.filter((s) => s.available) : list;
}

export async function getSlotById(id) {
    return Slot.findById(id);
}

export async function slotExists(date, time, excludedId) {
    const filter = { date, time };
    if (excludedId) {
        filter._id = { $ne: excludedId };
    }
    return Boolean(await Slot.exists(filter));
}

export async function isBooked(slot) {
    return Boolean(await Appointment.exists({ date: slot.date, time: slot.time }));
}

export async function createSlot(data) {
    return Slot.create(data);
}

export async function updateSlot(id, data) {
    return Slot.findByIdAndUpdate(id, data, {
        returnDocument: 'after',
        runValidators: true
    });
}

export async function deleteSlot(id) {
    const deleted = await Slot.findByIdAndDelete(id);
    return deleted !== null;
}
