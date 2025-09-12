export type Product = {
  id: string | number;
  name: string;
  line: string;
  slug: string; // Para las URLs amigables, ej: /products/juego-cuchillos-jumbo
  priceUSD: number;
  imageUrl: string;
  description: string;
  // Añadiremos más campos a futuro (descripción, stock, etc.)
};

export type CartItem = {
  productId: string | number;
  quantity: number;
  // ... otros datos que necesites en el carrito
};