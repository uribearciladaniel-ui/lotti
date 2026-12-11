import { Router } from 'express';
import {
    listAppointments,
    getAppointmentById,
    createAppointment,
    updateAppointment,
    deleteAppointment
} from './appointments.controller.js';
import { requireSession } from '../users/users.middleware.js';

const router = Router();

// The admin sees and manages every appointment; a client only their own
router.get('/', requireSession, listAppointments);
router.get('/:id', requireSession, getAppointmentById);
router.post('/', requireSession, createAppointment);
router.put('/:id', requireSession, updateAppointment);
router.delete('/:id', requireSession, deleteAppointment);

export default router;
