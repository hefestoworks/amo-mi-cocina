import { Router } from 'express';
// import * as userController from './user.controller';

const usersRouter: Router = Router();

// Ruta temporal para evitar errores
usersRouter.get('/', (req, res) => {
  res.json({ message: 'Users router - En construcción' });
});

// TODO: Implementar rutas de usuarios
// usersRouter.get('/profile', userController.getUserProfile);
// usersRouter.put('/profile', userController.updateUserProfile);
// usersRouter.get('/addresses', userController.getUserAddresses);
// usersRouter.post('/addresses', userController.createUserAddress);

export default usersRouter;