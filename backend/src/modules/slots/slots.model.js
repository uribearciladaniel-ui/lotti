import mongoose from 'mongoose';

const slotSchema = new mongoose.Schema({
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

slotSchema.index({ date: 1, time: 1 }, { unique: true });

// The collection keeps its original name so existing data stays available
export default mongoose.model('Slot', slotSchema, 'horarios');
