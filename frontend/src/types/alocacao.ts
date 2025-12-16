export type Alocacao = {
  id: number;
  vehicleId: number;
  parkingSpotId: number;
  vehicle: {
    id: number;
    model: string;
    color: string;
    plate: string;
  };
  parkingSpot: {
    id: number;
    label: string;
    active: boolean;
  };
  createdAt?: string;
  endedAt?: string | null;
  feeCents?: number | null;
};
