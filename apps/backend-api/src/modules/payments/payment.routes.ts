
import { Router } from 'express';
// import * as paymentsController from './payments.controller';

const paymentsRouter: Router = Router();

// Ruta temporal para evitar errores
paymentsRouter.get('/', (req, res) => {
  res.json({ message: 'Payments router - En construcción' });
});

// TODO: Implementar rutas de pagos
// paymentsRouter.post('/create-payment', paymentsController.createPayment);
// paymentsRouter.post('/webhook', paymentsController.handleWebhook);
// paymentsRouter.get('/:paymentId', paymentsController.getPaymentStatus);

export default paymentsRouter;