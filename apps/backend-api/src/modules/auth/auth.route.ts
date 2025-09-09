import {Router} from 'express';
import * as authController from './auth.controller';

export const authRouter = Router();

//authRouter.post('/login', authController.login);
authRouter.post('/register', authController.register);
//authRouter.post('/refresh-token', authController.refreshToken);
//authRouter.post('/logout', authController.logout);

// Puedes agregar más rutas relacionadas con la autenticación aquí
export default authRouter;