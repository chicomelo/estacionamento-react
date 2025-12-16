"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { alocacaoSchema, type AlocacaoFormData } from "@/schemas/alocacao";
import { tryApiPost } from "@/lib/try-api";
import { Button } from "@/components/ui/button";
import type { Carro } from "@/types/carro";
import type { Vaga } from "@/types/vaga";

type Props = {
  vehicles: Carro[];
  spots: Vaga[];
  onCreated: () => void;
};

export default function AlocacoesForm({ vehicles, spots, onCreated }: Props) {
  const { register, handleSubmit, reset, formState } =
    useForm<AlocacaoFormData>({
      resolver: zodResolver(alocacaoSchema),
      defaultValues: { vehicleId: 0, parkingSpotId: 0 },
    });

  const onSubmit = async (values: AlocacaoFormData) => {
    const ok = await tryApiPost(
      "/assignments",
      {
        vehicleId: Number(values.vehicleId),
        parkingSpotId: Number(values.parkingSpotId),
      },
      "Alocacao criada!"
    );
    if (ok) {
      reset({ vehicleId: 0, parkingSpotId: 0 });
      onCreated();
    }
  };

  return (
    <div className="rounded-lg border p-4">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-wrap items-end gap-4"
      >
        <label className="flex flex-col gap-1 w-64 text-sm">
          <span>Veículo</span>
          <select
            className="border rounded px-2 py-2 bg-background"
            {...register("vehicleId", { valueAsNumber: true })}
          >
            <option value={0}>Selecione</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.plate} - {v.model} ({v.color})
              </option>
            ))}
          </select>
          {formState.errors.vehicleId && (
            <span className="text-destructive text-xs">
              {formState.errors.vehicleId.message}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-1 w-52 text-sm">
          <span>Vaga</span>
          <select
            className="border rounded px-2 py-2 bg-background"
            {...register("parkingSpotId", { valueAsNumber: true })}
          >
            <option value={0}>Selecione</option>
            {spots.map((s) => (
              <option key={s.id} value={s.id} disabled={!s.active}>
                {s.label} {!s.active ? "(inativa)" : ""}
              </option>
            ))}
          </select>
          {formState.errors.parkingSpotId && (
            <span className="text-destructive text-xs">
              {formState.errors.parkingSpotId.message}
            </span>
          )}
        </label>

        <Button type="submit">Alocar</Button>
      </form>
    </div>
  );
}
