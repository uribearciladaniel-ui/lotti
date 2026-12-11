import mongoose from 'mongoose';
import { connectDB } from '../config/database.js';
import * as usersService from '../modules/users/users.service.js';

const [name, email, password] = process.argv.slice(2);

if (!name || !email || !password || password.length < 6) {
    console.error('Usage: npm run create-admin -- "Name" email@example.com password (at least 6 characters)');
    process.exit(1);
}

try {
    await connectDB();

    if (await usersService.getUserByEmail(email)) {
        console.error(`A user with the email ${email} already exists`);
        process.exitCode = 1;
    } else {
        const user = await usersService.createUser({ name, email, password });
        console.log(`Admin created: ${user.name} (${user.email})`);
    }
} catch (error) {
    console.error('Error creating the admin:', error);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
