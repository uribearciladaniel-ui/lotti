import { Router } from 'express';
import {
    listServices,
    getServiceById,
    createService,
    updateService,
    deleteService
} from './services.controller.js';
import { requireAdmin } from '../users/users.middleware.js';

const router = Router();

router.get('/', listServices);
router.get('/:id', getServiceById);
router.post('/', requireAdmin, createService);
router.put('/:id', requireAdmin, updateService);
router.delete('/:id', requireAdmin, deleteService);

export default router;
