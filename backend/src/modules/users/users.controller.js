import * as usersService from './users.service.js';
import { respond } from '../../utils/response.js';

export async function login(req, res) {
    try {
        const { email, password } = req.body ?? {};
        if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
            return respond(res, 400, 'Email and password are required');
        }

        const user = await usersService.getUserByEmail(email);
        if (!user || !await usersService.checkPassword(password, user.password)) {
            return respond(res, 401, 'Incorrect email or password');
        }

        respond(res, 200, 'Signed in successfully', {
            token: usersService.generateToken(user),
            user: { _id: user._id, name: user.name, email: user.email }
        });
    } catch (error) {
        console.error('Error signing in:', error);
        respond(res, 500, 'Error signing in');
    }
}
