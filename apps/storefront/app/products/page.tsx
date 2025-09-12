
import { ProductCard } from "@/components/ui/ProductCard";
import { getAllProducts } from "@/services/product.service";

export default async function ProductsPage() {
  const products = await getAllProducts();
  return (
    <div className="container px-4 mx-auto sm:px-6 lg:px-8">
      <h1 className="my-8 text-4xl font-bold text-center">
        Nuestros Productos
      </h1>
      
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product.slug}
            title={product.name}
            price={product.priceUSD}
            slug={product.slug}
            imageUrl={product.imageUrl}
          />
        ))}
      </div>
    </div>
  );
}