import express from 'express';
import serviciosRouter from './modules/servicios/servicios.router.js';
import clientesRouter from './modules/clientes/clientes.router.js';
import horariosRouter from './modules/horarios/horarios.router.js';
import citasRouter from './modules/citas/citas.router.js';
import usuariosRouter from './modules/usuarios/usuarios.router.js';

const app = express();

app.use(express.json());
app.use('/auth', usuariosRouter);
app.use('/servicios', serviciosRouter);
app.use('/clientes', clientesRouter);
app.use('/horarios', horariosRouter);
app.use('/citas', citasRouter);

export default app;
