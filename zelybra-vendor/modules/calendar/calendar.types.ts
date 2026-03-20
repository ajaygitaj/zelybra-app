export type AvailabilityStatus = 'available' | 'booked' | 'blocked';

export interface AvailabilityEntry {
  date: string;
  status: AvailabilityStatus;
}

export type AvailabilityMap = Record<string, AvailabilityStatus>;
