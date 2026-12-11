import mongoose from 'mongoose';

const usuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 200
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    }
},
    {
        timestamps: { createdAt: 'createdat', updatedAt: 'updatedat' },
        versionKey: false
    }
);

export default mongoose.model('Usuarios', usuarioSchema, 'usuarios');
