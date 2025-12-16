import { prisma } from "../prisma/prisma";
import { AppError } from "../errors/AppError";

interface VehicleInput {
  model: string;
  color: string;
  plate: string;
  userId?: number;
}

export class VehicleService {
  async create(data: VehicleInput) {
    const existing = await prisma.vehicle.findUnique({
      where: { plate: data.plate },
    });
    if (existing) {
      throw new AppError("Placa já cadastrada", 409);
    }

    return prisma.vehicle.create({
      data,
      select: {
        id: true,
        model: true,
        color: true,
        plate: true,
        userId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async list() {
    return prisma.vehicle.findMany({
      select: {
        id: true,
        model: true,
        color: true,
        plate: true,
        userId: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async update(id: number, data: Partial<VehicleInput>) {
    const vehicle = await prisma.vehicle.findUnique({ where: { id } });
    if (!vehicle) {
      throw new AppError("Veículo não encontrado", 404);
    }

    if (data.plate && data.plate !== vehicle.plate) {
      const plateInUse = await prisma.vehicle.findUnique({
        where: { plate: data.plate },
      });
      if (plateInUse) {
        throw new AppError("Placa já cadastrada", 409);
      }
    }

    return prisma.vehicle.update({
      where: { id },
      data,
      select: {
        id: true,
        model: true,
        color: true,
        plate: true,
        userId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async remove(id: number) {
    const vehicle = await prisma.vehicle.findUnique({ where: { id } });
    if (!vehicle) {
      throw new AppError("Veículo não encontrado", 404);
    }

    await prisma.vehicleSpot.deleteMany({ where: { vehicleId: id } });
    await prisma.vehicle.delete({ where: { id } });
  }
}
