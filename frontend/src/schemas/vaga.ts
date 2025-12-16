import { z } from "zod";

export const vagaSchema = z.object({
  label: z.string().min(1, "Informe o codigo"),
  active: z.boolean(),
});

export type VagaFormData = z.infer<typeof vagaSchema>;
