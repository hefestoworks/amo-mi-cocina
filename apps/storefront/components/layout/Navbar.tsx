
import Link from 'next/link';
import { ShoppingCart, User, Search } from 'lucide-react';

export function Navbar() {
  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="container px-4 mx-auto sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Sección Izquierda: Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="text-2xl font-bold text-gray-800 hover:text-gray-900">
              Amo mi Cocina
            </Link>
          </div>

          {/* Sección Central: Enlaces de Navegación (visible en pantallas grandes) */}
          <nav className="hidden md:flex md:items-center md:space-x-8">
            <Link href="/productos" className="font-medium text-gray-600 hover:text-gray-900">
              Productos
            </Link>
            <Link href="/ofertas" className="font-medium text-gray-600 hover:text-gray-900">
              Ofertas
            </Link>
            <Link href="/nosotros" className="font-medium text-gray-600 hover:text-gray-900">
              Nosotros
            </Link>
          </nav>

          {/* Sección Derecha: Iconos y Buscador */}
          <div className="flex items-center space-x-4">
            <button className="text-gray-600 hover:text-gray-900">
              <Search className="w-6 h-6" />
            </button>
            <Link href="/cuenta" className="text-gray-600 hover:text-gray-900">
              <User className="w-6 h-6" />
            </Link>
            <Link href="/carrito" className="relative text-gray-600 hover:text-gray-900">
              <ShoppingCart className="w-6 h-6" />
              {/* Badge para el contador del carrito */}
              <span className="absolute flex items-center justify-center w-5 h-5 text-xs text-white bg-red-500 rounded-full -top-2 -right-2">
                3
              </span>
            </Link>
          </div>

        </div>
      </div>
    </header>
  );
}