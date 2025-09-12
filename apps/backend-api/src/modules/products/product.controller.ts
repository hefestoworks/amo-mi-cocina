
import { Request, Response } from 'express';
import { getAllProducts, getProductBySlug } from './product.service';

export const getProductsHandler = async (req: Request, res: Response) => {
  try {
    const products = await getAllProducts();
    return res.status(200).json(products);
  } catch (error) {
    // Es una buena práctica añadir un manejo de errores básico
    return res.status(500).json({ message: 'Error fetching products' });
  }
};

export const getProductHandler = async (req: Request, res: Response) => {
  const { slug } = req.params;

  // 1. Verificamos que el slug no esté vacío o sea indefinido
  if (!slug) {
    return res.status(400).json({ message: 'Product slug is required' });
  }

  try {
    // 2. Ahora TypeScript sabe que slug es un string
    const product = await getProductBySlug(slug);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    return res.status(200).json(product);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching product' });
  }
};