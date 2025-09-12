
import prisma from '../../lib/prisma';

export const getAllProducts = () => {
  return prisma.product.findMany();
};

export const getProductBySlug = (slug: string) => {
  return prisma.product.findUnique({
    where: { slug },
  });
};