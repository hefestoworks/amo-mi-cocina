import { Router } from 'express';
// import * as productController from './product.controller';

const productsRouter: Router = Router();

// Ruta temporal para evitar errores
productsRouter.get('/', (req, res) => {
  res.json({ message: 'Products router - En construcción' });
});

// TODO: Implementar rutas de productos
// productsRouter.get('/', productController.getAllProducts);
// productsRouter.get('/:id', productController.getProductById);
// productsRouter.post('/', productController.createProduct);
// productsRouter.put('/:id', productController.updateProduct);
// productsRouter.delete('/:id', productController.deleteProduct);

export default productsRouter;