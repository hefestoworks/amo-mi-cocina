// /src/modules/auth/auth.controller.ts

import { Request, Response } from 'express';
import * as authService from './auth.service';

export const register = async (req: Request, res: Response) => {
  try {
    const { email, name, password } = req.body;

    // Validación simple
    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Todos los campos son requeridos' });
    }

    const newUser = await authService.registerNewUser({ email, name, password });

    // Excluir la contraseña del usuario antes de enviarlo en la respuesta
    const { password: _, ...userWithoutPassword } = newUser;

    res.status(201).json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ message: 'Error al registrar el usuario', error });
  }
};

/* export const login = async (req: Request, res: Response) => {
    try {   
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email y contraseña son requeridos' });
        }   
        const { user, token } = await authService.authenticateUser(email, password);
        // Excluir la contraseña del usuario antes de enviarlo en la respuesta
        const { password: _, ...userWithoutPassword } = user;
        res.status(200).json({ user: userWithoutPassword, token });
    } catch (error) {
        res.status(401).json({ message: 'Credenciales inválidas', error });
    }   
};

export const refreshToken = async (req: Request, res: Response) => {
    try {
        const { token } = req.body;
        if (!token) {
            return res.status(400).json({ message: 'Token es requerido' });
        }
        const newToken = await authService.refreshAuthToken(token);
        res.status(200).json({ token: newToken });
    } catch (error) {
        res.status(401).json({ message: 'Token inválido o expirado', error });
    }
};

export const logout = async (req: Request, res: Response) => {
    try {
        const { token } = req.body;
        if (!token) {
            return res.status(400).json({ message: 'Token es requerido' });
        }
        await authService.invalidateAuthToken(token);
        res.status(200).json({ message: 'Logout exitoso' });
    } catch (error) {
        res.status(500).json({ message: 'Error al hacer logout', error });
    }
};*/

// Puedes agregar más controladores relacionados con la autenticación aquí

