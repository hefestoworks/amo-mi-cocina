
import { Router } from 'express';
import { getProductsHandler, getProductHandler } from './product.controller';

const router:Router = Router();

// GET /api/v1/products - Obtener todos los productos
router.get('/', getProductsHandler);

// GET /api/v1/products/:slug - Obtener un producto por su slug
router.get('/:slug', getProductHandler);

export default router;