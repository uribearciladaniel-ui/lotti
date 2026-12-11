import { Router } from 'express';
import { login } from './users.controller.js';

const router = Router();

router.post('/login', login);

export default router;
