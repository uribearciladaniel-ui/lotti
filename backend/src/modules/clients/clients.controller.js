import mongoose from 'mongoose';
import * as clientsService from './clients.service.js';
import { respond, isText } from '../../utils/response.js';
import { isAdmin } from '../users/users.middleware.js';
import { generateClientToken } from '../users/users.service.js';

function digitsOnly(phone) {
    return String(phone ?? '').replace(/\D/g, '');
}

function validateClient(data) {
    if (!isText(data.name) || data.name.trim().length < 3 || data.name.trim().length > 200) {
        return 'The name must be between 3 and 200 characters';
    }
    if (!isText(data.phone) || !/^[0-9+\s()-]{7,20}$/.test(data.phone.trim())) {
        return 'Enter a valid phone number';
    }
    if (!isText(data.email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
        return 'Enter a valid email address';
    }
    return null;
}

function clientData(body) {
    return {
        name: body.name,
        phone: body.phone,
        email: body.email
    };
}

export async function listClients(req, res) {
    try {
        const clients = await clientsService.listClients();
        respond(res, 200, 'Clients retrieved successfully', clients);
    } catch (error) {
        console.error('Error retrieving clients:', error);
        respond(res, 500, 'Error retrieving clients');
    }
}

export async function getClientById(req, res) {
    const { id } = req.params;
    try {
        if (!mongoose.isValidObjectId(id)) {
            return respond(res, 400, 'Enter a valid client ID');
        }

        const client = await clientsService.getClientById(id);
        if (!client) {
            return respond(res, 404, 'Client not found');
        }

        respond(res, 200, 'Client retrieved successfully', client);
    } catch (error) {
        console.error('Error retrieving the client:', error);
        respond(res, 500, 'Error retrieving the client');
    }
}

export async function createClient(req, res) {
    try {
        const data = req.body ?? {};
        const validationError = validateClient(data);
        if (validationError) {
            return respond(res, 400, validationError);
        }

        // A returning client (for example, on another device) gets their session back,
        // but only when both the email and the phone number match
        const existing = await clientsService.getClientByEmail(data.email);
        if (existing) {
            if (digitsOnly(existing.phone) !== digitsOnly(data.phone)) {
                return respond(res, 409, 'A client with this email already exists with a different phone number');
            }
            return respond(res, 200, 'Welcome back', {
                client: existing,
                token: generateClientToken(existing)
            });
        }

        const client = await clientsService.createClient(clientData(data));
        respond(res, 201, 'Client registered successfully', {
            client,
            token: generateClientToken(client)
        });
    } catch (error) {
        console.error('Error registering the client:', error);
        respond(res, 500, 'Error registering the client');
    }
}

export async function updateClient(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return respond(res, 400, 'Enter a valid client ID');
        }

        // A client can only edit their own details
        if (!isAdmin(req) && id !== String(req.user.id)) {
            return respond(res, 403, 'You can only edit your own details');
        }

        const data = req.body ?? {};
        const validationError = validateClient(data);
        if (validationError) {
            return respond(res, 400, validationError);
        }

        if (await clientsService.emailExists(data.email, id)) {
            return respond(res, 409, 'A client with this email already exists');
        }

        const client = await clientsService.updateClient(id, clientData(data));
        if (!client) {
            return respond(res, 404, 'Client not found');
        }

        respond(res, 200, 'Client updated successfully', client);
    } catch (error) {
        console.error('Error updating the client:', error);
        respond(res, 500, 'Error updating the client');
    }
}

export async function deleteClient(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return respond(res, 400, 'Enter a valid client ID');
        }

        if (await clientsService.hasAppointments(id)) {
            return respond(res, 409, 'This client has booked appointments. Cancel them before deleting the client');
        }

        const deleted = await clientsService.deleteClient(id);
        if (!deleted) {
            return respond(res, 404, 'Client not found');
        }

        respond(res, 200, 'Client deleted successfully', deleted);
    } catch (error) {
        console.error('Error deleting the client:', error);
        respond(res, 500, 'Error deleting the client');
    }
}
