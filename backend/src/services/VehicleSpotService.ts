import { prisma } from "../prisma/prisma";
import { AppError } from "../errors/AppError";

interface AssignInput {
  vehicleId: number;
  parkingSpotId: number;
}

type Filters = {
  status?: "active" | "completed" | "all";
  from?: Date;
  to?: Date;
};

const getRate = (envKey: string, fallback: number) => {
  const n = Number(process.env[envKey]);
  return Number.isFinite(n) ? n : fallback;
};

const RATE_FIRST_HOUR = getRate("RATE_FIRST_HOUR", 10);
const RATE_EXTRA_HALF = getRate("RATE_EXTRA_HALF", 5);

const calculateFeeCents = (start: Date, end: Date) => {
  const minutes = Math.max(Math.ceil((end.getTime() - start.getTime()) / 60000), 0);
  if (minutes <= 60) return Math.round(RATE_FIRST_HOUR * 100);
  const extra = minutes - 60;
  const blocks = Math.ceil(extra / 30);
  return Math.round((RATE_FIRST_HOUR + blocks * RATE_EXTRA_HALF) * 100);
};

export class VehicleSpotService {
  async assign({ vehicleId, parkingSpotId }: AssignInput) {
    const [vehicle, spot] = await Promise.all([
      prisma.vehicle.findUnique({ where: { id: vehicleId } }),
      prisma.parkingSpot.findUnique({ where: { id: parkingSpotId } }),
    ]);

    if (!vehicle) {
      throw new AppError("Veículo não encontrado", 404);
    }

    if (!spot || !spot.active) {
      throw new AppError("Vaga indisponível", 400);
    }

    const spotTaken = await prisma.vehicleSpot.findFirst({
      where: { parkingSpotId, endedAt: null },
    });
    if (spotTaken) {
      throw new AppError("Vaga já está ocupada", 409);
    }

    const vehicleActive = await prisma.vehicleSpot.findFirst({
      where: { vehicleId, endedAt: null },
    });
    if (vehicleActive) {
      throw new AppError("Veículo já está alocado em outra vaga", 409);
    }

    const assignment = await prisma.vehicleSpot.create({
      data: { vehicleId, parkingSpotId },
      include: {
        vehicle: {
          select: { id: true, model: true, color: true, plate: true },
        },
        parkingSpot: { select: { id: true, label: true } },
      },
    });

    return assignment;
  }

  async list(filters: Filters = { status: "active" }) {
    const where: any = {};

    if (filters.status === "active" || !filters.status) {
      where.endedAt = null;
    } else if (filters.status === "completed") {
      where.NOT = { endedAt: null };
    }

    if (filters.from || filters.to) {
      if (filters.status === "completed") {
        if (filters.from) where.endedAt = { ...(where.endedAt ?? {}), gte: filters.from };
        if (filters.to) where.endedAt = { ...(where.endedAt ?? {}), lt: filters.to };
      } else {
        where.createdAt = {};
        if (filters.from) where.createdAt.gte = filters.from;
        if (filters.to) where.createdAt.lte = filters.to;
      }
    }

    return prisma.vehicleSpot.findMany({
      where,
      include: {
        vehicle: {
          select: { id: true, model: true, color: true, plate: true },
        },
        parkingSpot: { select: { id: true, label: true, active: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async release(id: number) {
    const assignment = await prisma.vehicleSpot.findUnique({ where: { id } });
    if (!assignment) {
      throw new AppError("Associação não encontrada", 404);
    }

    if (assignment.endedAt) {
      throw new AppError("Alocação já encerrada", 400);
    }

    const endedAt = new Date();
    const feeCents = calculateFeeCents(assignment.createdAt, endedAt);

    await prisma.vehicleSpot.update({
      where: { id },
      data: { endedAt, feeCents },
    });
  }

  async summary(filters: Filters = { status: "completed" }) {
    const where: any = { NOT: { endedAt: null } };

    if (filters.from || filters.to) {
      where.endedAt = {};
      if (filters.from) where.endedAt.gte = filters.from;
      if (filters.to) where.endedAt.lt = filters.to;
    }

    const items = await prisma.vehicleSpot.findMany({
      where,
      select: { createdAt: true, endedAt: true, feeCents: true },
    });

    const total = items.length;
    const totalFeeCents = items.reduce((acc, curr) => acc + (curr.feeCents ?? 0), 0);
    const totalMinutes = items.reduce((acc, curr) => {
      if (!curr.endedAt) return acc;
      const diff = Math.max(
        Math.ceil((curr.endedAt.getTime() - curr.createdAt.getTime()) / 60000),
        0
      );
      return acc + diff;
    }, 0);
    const avgMinutes = total > 0 ? Math.round(totalMinutes / total) : 0;

    return {
      total,
      totalFeeCents,
      totalMinutes,
      avgMinutes,
    };
  }
}
