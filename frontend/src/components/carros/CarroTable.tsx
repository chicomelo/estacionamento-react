"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { tryApiDelete } from "@/lib/try-api";
import type { Carro } from "@/types/carro";
import CarroEditDrawer from "./CarroEditDrawer";

export default function CarroTable({
  data,
  onChanged,
}: {
  data: Carro[];
  onChanged: () => void;
}) {
  const [editing, setEditing] = useState<Carro | null>(null);
  const [open, setOpen] = useState(false);

  const onEdit = (row: Carro) => {
    setEditing(row);
    setOpen(true);
  };

  const onDelete = async (id: number) => {
    const ok = await tryApiDelete(`/vehicles/${id}`, "Carro excluido!");
    if (ok) onChanged();
  };

  return (
    <>
      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="p-2 text-left">Modelo</th>
              <th className="p-2 text-left">Cor</th>
              <th className="p-2 text-left">Placa</th>
              <th className="p-2 text-right">Acoes</th>
            </tr>
          </thead>
          <tbody>
            {data.map((car) => (
              <tr key={car.id} className="border-t">
                <td className="p-2">{car.model}</td>
                <td className="p-2">{car.color}</td>
                <td className="p-2">{car.plate}</td>
                <td className="p-2">
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => onEdit(car)}>
                      Editar
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => onDelete(car.id)}
                    >
                      Excluir
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="p-4 text-center text-muted-foreground"
                >
                  Nenhum registro encontrado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <CarroEditDrawer
        open={open}
        onOpenChange={setOpen}
        initial={editing}
        onSaved={onChanged}
      />
    </>
  );
}
