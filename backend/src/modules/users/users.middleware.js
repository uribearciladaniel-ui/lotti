import * as usersService from './users.service.js';
import { respond } from '../../utils/response.js';

// Returns the token payload, null when there is no token, or undefined when it is invalid
function readToken(req) {
    const header = req.headers.authorization ?? '';
    const [type, token] = header.split(' ');
    if (type !== 'Bearer' || !token) {
        return null;
    }
    try {
        const payload = usersService.verifyToken(token);
        // Older tokens without a role are treated as expired
        return payload.role ? payload : undefined;
    } catch {
        return undefined;
    }
}

function requireRoles(roles) {
    return (req, res, next) => {
        const user = readToken(req);
        if (user === null) {
            return respond(res, 401, 'Please sign in');
        }
        if (user === undefined) {
            return respond(res, 401, 'Your session is invalid or has expired');
        }
        if (!roles.includes(user.role)) {
            return respond(res, 403, 'You do not have permission to do this');
        }
        req.user = user;
        next();
    };
}

// Admin only
export const requireAdmin = requireRoles(['admin']);

// The admin or a registered client (controllers limit clients to their own data)
export const requireSession = requireRoles(['admin', 'client']);

export function isAdmin(req) {
    return req.user?.role === 'admin';
}
