
import { products } from "@/libs/data";
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ShoppingCart } from 'lucide-react';

// Esta función recibe los "params" de la URL. En nuestro caso, el "slug".
export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const { slug } = params;

  console.log("Slug desde la URL:", slug);
  console.log("Productos disponibles:", products.map(p => p.slug));

  // Buscamos el producto en nuestros datos usando el slug de la URL
  const product = products.find((p) => p.slug === slug);

  // Si no se encuentra ningún producto con ese slug, mostramos una página 404
  if (!product) {
    notFound();
  }

  return (
    <div className="container px-4 py-8 mx-auto sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        
        {/* Columna Izquierda: Imagen del Producto */}
        <div className="relative w-full overflow-hidden rounded-lg h-96">
          <Image
            src={product.imageUrl}
            alt={product.title}
            layout="fill"
            objectFit="cover"
          />
        </div>

        {/* Columna Derecha: Detalles del Producto */}
        <div className="flex flex-col">
          <h1 className="text-4xl font-bold text-gray-900">{product.title}</h1>
          
          <p className="my-4 text-3xl font-semibold text-gray-800">
            {product.price.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
          </p>
          
          <p className="leading-relaxed text-gray-600">
            {product.description}
          </p>

          <div className="mt-8">
            <button className="flex items-center justify-center w-full px-8 py-3 text-lg font-bold text-white transition duration-300 rounded-md bg-amber-500 hover:bg-amber-600">
              <ShoppingCart className="w-6 h-6 mr-3" />
              Agregar al Carrito
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}