import { z } from "zod";

export const signupSchema = z
  .object({
    name: z.string().min(2, "Informe um nome com pelo menos 2 caracteres"),
    email: z.string().email("Informe um e-mail valido"),
    password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
    confirmPassword: z.string().min(6, "Confirme a senha"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas nao coincidem",
  });

export type SignupFormData = z.infer<typeof signupSchema>;
