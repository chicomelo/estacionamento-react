import { z } from "zod";

export const alocacaoSchema = z.object({
  vehicleId: z.number().int().positive("Selecione um veiculo"),
  parkingSpotId: z.number().int().positive("Selecione uma vaga"),
});

export type AlocacaoFormData = z.infer<typeof alocacaoSchema>;
