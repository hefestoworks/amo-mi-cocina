
import Link from 'next/link';
import Image from 'next/image';

export function HeroSection() {
    return (
        <section className="relative bg-cover bg-center bg-no-repeat h-[60vh] min-h-[400px] flex items-center text-white rounded-lg overflow-hidden">
            {/* Imagen de fondo */}
            <Image
                src="/images/hero-background.jpg" // Asegúrate de que esta ruta sea correcta
                alt="Fondo de la sección Hero con utensilios de cocina"
                layout="fill" // Hace que la imagen llene el contenedor padre
                objectFit="cover" // Cubre el área manteniendo el aspecto
                quality={80} // Calidad de la imagen (0-100)
                className="absolute inset-0 z-0" // Asegura que esté en el fondo y se posicione correctamente
            />

            {/* Overlay oscuro para mejorar la legibilidad del texto */}
            <div className="absolute inset-0 z-10 bg-black opacity-50"></div>

            {/* Contenido de texto */}
            <div className="container relative z-20 px-4 mx-auto text-center sm:px-6 lg:px-8">
                <h1 className="mb-4 text-4xl font-extrabold leading-tight md:text-6xl">
                    La Pasión por la Cocina Empieza Aquí
                </h1>
                <p className="max-w-2xl mx-auto mb-8 text-lg text-gray-200 md:text-xl">
                    Descubre nuestra colección de utensilios, sartenes y accesorios de alta calidad diseñados para inspirar al chef que llevas dentro.
                </p>
                <Link
                    href="/productos"
                    className="px-8 py-3 text-lg font-bold text-white transition duration-300 ease-in-out transform rounded-full bg-amber-500 hover:bg-amber-600 hover:scale-105"
                >
                    Ver Productos
                </Link>
            </div>
        </section>
    );
}