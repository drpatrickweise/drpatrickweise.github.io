export interface TrackerPosition {
  lat: number;
  lon: number;
  timestamp: number;
  trackerId: 1 | 2;
}

export interface TrackerState {
  id: 1 | 2;
  name: string;
  color: 'brown' | 'white';
  currentPosition: TrackerPosition | null;
  path: TrackerPosition[];
  lastUpdate: Date | null;
  isOnline: boolean;
}
