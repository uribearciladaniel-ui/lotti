import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
    client_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Client',
        required: true
    },
    service_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service',
        required: true
    },
    date: {
        type: String,
        required: true,
        trim: true
    },
    time: {
        type: String,
        required: true,
        trim: true
    }
},
    {
        timestamps: true,
        versionKey: false
    }
);

// Two appointments can never share the same date and time
appointmentSchema.index({ date: 1, time: 1 }, { unique: true });

// The collection keeps its original name so existing data stays available
export default mongoose.model('Appointment', appointmentSchema, 'citas');
