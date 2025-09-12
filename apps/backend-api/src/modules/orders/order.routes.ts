
import { Router } from 'express';
// import * as orderController from './order.controller';

const ordersRouter: Router = Router();

// Ruta temporal para evitar errores
ordersRouter.get('/', (req, res) => {
  res.json({ message: 'Orders router - En construcción' });
});

// TODO: Implementar rutas de órdenes
// ordersRouter.get('/', orderController.getAllOrders);
// ordersRouter.get('/:id', orderController.getOrderById);
// ordersRouter.post('/', orderController.createOrder);
// ordersRouter.put('/:id/status', orderController.updateOrderStatus);

export default ordersRouter;