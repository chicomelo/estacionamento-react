import { useEffect, useState } from "react";
import { tryApiFetch } from "@/lib/try-api";
import type { Carro } from "@/types/carro";
import CarroForm from "@/components/carros/CarroForm";
import CarroTable from "@/components/carros/CarroTable";

export default function CarrosPage() {
  const [carros, setCarros] = useState<Carro[]>([]);

  const load = async () => setCarros((await tryApiFetch<Carro[]>("/vehicles")) ?? []);

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Carros</h1>
      </div>

      <CarroForm onCreated={load} />
      <CarroTable data={carros} onChanged={load} />
    </div>
  );
}
