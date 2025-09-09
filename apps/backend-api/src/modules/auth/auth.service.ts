// /src/modules/auth/auth.service.ts

import { PrismaClient } from '@prisma/client';


const prisma = new PrismaClient();

export const registerNewUser = async (userData) => {
  // 1. Hashear la contraseña
  //const hashedPassword = await bcrypt.hash(userData.password, 10);

  // 2. Guardar el usuario en la base de datos usando Prisma
  const user = await prisma.user.create({
    data: {
      name: userData.name,
      email: userData.email,
     // password: hashedPassword,
    },
  });

  return user;
};