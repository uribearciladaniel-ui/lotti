import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 200
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    duration: {
        type: Number,
        required: true,
        min: 1
    },
    price: {
        type: Number,
        required: true,
        min: 0
    }
},
    {
        timestamps: true,
        versionKey: false
    }
);

// The collection keeps its original name so existing data stays available
export default mongoose.model('Service', serviceSchema, 'servicios');
