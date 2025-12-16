import { prisma } from "../prisma/prisma";
import { AppError } from "../errors/AppError";

interface ParkingSpotInput {
  label: string;
  active?: boolean;
}

export class ParkingSpotService {
  async create({ label, active = true }: ParkingSpotInput) {
    const existing = await prisma.parkingSpot.findUnique({ where: { label } });
    if (existing) {
      throw new AppError("Vaga já cadastrada", 409);
    }

    return prisma.parkingSpot.create({
      data: { label, active },
      select: {
        id: true,
        label: true,
        active: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async list() {
    return prisma.parkingSpot.findMany({
      select: {
        id: true,
        label: true,
        active: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { label: "asc" },
    });
  }

  async update(id: number, data: ParkingSpotInput) {
    const spot = await prisma.parkingSpot.findUnique({ where: { id } });
    if (!spot) {
      throw new AppError("Vaga não encontrada", 404);
    }

    if (data.label && data.label !== spot.label) {
      const labelExists = await prisma.parkingSpot.findUnique({
        where: { label: data.label },
      });
      if (labelExists) {
        throw new AppError("Vaga já cadastrada", 409);
      }
    }

    return prisma.parkingSpot.update({
      where: { id },
      data,
      select: {
        id: true,
        label: true,
        active: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }
}
