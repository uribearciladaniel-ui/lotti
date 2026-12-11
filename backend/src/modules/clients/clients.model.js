import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 200
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        unique: true
    }
},
    {
        timestamps: true,
        versionKey: false
    }
);

// The collection keeps its original name so existing data stays available
export default mongoose.model('Client', clientSchema, 'clientes');
