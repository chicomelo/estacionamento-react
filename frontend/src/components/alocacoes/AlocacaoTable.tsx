"use client";

import { useMemo, useState } from "react";
import { tryApiDelete } from "@/lib/try-api";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { calculateParkingFee } from "@/lib/parking-fees";
import type { Alocacao } from "@/types/alocacao";

type ReleaseState = {
  allocation: Alocacao;
  checkoutAt: Date;
};

const formatDateTime = (value: string | Date) =>
  new Date(value).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });

const formatDuration = (minutes: number) => {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}min`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}min`;
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  }).format(value);

export default function AlocacaoTable({
  data,
  onChanged,
}: {
  data: Alocacao[];
  onChanged: () => void;
}) {
  const [release, setRelease] = useState<ReleaseState | null>(null);

  const feeInfo = useMemo(() => {
    if (!release?.allocation.createdAt) return null;
    return calculateParkingFee(release.allocation.createdAt, release.checkoutAt);
  }, [release]);

  const onReleaseClick = (allocation: Alocacao) => {
    setRelease({ allocation, checkoutAt: new Date() });
  };

  const onConfirmRelease = async () => {
    if (!release) return;
    const message = feeInfo
      ? `Alocação liberada! Valor devido: ${formatCurrency(feeInfo.amount)}`
      : "Alocação liberada!";
    const ok = await tryApiDelete(
      `/assignments/${release.allocation.id}`,
      message
    );
    if (ok) {
      onChanged();
      setRelease(null);
    }
  };

  return (
    <>
      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="p-2 text-left">Vaga</th>
              <th className="p-2 text-left">Veículo</th>
              <th className="p-2 text-left">Cor</th>
              <th className="p-2 text-left">Placa</th>
              <th className="p-2 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {data.map((a) => (
              <tr key={a.id} className="border-t">
                <td className="p-2">{a.parkingSpot.label}</td>
                <td className="p-2">{a.vehicle.model}</td>
                <td className="p-2">{a.vehicle.color}</td>
                <td className="p-2">{a.vehicle.plate}</td>
                <td className="p-2">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onReleaseClick(a)}
                    >
                      Liberar
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="p-4 text-center text-muted-foreground"
                >
                  Nenhum registro encontrado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Drawer
        open={!!release}
        onOpenChange={(open) => !open && setRelease(null)}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Confirmar liberação</DrawerTitle>
            <DrawerDescription>
              Revise os dados antes de liberar a vaga.
            </DrawerDescription>
          </DrawerHeader>

          {release ? (
            <div className="px-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Entrada</span>
                <span className="font-medium">
                  {release.allocation.createdAt
                    ? formatDateTime(release.allocation.createdAt)
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Saída</span>
                <span className="font-medium">
                  {formatDateTime(release.checkoutAt)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Duração</span>
                <span className="font-medium">
                  {feeInfo ? formatDuration(feeInfo.minutes) : "—"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Valor devido</span>
                <span className="text-lg font-semibold">
                  {feeInfo ? formatCurrency(feeInfo.amount) : "—"}
                </span>
              </div>
            </div>
          ) : null}

          <DrawerFooter>
            <Button onClick={onConfirmRelease}>Confirmar liberação</Button>
            <DrawerClose asChild>
              <Button variant="outline">Cancelar</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
