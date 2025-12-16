import { Request, Response } from "express";
import { z } from "zod";
import { VehicleService } from "../services/VehicleService";

const vehicleService = new VehicleService();

export class VehicleController {
  async create(req: Request, res: Response) {
    const schema = z.object({
      model: z.string().min(2),
      color: z.string().min(2),
      plate: z.string().min(5).toUpperCase(),
    });

    const data = schema.parse(req.body);
    const vehicle = await vehicleService.create({ ...data, userId: req.userId });
    return res.status(201).json(vehicle);
  }

  async list(req: Request, res: Response) {
    const vehicles = await vehicleService.list();
    return res.json(vehicles);
  }

  async update(req: Request, res: Response) {
    const paramsSchema = z.object({ id: z.coerce.number().int().positive() });
    const bodySchema = z.object({
      model: z.string().min(2).optional(),
      color: z.string().min(2).optional(),
      plate: z.string().min(5).optional(),
    });

    const { id } = paramsSchema.parse(req.params);
    const body = bodySchema.parse(req.body);
    const vehicle = await vehicleService.update(id, body);
    return res.json(vehicle);
  }

  async remove(req: Request, res: Response) {
    const paramsSchema = z.object({ id: z.coerce.number().int().positive() });
    const { id } = paramsSchema.parse(req.params);

    await vehicleService.remove(id);
    return res.status(204).send();
  }
}
