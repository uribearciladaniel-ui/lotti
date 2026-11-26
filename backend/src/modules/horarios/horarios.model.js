import mongoose from 'mongoose';

const horarioSchema = new mongoose.Schema({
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

horarioSchema.index({ fecha: 1, hora: 1 }, { unique: true });

export default mongoose.model('Horarios', horarioSchema, 'horarios');
