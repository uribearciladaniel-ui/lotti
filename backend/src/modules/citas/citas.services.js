import Citas from './citas.model.js';
import Clientes from '../clientes/clientes.model.js';
import Servicios from '../servicios/servicios.model.js';
import Horarios from '../horarios/horarios.model.js';

const relaciones = [
    { path: 'cliente_id', select: 'nombre telefono correo' },
    { path: 'servicio_id', select: 'nombre duracion precio' }
];

export async function listadoCitas({ cliente_id, desde, hasta }) {
    const filtro = {};
    if (cliente_id) {
        filtro.cliente_id = cliente_id;
    }
    if (desde || hasta) {
        filtro.fecha = {};
        if (desde) filtro.fecha.$gte = desde;
        if (hasta) filtro.fecha.$lte = hasta;
    }
    return Citas.find(filtro).populate(relaciones).sort({ fecha: 1, hora: 1 });
}

export async function obtenerCitaPorId(id) {
    return Citas.findById(id).populate(relaciones);
}

export async function existeCliente(id) {
    return Boolean(await Clientes.exists({ _id: id }));
}

export async function existeServicio(id) {
    return Boolean(await Servicios.exists({ _id: id }));
}

export async function existeHorario(fecha, hora) {
    return Boolean(await Horarios.exists({ fecha, hora }));
}

export async function horarioOcupado(fecha, hora, idExcluido) {
    const filtro = { fecha, hora };
    if (idExcluido) {
        filtro._id = { $ne: idExcluido };
    }
    return Boolean(await Citas.exists(filtro));
}

export async function crearCita(datos) {
    const cita = await Citas.create(datos);
    return cita.populate(relaciones);
}

export async function actualizarCita(id, datos) {
    return Citas.findByIdAndUpdate(id, datos, {
        returnDocument: 'after',
        runValidators: true
    }).populate(relaciones);
}

export async function eliminarCita(id) {
    const eliminado = await Citas.findByIdAndDelete(id);
    return eliminado !== null;
}
