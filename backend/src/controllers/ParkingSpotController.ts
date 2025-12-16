import { Request, Response } from "express";
import { z } from "zod";
import { ParkingSpotService } from "../services/ParkingSpotService";

const parkingSpotService = new ParkingSpotService();

export class ParkingSpotController {
  async create(req: Request, res: Response) {
    const schema = z.object({
      label: z.string().min(1),
      active: z.boolean().optional(),
    });

    const data = schema.parse(req.body);
    const spot = await parkingSpotService.create(data);
    return res.status(201).json(spot);
  }

  async list(req: Request, res: Response) {
    const spots = await parkingSpotService.list();
    return res.json(spots);
  }

  async update(req: Request, res: Response) {
    const paramsSchema = z.object({ id: z.coerce.number().int().positive() });
    const bodySchema = z.object({
      label: z.string().min(1).optional(),
      active: z.boolean().optional(),
    });

    const { id } = paramsSchema.parse(req.params);
    const data = bodySchema.parse(req.body);
    const spot = await parkingSpotService.update(id, data);
    return res.json(spot);
  }
}
