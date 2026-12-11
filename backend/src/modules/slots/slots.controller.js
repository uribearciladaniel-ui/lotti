import mongoose from 'mongoose';
import * as slotsService from './slots.service.js';
import { respond, isDate, isTime } from '../../utils/response.js';

function validateSlot(data) {
    if (!isDate(data.date)) {
        return 'The date must use the YYYY-MM-DD format';
    }
    if (!isTime(data.time)) {
        return 'The time must use the HH:MM format';
    }
    return null;
}

export async function listSlots(req, res) {
    try {
        const slots = await slotsService.listSlots(req.query.available === 'true');
        respond(res, 200, 'Time slots retrieved successfully', slots);
    } catch (error) {
        console.error('Error retrieving time slots:', error);
        respond(res, 500, 'Error retrieving time slots');
    }
}

export async function getSlotById(req, res) {
    const { id } = req.params;
    try {
        if (!mongoose.isValidObjectId(id)) {
            return respond(res, 400, 'Enter a valid time slot ID');
        }

        const slot = await slotsService.getSlotById(id);
        if (!slot) {
            return respond(res, 404, 'Time slot not found');
        }

        respond(res, 200, 'Time slot retrieved successfully', slot);
    } catch (error) {
        console.error('Error retrieving the time slot:', error);
        respond(res, 500, 'Error retrieving the time slot');
    }
}

export async function createSlot(req, res) {
    try {
        const { date, time } = req.body ?? {};
        const validationError = validateSlot({ date, time });
        if (validationError) {
            return respond(res, 400, validationError);
        }

        if (await slotsService.slotExists(date, time)) {
            return respond(res, 409, `A time slot already exists on ${date} at ${time}`);
        }

        const slot = await slotsService.createSlot({ date, time });
        respond(res, 201, 'Time slot created successfully', slot);
    } catch (error) {
        console.error('Error creating the time slot:', error);
        respond(res, 500, 'Error creating the time slot');
    }
}

export async function updateSlot(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return respond(res, 400, 'Enter a valid time slot ID');
        }

        const { date, time } = req.body ?? {};
        const validationError = validateSlot({ date, time });
        if (validationError) {
            return respond(res, 400, validationError);
        }

        const currentSlot = await slotsService.getSlotById(id);
        if (!currentSlot) {
            return respond(res, 404, 'Time slot not found');
        }

        if (await slotsService.isBooked(currentSlot)) {
            return respond(res, 409, 'This time slot has a booked appointment. Reschedule it before changing the slot');
        }

        if (await slotsService.slotExists(date, time, id)) {
            return respond(res, 409, `A time slot already exists on ${date} at ${time}`);
        }

        const slot = await slotsService.updateSlot(id, { date, time });
        respond(res, 200, 'Time slot updated successfully', slot);
    } catch (error) {
        console.error('Error updating the time slot:', error);
        respond(res, 500, 'Error updating the time slot');
    }
}

export async function deleteSlot(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return respond(res, 400, 'Enter a valid time slot ID');
        }

        const currentSlot = await slotsService.getSlotById(id);
        if (!currentSlot) {
            return respond(res, 404, 'Time slot not found');
        }

        if (await slotsService.isBooked(currentSlot)) {
            return respond(res, 409, 'This time slot has a booked appointment. Cancel it before deleting the slot');
        }

        const deleted = await slotsService.deleteSlot(id);
        respond(res, 200, 'Time slot deleted successfully', deleted);
    } catch (error) {
        console.error('Error deleting the time slot:', error);
        respond(res, 500, 'Error deleting the time slot');
    }
}
