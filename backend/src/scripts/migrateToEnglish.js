// One-time migration: renames the Spanish field names in the existing MongoDB data to English.
// Collections keep their names, so no data is moved or lost. Safe to run more than once.
// Usage: npm run migrate
import mongoose from 'mongoose';
import { connectDB } from '../config/database.js';
import Service from '../modules/services/services.model.js';
import Client from '../modules/clients/clients.model.js';
import Slot from '../modules/slots/slots.model.js';
import Appointment from '../modules/appointments/appointments.model.js';
import User from '../modules/users/users.model.js';

const timestamps = { createdat: 'createdAt', updatedat: 'updatedAt' };

const migrations = [
    { model: Service, renames: { nombre: 'name', descripcion: 'description', duracion: 'duration', precio: 'price', ...timestamps } },
    { model: Client, renames: { nombre: 'name', telefono: 'phone', correo: 'email', ...timestamps } },
    { model: Slot, renames: { fecha: 'date', hora: 'time', ...timestamps } },
    { model: Appointment, renames: { cliente_id: 'client_id', servicio_id: 'service_id', fecha: 'date', hora: 'time', ...timestamps } },
    { model: User, renames: { nombre: 'name', ...timestamps } }
];

try {
    await connectDB();

    for (const { model, renames } of migrations) {
        const collection = model.collection;
        const oldFields = Object.keys(renames);

        // 1. Drop indexes on the old fields first. Otherwise unique indexes such as
        //    { fecha, hora } would see every renamed document as a duplicate null value.
        const indexes = await collection.indexes().catch(() => []);
        for (const index of indexes) {
            if (Object.keys(index.key).some((field) => oldFields.includes(field))) {
                await collection.dropIndex(index.name);
                console.log(`${collection.collectionName}: dropped old index ${index.name}`);
            }
        }

        // 2. Rename the fields, one at a time so documents that are already migrated are skipped
        for (const [oldField, newField] of Object.entries(renames)) {
            const result = await collection.updateMany(
                { [oldField]: { $exists: true } },
                { $rename: { [oldField]: newField } }
            );
            if (result.modifiedCount > 0) {
                console.log(`${collection.collectionName}: ${oldField} -> ${newField} (${result.modifiedCount} documents)`);
            }
        }

        // 3. Create the indexes defined in the English schema
        await model.syncIndexes();
    }

    console.log('Migration finished');
} catch (error) {
    console.error('Migration failed:', error);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
