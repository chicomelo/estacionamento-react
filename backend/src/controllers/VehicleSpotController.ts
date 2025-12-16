import { Request, Response } from "express";
import { z } from "zod";
import { VehicleSpotService } from "../services/VehicleSpotService";

const vehicleSpotService = new VehicleSpotService();

export class VehicleSpotController {
  async assign(req: Request, res: Response) {
    const schema = z.object({
      vehicleId: z.number().int().positive(),
      parkingSpotId: z.number().int().positive(),
    });

    const data = schema.parse(req.body);
    const assignment = await vehicleSpotService.assign(data);
    return res.status(201).json(assignment);
  }

  async list(req: Request, res: Response) {
    const querySchema = z.object({
      status: z.enum(["active", "completed", "all"]).optional(),
      from: z.string().optional(),
      to: z.string().optional(),
    });
    const { status, from, to } = querySchema.parse(req.query);

    const parseDate = (value?: string, end = false) => {
      if (!value) return undefined;
      const base = new Date(`${value}T00:00:00.000Z`);
      if (isNaN(base.getTime())) return undefined;
      if (!end) return base;
      const endDate = new Date(base);
      endDate.setUTCDate(endDate.getUTCDate() + 1);
      return endDate;
    };

    const assignments = await vehicleSpotService.list({
      status,
      from: parseDate(from, false),
      to: parseDate(to, true),
    });
    return res.json(assignments);
  }

  async release(req: Request, res: Response) {
    const paramsSchema = z.object({ id: z.coerce.number().int().positive() });
    const { id } = paramsSchema.parse(req.params);

    await vehicleSpotService.release(id);
    return res.status(204).send();
  }

  async summary(req: Request, res: Response) {
    const querySchema = z.object({
      from: z.string().optional(),
      to: z.string().optional(),
    });
    const { from, to } = querySchema.parse(req.query);
    const parseDate = (value?: string, end = false) => {
      if (!value) return undefined;
      const base = new Date(`${value}T00:00:00.000Z`);
      if (isNaN(base.getTime())) return undefined;
      if (!end) return base;
      const endDate = new Date(base);
      endDate.setUTCDate(endDate.getUTCDate() + 1);
      return endDate;
    };

    const summary = await vehicleSpotService.summary({
      status: "completed",
      from: parseDate(from, false),
      to: parseDate(to, true),
    });
    return res.json(summary);
  }
}
