
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';

// Definimos los tipos de las props que el componente recibirá
type ProductCardProps = {
  imageUrl: string;
  title: string;
  price: string | number;
  slug: string; // El "slug" es la parte de la URL amigable para el producto
};

export function ProductCard({ imageUrl, title, price, slug }: ProductCardProps) {
  return (
    <div className="overflow-hidden transition-shadow duration-300 border border-gray-200 rounded-lg shadow-sm hover:shadow-lg group">
      <Link href={`/productos/${slug}`}>
        <div className="relative w-full h-64 bg-gray-100">
          <Image
            src={imageUrl}
            alt={title}
            layout="fill"
            objectFit="cover"
            className="transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      </Link>
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 truncate">
          <Link href={`/productos/${slug}`} className="hover:text-amber-600">
            {title}
          </Link>
        </h3>
        <p className="mt-2 text-xl font-bold text-gray-900">
            {price.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
        </p>
        <button className="flex items-center justify-center w-full px-4 py-2 mt-4 text-white transition-colors duration-300 bg-gray-800 rounded-md hover:bg-amber-500">
          <ShoppingCart className="w-5 h-5 mr-2" />
          Agregar al Carrito
        </button>
      </div>
    </div>
  );
}