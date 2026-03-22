import { Injectable, OnDestroy, inject } from '@angular/core';
import { BehaviorSubject, Subscription } from 'rxjs';
import { MqttService } from './mqtt.service';
import { TrackerState, TrackerPosition } from '../models/tracker.model';
import { environment } from '../../environments/environment';

const ONE_HOUR_MS = 60 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class TrackerService implements OnDestroy {
  private readonly mqttService = inject(MqttService);
  private subscription?: Subscription;

  readonly trackers$ = new BehaviorSubject<[TrackerState, TrackerState]>([
    {
      id: 1,
      name: environment.tracker1Name,
      color: 'brown',
      currentPosition: null,
      path: [],
      lastUpdate: null,
      isOnline: false,
    },
    {
      id: 2,
      name: environment.tracker2Name,
      color: 'white',
      currentPosition: null,
      path: [],
      lastUpdate: null,
      isOnline: false,
    },
  ]);

  readonly connected$ = this.mqttService.connected$;
  readonly error$ = this.mqttService.error$;

  start(): void {
    this.mqttService.connect();
    this.subscription = this.mqttService.messages$.subscribe(msg =>
      this.processMessage(msg.topic, msg.payload)
    );
  }

  private processMessage(topic: string, payload: string): void {
    let trackerId: 1 | 2 | null = null;
    if (topic === environment.tracker1Topic) trackerId = 1;
    else if (topic === environment.tracker2Topic) trackerId = 2;
    if (!trackerId) return;

    try {
      const data = JSON.parse(payload) as { lat: unknown; lon: unknown };
      if (typeof data.lat !== 'number' || typeof data.lon !== 'number') return;

      const now = Date.now();
      const position: TrackerPosition = {
        lat: data.lat,
        lon: data.lon,
        timestamp: now,
        trackerId,
      };

      const current = this.trackers$.value.slice() as [TrackerState, TrackerState];
      const idx = trackerId - 1;
      const cutoff = now - ONE_HOUR_MS;
      const filteredPath = current[idx].path.filter(p => p.timestamp > cutoff);

      current[idx] = {
        ...current[idx],
        currentPosition: position,
        path: [...filteredPath, position],
        lastUpdate: new Date(now),
        isOnline: true,
      };
      this.trackers$.next(current);
    } catch {
      // ignore malformed messages
    }
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.mqttService.disconnect();
  }
}
