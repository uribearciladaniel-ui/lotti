import { Router } from 'express';
import {
    listSlots,
    getSlotById,
    createSlot,
    updateSlot,
    deleteSlot
} from './slots.controller.js';
import { requireAdmin } from '../users/users.middleware.js';

const router = Router();

router.get('/', listSlots);
router.get('/:id', getSlotById);
router.post('/', requireAdmin, createSlot);
router.put('/:id', requireAdmin, updateSlot);
router.delete('/:id', requireAdmin, deleteSlot);

export default router;
