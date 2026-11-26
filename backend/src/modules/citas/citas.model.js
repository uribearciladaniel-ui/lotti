import mongoose from 'mongoose';

const citaSchema = new mongoose.Schema({
    cliente_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Clientes',
        required: true
    },
    servicio_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Servicios',
        required: true
    },
    fecha: {
        type: String,
        required: true,
        trim: true
    },
    hora: {
        type: String,
        required: true,
        trim: true
    }
},
    {
        timestamps: { createdAt: 'createdat', updatedAt: 'updatedat' },
        versionKey: false
    }
);

citaSchema.index({ fecha: 1, hora: 1 }, { unique: true });

export default mongoose.model('Citas', citaSchema, 'citas');
