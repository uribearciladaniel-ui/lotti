import Servicios from './servicios.model.js';
import Citas from '../citas/citas.model.js';

export async function listadoServicios() {
    return Servicios.find().sort({ nombre: 1 });
}

export async function obtenerServicioPorId(id) {
    return Servicios.findById(id);
}

export async function crearServicio(datos) {
    return Servicios.create(datos);
}

export async function actualizarServicio(id, datos) {
    return Servicios.findByIdAndUpdate(id, datos, {
        returnDocument: 'after',
        runValidators: true
    });
}

export async function tieneCitas(id) {
    return Boolean(await Citas.exists({ servicio_id: id }));
}

export async function eliminarServicio(id) {
    const eliminado = await Servicios.findByIdAndDelete(id);
    return eliminado !== null;
}
