import Clientes from './clientes.model.js';
import Citas from '../citas/citas.model.js';

export async function listadoClientes() {
    return Clientes.find().sort({ nombre: 1 });
}

export async function obtenerClientePorId(id) {
    return Clientes.findById(id);
}

export async function obtenerClientePorCorreo(correo) {
    return Clientes.findOne({ correo: correo.trim().toLowerCase() });
}

export async function existeCorreo(correo, idExcluido) {
    const filtro = { correo: correo.trim().toLowerCase() };
    if (idExcluido) {
        filtro._id = { $ne: idExcluido };
    }
    return Boolean(await Clientes.exists(filtro));
}

export async function crearCliente(datos) {
    return Clientes.create(datos);
}

export async function actualizarCliente(id, datos) {
    return Clientes.findByIdAndUpdate(id, datos, {
        returnDocument: 'after',
        runValidators: true
    });
}

export async function tieneCitas(id) {
    return Boolean(await Citas.exists({ cliente_id: id }));
}

export async function eliminarCliente(id) {
    const eliminado = await Clientes.findByIdAndDelete(id);
    return eliminado !== null;
}
