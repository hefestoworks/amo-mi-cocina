
import Link from 'next/link';
import { Facebook, Instagram, Twitter } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-12 text-white bg-gray-800">
      <div className="container px-4 py-8 mx-auto sm:px-6 lg:px-8">
        {/* Sección superior del footer con rejilla */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          
          {/* Columna 1: Logo y descripción */}
          <div>
            <h2 className="mb-2 text-2xl font-bold">Amo mi Cocina</h2>
            <p className="text-gray-400">
              Tu tienda de confianza para los mejores artículos de cocina. Calidad y pasión en cada producto.
            </p>
          </div>

          {/* Columna 2: Enlaces Rápidos */}
          <div>
            <h3 className="mb-4 text-lg font-semibold">Enlaces Rápidos</h3>
            <ul className="space-y-2">
              <li><Link href="/productos" className="text-gray-400 hover:text-white">Productos</Link></li>
              <li><Link href="/ofertas" className="text-gray-400 hover:text-white">Ofertas</Link></li>
              <li><Link href="/nosotros" className="text-gray-400 hover:text-white">Sobre Nosotros</Link></li>
              <li><Link href="/contacto" className="text-gray-400 hover:text-white">Contacto</Link></li>
            </ul>
          </div>

          {/* Columna 3: Legal */}
          <div>
            <h3 className="mb-4 text-lg font-semibold">Legal</h3>
            <ul className="space-y-2">
              <li><Link href="/terminos" className="text-gray-400 hover:text-white">Términos y Condiciones</Link></li>
              <li><Link href="/privacidad" className="text-gray-400 hover:text-white">Política de Privacidad</Link></li>
            </ul>
          </div>
          
          {/* Columna 4: Redes Sociales */}
          <div>
            <h3 className="mb-4 text-lg font-semibold">Síguenos</h3>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white"><Facebook size={24} /></a>
              <a href="#" className="text-gray-400 hover:text-white"><Instagram size={24} /></a>
              <a href="#" className="text-gray-400 hover:text-white"><Twitter size={24} /></a>
            </div>
          </div>

        </div>

        {/* Sección inferior del footer */}
        <div className="pt-6 mt-8 text-center text-gray-500 border-t border-gray-700">
          <p>&copy; {new Date().getFullYear()} AmoMiCocina. Todos los derechos reservados.</p>
        </div>

      </div>
    </footer>
  );
}