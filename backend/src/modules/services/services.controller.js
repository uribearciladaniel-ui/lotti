import mongoose from 'mongoose';
import * as servicesService from './services.service.js';
import { respond, isText } from '../../utils/response.js';

function validateService(data) {
    if (!isText(data.name) || data.name.trim().length < 3 || data.name.trim().length > 200) {
        return 'The service name must be between 3 and 200 characters';
    }
    if (!isText(data.description)) {
        return 'The service description is required';
    }
    if (!Number.isInteger(Number(data.duration)) || Number(data.duration) < 1) {
        return 'The duration must be a whole number of minutes greater than 0';
    }
    if (data.price === '' || isNaN(Number(data.price)) || Number(data.price) < 0) {
        return 'The price must be a number greater than or equal to 0';
    }
    return null;
}

function serviceData(body) {
    return {
        name: body.name,
        description: body.description,
        duration: Number(body.duration),
        price: Number(body.price)
    };
}

export async function listServices(req, res) {
    try {
        const services = await servicesService.listServices();
        respond(res, 200, 'Services retrieved successfully', services);
    } catch (error) {
        console.error('Error retrieving services:', error);
        respond(res, 500, 'Error retrieving services');
    }
}

export async function getServiceById(req, res) {
    const { id } = req.params;
    try {
        if (!mongoose.isValidObjectId(id)) {
            return respond(res, 400, 'Enter a valid service ID');
        }

        const service = await servicesService.getServiceById(id);
        if (!service) {
            return respond(res, 404, 'Service not found');
        }

        respond(res, 200, 'Service retrieved successfully', service);
    } catch (error) {
        console.error('Error retrieving the service:', error);
        respond(res, 500, 'Error retrieving the service');
    }
}

export async function createService(req, res) {
    try {
        const data = req.body ?? {};
        const validationError = validateService(data);
        if (validationError) {
            return respond(res, 400, validationError);
        }

        const service = await servicesService.createService(serviceData(data));
        respond(res, 201, 'Service created successfully', service);
    } catch (error) {
        console.error('Error creating the service:', error);
        respond(res, 500, 'Error creating the service');
    }
}

export async function updateService(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return respond(res, 400, 'Enter a valid service ID');
        }

        const data = req.body ?? {};
        const validationError = validateService(data);
        if (validationError) {
            return respond(res, 400, validationError);
        }

        const service = await servicesService.updateService(id, serviceData(data));
        if (!service) {
            return respond(res, 404, 'Service not found');
        }

        respond(res, 200, 'Service updated successfully', service);
    } catch (error) {
        console.error('Error updating the service:', error);
        respond(res, 500, 'Error updating the service');
    }
}

export async function deleteService(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return respond(res, 400, 'Enter a valid service ID');
        }

        if (await servicesService.hasAppointments(id)) {
            return respond(res, 409, 'This service has booked appointments. Cancel them before deleting it');
        }

        const deleted = await servicesService.deleteService(id);
        if (!deleted) {
            return respond(res, 404, 'Service not found');
        }

        respond(res, 200, 'Service deleted successfully', deleted);
    } catch (error) {
        console.error('Error deleting the service:', error);
        respond(res, 500, 'Error deleting the service');
    }
}
