import express from 'express';
import servicesRouter from './modules/services/services.router.js';
import clientsRouter from './modules/clients/clients.router.js';
import slotsRouter from './modules/slots/slots.router.js';
import appointmentsRouter from './modules/appointments/appointments.router.js';
import usersRouter from './modules/users/users.router.js';

const app = express();

app.use(express.json());
app.use('/auth', usersRouter);
app.use('/services', servicesRouter);
app.use('/clients', clientsRouter);
app.use('/slots', slotsRouter);
app.use('/appointments', appointmentsRouter);

export default app;
