import mongoose from 'mongoose';

const servicioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 200
    },
    descripcion: {
        type: String,
        required: true,
        trim: true
    },
    duracion: {
        type: Number,
        required: true,
        min: 1
    },
    precio: {
        type: Number,
        required: true,
        min: 0
    }
},
    {
        timestamps: { createdAt: 'createdat', updatedAt: 'updatedat' },
        versionKey: false
    }
);

export default mongoose.model('Servicios', servicioSchema, 'servicios');
