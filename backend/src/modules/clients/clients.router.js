import { Router } from 'express';
import {
    listClients,
    getClientById,
    createClient,
    updateClient,
    deleteClient
} from './clients.controller.js';
import { requireAdmin, requireSession } from '../users/users.middleware.js';

const router = Router();

router.get('/', requireAdmin, listClients);
router.get('/:id', requireAdmin, getClientById);
router.post('/', createClient);
router.put('/:id', requireSession, updateClient);
router.delete('/:id', requireAdmin, deleteClient);

export default router;
