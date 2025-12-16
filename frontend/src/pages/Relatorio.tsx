import { useEffect, useState } from "react";
import { tryApiFetch } from "@/lib/try-api";
import type { Alocacao } from "@/types/alocacao";
import { Button } from "@/components/ui/button";

type Summary = {
  total: number;
  totalFeeCents: number;
  totalMinutes: number;
  avgMinutes: number;
};

const formatDateTime = (value: string | Date) =>
  new Date(value).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  }).format(value);

const formatDuration = (minutes: number) => {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}min`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}min`;
};

export default function Relatorio() {
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");
  const [summary, setSummary] = useState<Summary | null>(null);
  const [items, setItems] = useState<Alocacao[]>([]);
  const [loading, setLoading] = useState(false);

  const buildParams = (f: string | Date, t: string | Date) => {
    const normalize = (val: string | Date) => {
      if (val instanceof Date) return formatDate(val);
      return val;
    };
    const nf = normalize(f);
    const nt = normalize(t);
    const p = new URLSearchParams();
    p.set("status", "completed");
    if (nf) p.set("from", nf);
    if (nt) p.set("to", nt);
    return p.toString();
  };

  const load = async (nextFrom = from, nextTo = to) => {
    setLoading(true);
    const params = buildParams(nextFrom, nextTo);
    const [summaryRes, listRes] = await Promise.all([
      tryApiFetch<Summary>(`/assignments/summary?${params}`),
      tryApiFetch<Alocacao[]>(`/assignments?${params}`),
    ]);
    setSummary(summaryRes ?? null);
    setItems(listRes ?? []);
    setLoading(false);
  };

  const formatDate = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const applyRange = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - (days - 1));
    const nextFrom = formatDate(start);
    const nextTo = formatDate(end);
    setFrom(nextFrom);
    setTo(nextTo);
    load(nextFrom, nextTo);
  };

  const applyToday = () => {
    const today = formatDate(new Date());
    setFrom(today);
    setTo(today);
    load(today, today);
  };

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Relatório de estadias</h1>
          <p className="text-muted-foreground">
            Alocações encerradas por período, com totais e valores.
          </p>
        </div>
        <div className="flex items-end gap-2">
          <label className="flex flex-col text-sm">
            <span className="text-muted-foreground">De</span>
            <input
              type="date"
              className="border rounded px-3 py-2 bg-background"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label className="flex flex-col text-sm">
            <span className="text-muted-foreground">Até</span>
            <input
              type="date"
              className="border rounded px-3 py-2 bg-background"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
          <Button onClick={() => load()} disabled={loading}>
            {loading ? "Carregando..." : "Filtrar"}
          </Button>
        </div>
      </div>
      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" size="sm" onClick={applyToday}>
          Hoje
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => applyRange(7)}
        >
          Últimos 7 dias
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => applyRange(30)}
        >
          Últimos 30 dias
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total de alocações" value={summary?.total ?? 0} />
        <StatCard
          label="Valor total"
          value={formatCurrency((summary?.totalFeeCents ?? 0) / 100)}
        />
        <StatCard
          label="Tempo total"
          value={summary ? formatDuration(summary.totalMinutes) : "0min"}
        />
        <StatCard
          label="Duração média"
          value={summary ? formatDuration(summary.avgMinutes) : "0min"}
        />
      </div>
      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="p-2 text-left">Vaga</th>
              <th className="p-2 text-left">Veículo</th>
              <th className="p-2 text-left">Placa</th>
              <th className="p-2 text-left">Entrada</th>
              <th className="p-2 text-left">Saída</th>
              <th className="p-2 text-left">Duração</th>
              <th className="p-2 text-right">Valor</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => {
              const started = a.createdAt ? new Date(a.createdAt) : null;
              const ended = a.endedAt ? new Date(a.endedAt) : null;
              const minutes =
                started && ended
                  ? Math.max(
                      Math.ceil((ended.getTime() - started.getTime()) / 60000),
                      0
                    )
                  : 0;
              const fee = (a.feeCents ?? 0) / 100;

              return (
                <tr key={a.id} className="border-t">
                  <td className="p-2">{a.parkingSpot.label}</td>
                  <td className="p-2">{a.vehicle.model}</td>
                  <td className="p-2">{a.vehicle.plate}</td>
                  <td className="p-2">
                    {started ? formatDateTime(started) : "—"}
                  </td>
                  <td className="p-2">{ended ? formatDateTime(ended) : "—"}</td>
                  <td className="p-2">
                    {minutes ? formatDuration(minutes) : "—"}
                  </td>
                  <td className="p-2 text-right">{formatCurrency(fee)}</td>
                </tr>
              );
            })}
            {items.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="p-4 text-center text-muted-foreground"
                >
                  Nenhuma alocação finalizada encontrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border rounded-lg p-4 bg-card text-card-foreground">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-3xl font-semibold mt-1">{value}</p>
    </div>
  );
}
