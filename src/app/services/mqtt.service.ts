import { Injectable, NgZone, OnDestroy, inject } from '@angular/core';
import { Subject } from 'rxjs';
import mqtt, { MqttClient } from 'mqtt';
import { environment } from '../../environments/environment';

export interface MqttMessage {
  topic: string;
  payload: string;
}

@Injectable({ providedIn: 'root' })
export class MqttService implements OnDestroy {
  private client: MqttClient | null = null;
  private readonly zone = inject(NgZone);

  readonly messages$ = new Subject<MqttMessage>();
  readonly connected$ = new Subject<boolean>();
  readonly error$ = new Subject<string>();

  connect(): void {
    if (this.client?.connected) return;

    this.client = mqtt.connect(environment.mqttUrl, {
      username: environment.mqttUsername,
      password: environment.mqttPassword,
      reconnectPeriod: 5000,
      keepalive: 30,
      clean: true,
    });

    this.client.on('connect', () => {
      this.zone.run(() => this.connected$.next(true));
      this.client?.subscribe([environment.tracker1Topic, environment.tracker2Topic], err => {
        if (err) this.zone.run(() => this.error$.next('Subscription error: ' + err.message));
      });
    });

    this.client.on('message', (topic, message) => {
      this.zone.run(() =>
        this.messages$.next({ topic, payload: message.toString() })
      );
    });

    this.client.on('reconnect', () => {
      this.zone.run(() => this.connected$.next(false));
    });
    this.client.on('offline', () => {
      this.zone.run(() => this.connected$.next(false));
    });
    this.client.on('error', err => {
      this.zone.run(() => this.error$.next(err.message));
    });
  }

  disconnect(): void {
    this.client?.end(true);
    this.client = null;
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
