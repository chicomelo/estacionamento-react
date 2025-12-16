import { useEffect, useState } from "react";
import { tryApiFetch } from "@/lib/try-api";
import type { Alocacao } from "@/types/alocacao";
import type { Carro } from "@/types/carro";
import type { Vaga } from "@/types/vaga";
import AlocacoesForm from "@/components/alocacoes/AlocacoesForm";
import AlocacaoTable from "@/components/alocacoes/AlocacaoTable";

export default function AlocacoesPage() {
  const [alocacoes, setAlocacoes] = useState<Alocacao[]>([]);
  const [veiculos, setVeiculos] = useState<Carro[]>([]);
  const [vagas, setVagas] = useState<Vaga[]>([]);

  const load = async () => {
    const [a, v, s] = await Promise.all([
      tryApiFetch<Alocacao[]>("/assignments"),
      tryApiFetch<Carro[]>("/vehicles"),
      tryApiFetch<Vaga[]>("/spots"),
    ]);
    setAlocacoes(a ?? []);
    setVeiculos(v ?? []);
    setVagas(s ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const allocatedVehicleIds = new Set(alocacoes.map((a) => a.vehicleId));
  const allocatedSpotIds = new Set(alocacoes.map((a) => a.parkingSpotId));

  const availableVehicles = veiculos.filter((v) => !allocatedVehicleIds.has(v.id));
  const availableSpots = vagas.filter(
    (s) => s.active && !allocatedSpotIds.has(s.id)
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Alocações</h1>
      </div>

      <AlocacoesForm vehicles={availableVehicles} spots={availableSpots} onCreated={load} />
      <AlocacaoTable data={alocacoes} onChanged={load} />
    </div>
  );
}
