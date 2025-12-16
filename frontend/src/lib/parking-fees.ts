const toNumber = (value: unknown, fallback: number) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

const FIRST_HOUR = toNumber(import.meta.env.VITE_RATE_FIRST_HOUR, 10);
const EXTRA_HALF = toNumber(import.meta.env.VITE_RATE_EXTRA_HALF, 5);

export type ParkingFeeResult = {
  minutes: number;
  amount: number;
};

export function calculateParkingFee(
  start: string | Date,
  end: Date = new Date()
): ParkingFeeResult {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffMs = Math.max(endDate.getTime() - startDate.getTime(), 0);
  const minutes = Math.ceil(diffMs / 1000 / 60);

  if (minutes <= 60) {
    return { minutes, amount: FIRST_HOUR };
  }

  const extraMinutes = minutes - 60;
  const extraBlocks = Math.ceil(extraMinutes / 30);
  const amount = FIRST_HOUR + extraBlocks * EXTRA_HALF;

  return { minutes, amount };
}
