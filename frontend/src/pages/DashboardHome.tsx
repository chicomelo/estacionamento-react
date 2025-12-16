import { useEffect, useMemo, useState } from "react";
import { tryApiFetch, tryApiPost, tryApiDelete } from "@/lib/try-api";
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
import type { Carro } from "@/types/carro";
import type { Vaga } from "@/types/vaga";
import type { Alocacao } from "@/types/alocacao";

export default function DashboardHome() {
  const [veiculos, setVeiculos] = useState<Carro[]>([]);
  const [vagas, setVagas] = useState<Vaga[]>([]);
  const [alocacoes, setAlocacoes] = useState<Alocacao[]>([]);
  const [assignSpot, setAssignSpot] = useState<Vaga | null>(null);
  const [assignVehicleId, setAssignVehicleId] = useState<number>(0);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    model: "",
    color: "",
    plate: "",
  });
  const [release, setRelease] = useState<{
    allocation: Alocacao;
    checkoutAt: Date;
  } | null>(null);

  useEffect(() => {
    const load = async () => {
      const [vehiclesRes, spotsRes, assignmentsRes] = await Promise.all([
        tryApiFetch<Carro[]>("/vehicles"),
        tryApiFetch<Vaga[]>("/spots"),
        tryApiFetch<Alocacao[]>("/assignments"),
      ]);
      setVeiculos(vehiclesRes ?? []);
      setVagas(spotsRes ?? []);
      setAlocacoes(assignmentsRes ?? []);
    };
    load();
  }, []);

  const allocatedVehicleIds = new Set(alocacoes.map((a) => a.vehicleId));
  const allocatedSpotIds = new Set(alocacoes.map((a) => a.parkingSpotId));

  const availableVehicles = veiculos.filter(
    (v) => !allocatedVehicleIds.has(v.id)
  );

  const allocationsBySpot = useMemo(() => {
    const map = new Map<number, Alocacao>();
    alocacoes.forEach((a) => map.set(a.parkingSpotId, a));
    return map;
  }, [alocacoes]);

  const stats = useMemo(() => {
    const totalVehicles = veiculos.length;
    const totalSpots = vagas.length;
    const totalOccupied = allocatedSpotIds.size;
    const totalActiveSpots = vagas.filter((v) => v.active).length;
    const totalFree = Math.max(totalActiveSpots - totalOccupied, 0);

    return [
      { label: "Total de veículos", value: totalVehicles },
      { label: "Total de vagas", value: totalSpots },
      { label: "Vagas livres", value: totalFree },
      { label: "Vagas preenchidas", value: totalOccupied },
    ];
  }, [veiculos.length, vagas, allocatedSpotIds.size]);

  const feeInfo = useMemo(() => {
    if (!release?.allocation.createdAt) return null;
    return calculateParkingFee(
      release.allocation.createdAt,
      release.checkoutAt
    );
  }, [release]);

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

  const reloadData = async () => {
    const [vehiclesRes, spotsRes, assignmentsRes] = await Promise.all([
      tryApiFetch<Carro[]>("/vehicles"),
      tryApiFetch<Vaga[]>("/spots"),
      tryApiFetch<Alocacao[]>("/assignments"),
    ]);
    setVeiculos(vehiclesRes ?? []);
    setVagas(spotsRes ?? []);
    setAlocacoes(assignmentsRes ?? []);
  };

  const openAssign = (spot: Vaga) => {
    setAssignSpot(spot);
    setAssignVehicleId(0);
    setShowVehicleForm(false);
  };

  const submitAssign = async (e?: React.FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    if (!assignSpot || !assignVehicleId) return;
    const ok = await tryApiPost(
      "/assignments",
      { vehicleId: assignVehicleId, parkingSpotId: assignSpot.id },
      "Alocação criada!"
    );
    if (ok) {
      setAssignSpot(null);
      setAssignVehicleId(0);
      setNewVehicle({ model: "", color: "", plate: "" });
      reloadData();
    }
  };

  const createVehicle = async (e?: React.FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    if (!newVehicle.model || !newVehicle.color || !newVehicle.plate) return;
    const res = await tryApiPost<Carro>(
      "/vehicles",
      newVehicle,
      "Veículo cadastrado!"
    );
    if (res) {
      setNewVehicle({ model: "", color: "", plate: "" });
      await reloadData();
      setAssignVehicleId(res.id ?? 0);
      setShowVehicleForm(false);
    }
  };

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
      await reloadData();
      setRelease(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground">
          Visão geral das alocações e recursos do estacionamento.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="border rounded-lg p-4 bg-card text-card-foreground"
          >
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <p className="text-3xl font-semibold mt-1">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Vagas</h2>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6">
          {vagas.map((spot) => {
            const allocation = allocationsBySpot.get(spot.id);
            const occupied = !!allocation;
            const isActive = spot.active;
            const cardClasses = [
              "rounded-lg border p-4 flex flex-col gap-3 transition",
              occupied
                ? "bg-muted/60 border-muted-foreground/20"
                : isActive
                ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900"
                : "bg-muted/40 border-muted-foreground/10 opacity-70",
            ].join(" ");

            return (
              <div key={spot.id} className={cardClasses}>
                <div className="text-center text-xl font-semibold">
                  {spot.label}
                </div>
                {occupied ? (
                  <div className="text-sm text-muted-foreground">
                    <div>{allocation.vehicle.model}</div>
                    <div className="flex items-center justify-between">
                      <span>{allocation.vehicle.plate}</span>
                      <span className="text-xs">
                        {allocation.vehicle.color}
                      </span>
                    </div>
                    <div className="text-xs">
                      Entrada:{" "}
                      {allocation.createdAt
                        ? formatDateTime(allocation.createdAt)
                        : "—"}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-emerald-800 dark:text-emerald-200">
                    Vaga livre
                  </p>
                )}
                <div className="mt-auto flex justify-end">
                  {occupied ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onReleaseClick(allocation)}
                    >
                      Liberar
                    </Button>
                  ) : (
                    <Button size="sm" onClick={() => openAssign(spot)}>
                      Alocar
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
          {vagas.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Nenhuma vaga cadastrada.
            </p>
          )}
        </div>
      </div>

      <Drawer
        open={!!assignSpot}
        onOpenChange={(open) => !open && setAssignSpot(null)}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Alocar veículo</DrawerTitle>
            <DrawerDescription>
              Selecione um veículo disponível para a vaga {assignSpot?.label}.
            </DrawerDescription>
          </DrawerHeader>

          <form onSubmit={submitAssign} className="px-4 space-y-4 mb-2">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted-foreground">Veículo</span>
              <select
                className="border rounded px-3 py-2 bg-background"
                value={assignVehicleId}
                onChange={(e) => setAssignVehicleId(Number(e.target.value))}
                required
              >
                <option value={0}>Selecione</option>
                {availableVehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.plate} - {v.model} ({v.color})
                  </option>
                ))}
              </select>
              {availableVehicles.length === 0 && (
                <span className="text-xs text-muted-foreground">
                  Nenhum veículo disponível. Cadastre abaixo.
                </span>
              )}
            </label>
          </form>

          <div className="px-4 pb-2">
            {availableVehicles.length > 0 && (
              <div className="flex items-center justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowVehicleForm((v) => !v)}
                >
                  {showVehicleForm
                    ? "Fechar formulário"
                    : "Adicionar novo veículo"}
                </Button>
              </div>
            )}

            {(availableVehicles.length === 0 || showVehicleForm) && (
              <>
                <p className="text-sm font-medium">Adicionar veículo</p>
                <form className="space-y-2" onSubmit={createVehicle}>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      className="border rounded px-3 py-2 bg-background text-sm"
                      placeholder="Modelo"
                      value={newVehicle.model}
                      onChange={(e) =>
                        setNewVehicle((v) => ({ ...v, model: e.target.value }))
                      }
                      required
                    />
                    <input
                      className="border rounded px-3 py-2 bg-background text-sm"
                      placeholder="Cor"
                      value={newVehicle.color}
                      onChange={(e) =>
                        setNewVehicle((v) => ({ ...v, color: e.target.value }))
                      }
                      required
                    />
                    <input
                      className="border rounded px-3 py-2 bg-background text-sm"
                      placeholder="Placa"
                      value={newVehicle.plate}
                      onChange={(e) =>
                        setNewVehicle((v) => ({ ...v, plate: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit" variant="outline" size="sm">
                      Salvar veículo
                    </Button>
                  </div>
                </form>
              </>
            )}
          </div>

          <DrawerFooter>
            <Button
              type="submit"
              onClick={submitAssign as unknown as () => void}
              disabled={!assignVehicleId}
            >
              Confirmar alocação
            </Button>
            <DrawerClose asChild>
              <Button variant="outline">Cancelar</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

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
    </div>
  );
}
