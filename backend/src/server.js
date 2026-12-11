import app from './app.js';
import { connectDB } from './config/database.js';

const PORT = Number(process.env.PORT);
const HOST = process.env.HOST;
const APP_NAME = process.env.APP_NAME;

async function startServer() {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'change-this-secret') {
        console.error('Set your own JWT_SECRET in the .env file before starting the server');
        process.exit(1);
    }

    try {
        await connectDB();
        console.log('MongoDB connected successfully');

        app.listen(PORT, HOST, () => {
            console.log(`${APP_NAME} is running on http://${HOST}:${PORT}`);
        });
    } catch (error) {
        console.error('Unable to connect to MongoDB:', error);
        process.exit(1);
    }
}

startServer();
