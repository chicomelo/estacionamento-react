import { z } from "zod";

export const carroSchema = z.object({
  model: z.string().min(2, "Informe o modelo"),
  color: z.string().min(2, "Informe a cor"),
  plate: z.string().min(5, "Informe a placa"),
});

export type CarroFormData = z.infer<typeof carroSchema>;
