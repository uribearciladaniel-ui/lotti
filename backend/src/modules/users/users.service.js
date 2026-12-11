import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from './users.model.js';

export async function getUserByEmail(email) {
    return User.findOne({ email: email.trim().toLowerCase() });
}

export async function createUser(data) {
    const password = await bcrypt.hash(data.password, 10);
    const user = await User.create({
        name: data.name,
        email: data.email,
        password
    });
    return { _id: user._id, name: user.name, email: user.email };
}

export async function checkPassword(password, hash) {
    return bcrypt.compare(password, hash);
}

export function generateToken(user) {
    return jwt.sign(
        { id: user._id, email: user.email, role: 'admin' },
        process.env.JWT_SECRET,
        { expiresIn: '8h' }
    );
}

export function generateClientToken(client) {
    return jwt.sign(
        { id: client._id, role: 'client' },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
    );
}

export function verifyToken(token) {
    return jwt.verify(token, process.env.JWT_SECRET);
}
