import { ProductCard } from "@/components/ui/ProductCard";
import { HeroSection } from "@/components/home/HeroSection";
import { products } from "@/libs/data";

export default function HomePage() {

  const featuredProducts = products;

  return (
    <div>
      <HeroSection />
      <section className="py-12">
      <div className="container px-4 mx-auto sm:px-6 lg:px-8">
        <h2 className="mb-8 text-3xl font-bold text-center">Productos Destacados</h2>
       <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.slug}
                title={product.title}
                price={product.price}
                slug={product.slug}
                imageUrl={product.imageUrl}
              />
            ))}
          </div>
      </div>
      </section>
    </div>
  );
}