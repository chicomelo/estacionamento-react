import { Request, Response } from "express";
import { z } from "zod";
import { UserService } from "../services/UserService";

const userService = new UserService();

export class AuthController {
  async register(req: Request, res: Response) {
    const schema = z.object({
      name: z.string().min(2),
      email: z.string().email(),
      password: z.string().min(6),
    });

    const data = schema.parse(req.body);
    const user = await userService.create(data);
    return res.status(201).json(user);
  }

  async login(req: Request, res: Response) {
    const schema = z.object({
      email: z.string().email(),
      password: z.string().min(6),
    });

    const { email, password } = schema.parse(req.body);
    const auth = await userService.authenticate(email, password);
    return res.json(auth);
  }
}
