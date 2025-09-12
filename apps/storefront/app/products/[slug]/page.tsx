
import { getProductBySlug } from "@/services/product.service";
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ShoppingCart } from 'lucide-react';

export default async function ProductDetailPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <div className="container px-4 py-8 mx-auto sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        
        <div className="relative w-full overflow-hidden rounded-lg h-96">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover"
          />
        </div>

        <div className="flex flex-col">
          <h1 className="text-4xl font-bold text-gray-900">{product.name}</h1>
          <p className="my-4 text-3xl font-semibold text-gray-800">
            {product.priceUSD.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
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