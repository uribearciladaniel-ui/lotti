import Horarios from './horarios.model.js';
import Citas from '../citas/citas.model.js';

function fechaHoy() {
    const hoy = new Date();
    hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset());
    return hoy.toISOString().slice(0, 10);
}

export async function listadoHorarios(soloDisponibles) {
    const filtro = soloDisponibles ? { fecha: { $gte: fechaHoy() } } : {};
    const [horarios, citas] = await Promise.all([
        Horarios.find(filtro).sort({ fecha: 1, hora: 1 }).lean(),
        Citas.find(filtro, { fecha: 1, hora: 1 }).lean()
    ]);

    const ocupados = new Set(citas.map((c) => `${c.fecha} ${c.hora}`));
    const lista = horarios.map((h) => ({ ...h, disponible: !ocupados.has(`${h.fecha} ${h.hora}`) }));

    return soloDisponibles ? lista.filter((h) => h.disponible) : lista;
}

export async function obtenerHorarioPorId(id) {
    return Horarios.findById(id);
}

export async function existeHorario(fecha, hora, idExcluido) {
    const filtro = { fecha, hora };
    if (idExcluido) {
        filtro._id = { $ne: idExcluido };
    }
    return Boolean(await Horarios.exists(filtro));
}

export async function estaOcupado(horario) {
    return Boolean(await Citas.exists({ fecha: horario.fecha, hora: horario.hora }));
}

export async function crearHorario(datos) {
    return Horarios.create(datos);
}

export async function actualizarHorario(id, datos) {
    return Horarios.findByIdAndUpdate(id, datos, {
        returnDocument: 'after',
        runValidators: true
    });
}

export async function eliminarHorario(id) {
    const eliminado = await Horarios.findByIdAndDelete(id);
    return eliminado !== null;
}
