import { prisma } from "../prisma/prisma";
import { AppError } from "../errors/AppError";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

interface CreateUserInput {
  name: string;
  email: string;
  password: string;
}

interface AuthResult {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
  };
}

export class UserService {
  async create({ name, email, password }: CreateUserInput) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError("E-mail já está em uso", 409);
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashed },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  }

  async authenticate(email: string, password: string): Promise<AuthResult> {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new AppError("Credenciais inválidas", 401);
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      throw new AppError("Credenciais inválidas", 401);
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new AppError("JWT_SECRET não configurado", 500);
    }

    const token = jwt.sign({ sub: user.id }, secret, { expiresIn: "1d" });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }
}
