"use client";

import { useState } from "react";
import type { Vaga } from "@/types/vaga";
import { Button } from "@/components/ui/button";
import { tryApiDelete } from "@/lib/try-api";
import VagaEditDrawer from "./VagaEditDrawer";

export default function VagaTable({
  data,
  onChanged,
}: {
  data: Vaga[];
  onChanged: () => void;
}) {
  const [editing, setEditing] = useState<Vaga | null>(null);
  const [open, setOpen] = useState(false);

  const onEdit = (row: Vaga) => {
    setEditing(row);
    setOpen(true);
  };

  const onDelete = async (id: number) => {
    const ok = await tryApiDelete(`/spots/${id}`, "Vaga excluida!");
    if (ok) onChanged();
  };

  return (
    <>
      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="p-2 text-left">Codigo</th>
              <th className="p-2 text-center">Ativa</th>
              <th className="p-2 text-right">Acoes</th>
            </tr>
          </thead>
          <tbody>
            {data.map((v) => (
              <tr key={v.id} className="border-t">
                <td className="p-2">{v.label}</td>
                <td className="p-2 text-center">{v.active ? "Sim" : "Nao"}</td>
                <td className="p-2">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(v)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => onDelete(v.id)}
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
                  colSpan={3}
                  className="p-4 text-center text-muted-foreground"
                >
                  Nenhum registro encontrado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <VagaEditDrawer
        open={open}
        onOpenChange={setOpen}
        initial={editing}
        onSaved={onChanged}
      />
    </>
  );
}
