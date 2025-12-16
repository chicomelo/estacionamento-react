import { useEffect, useState } from "react";
import { tryApiFetch } from "@/lib/try-api";
import type { Vaga } from "@/types/vaga";
import VagaForm from "@/components/vagas/VagaForm";
import VagaTable from "@/components/vagas/VagaTable";

export default function VagasPage() {
  const [vagas, setVagas] = useState<Vaga[]>([]);
  const load = async () =>
    setVagas((await tryApiFetch<Vaga[]>("/spots")) ?? []);

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Vagas</h1>
      </div>

      <VagaForm onCreated={load} />
      <VagaTable data={vagas} onChanged={load} />
    </div>
  );
}
