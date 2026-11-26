import mongoose from 'mongoose';

const clienteSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 200
    },
    telefono: {
        type: String,
        required: true,
        trim: true
    },
    correo: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        unique: true
    }
},
    {
        timestamps: { createdAt: 'createdat', updatedAt: 'updatedat' },
        versionKey: false
    }
);

export default mongoose.model('Clientes', clienteSchema, 'clientes');
