import {
  Component,
  OnDestroy,
  OnInit,
  AfterViewInit,
  inject,
  signal,
  ElementRef,
  ViewChild,
  computed,
} from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatBottomSheet, MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { Subscription } from 'rxjs';
import * as L from 'leaflet';
import { TrackerService } from '../services/tracker.service';
import { AuthService } from '../auth/auth.service';
import { TrackerState } from '../models/tracker.model';
import { TrackerInfoSheetComponent } from './tracker-info-sheet.component';

const BROWN_COLOR = '#8B5E3C';
const WHITE_COLOR = '#F5F0E8';
const WHITE_STROKE = '#BDB5A6';
const PATH_COLORS: Record<'brown' | 'white', string> = {
  brown: BROWN_COLOR,
  white: '#9E9E9E',
};

function createGreyhoundIcon(color: 'brown' | 'white'): L.DivIcon {
  const fillColor = color === 'brown' ? BROWN_COLOR : WHITE_COLOR;
  const strokeColor = color === 'brown' ? '#5C3D1E' : WHITE_STROKE;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 52" width="80" height="52">
      <!-- Body -->
      <ellipse cx="40" cy="30" rx="28" ry="11" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.5"
               transform="rotate(-8 40 30)"/>
      <!-- Chest/shoulder -->
      <ellipse cx="58" cy="28" rx="10" ry="13" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.5"/>
      <!-- Neck -->
      <path d="M62 18 C64 12 68 8 72 9 C76 10 77 15 75 19 C72 16 68 16 65 20 Z"
            fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.5"/>
      <!-- Head -->
      <ellipse cx="74" cy="12" rx="7" ry="5" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.5"
               transform="rotate(-20 74 12)"/>
      <!-- Snout -->
      <ellipse cx="79" cy="15" rx="5" ry="3" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.5"
               transform="rotate(-10 79 15)"/>
      <!-- Tail -->
      <path d="M12 28 C6 24 2 16 6 12 C8 10 10 12 9 18 C9 22 11 26 14 28 Z"
            fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.5"/>
      <!-- Front leg 1 -->
      <line x1="62" y1="40" x2="60" y2="52" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Front leg 2 -->
      <line x1="55" y1="40" x2="57" y2="52" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Back leg 1 -->
      <line x1="28" y1="38" x2="24" y2="50" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Back leg 2 -->
      <line x1="20" y1="36" x2="22" y2="50" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Eye -->
      <circle cx="76" cy="11" r="1.8" fill="${color === 'brown' ? '#2c1a0e' : '#666'}"/>
      <circle cx="76.5" cy="10.5" r="0.6" fill="white"/>
      <!-- Nose -->
      <ellipse cx="83" cy="16" rx="2" ry="1.5" fill="${color === 'brown' ? '#2c1a0e' : '#888'}"
               transform="rotate(-10 83 16)"/>
    </svg>`;

  return L.divIcon({
    html: `<div class="tracker-marker">${svg}</div>`,
    className: '',
    iconSize: [80, 52],
    iconAnchor: [40, 45],
    popupAnchor: [0, -48],
  });
}

@Component({
  selector: 'app-map',
  imports: [
    CommonModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatBottomSheetModule,
    DatePipe,
  ],
  templateUrl: './map.component.html',
  styleUrl: './map.component.scss',
})
export class MapComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef<HTMLDivElement>;

  private readonly trackerService = inject(TrackerService);
  private readonly authService = inject(AuthService);
  private readonly bottomSheet = inject(MatBottomSheet);

  private map!: L.Map;
  private markers: Map<number, L.Marker> = new Map();
  private paths: Map<number, L.Polyline> = new Map();
  private subscription?: Subscription;

  readonly trackers = signal<[TrackerState, TrackerState] | null>(null);
  readonly connected = signal(false);
  readonly currentUser = this.authService.getCurrentUser();

  ngOnInit(): void {
    this.trackerService.start();
  }

  ngAfterViewInit(): void {
    this.initMap();
    this.subscribeToTrackers();
    this.subscribeToConnection();
  }

  private initMap(): void {
    this.map = L.map(this.mapContainer.nativeElement, {
      center: [48.137154, 11.576124],
      zoom: 14,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(this.map);
  }

  private subscribeToTrackers(): void {
    this.subscription = this.trackerService.trackers$.subscribe(trackers => {
      this.trackers.set(trackers);
      trackers.forEach(tracker => this.updateTrackerOnMap(tracker));
      this.fitMapToTrackers(trackers);
    });
  }

  private subscribeToConnection(): void {
    this.trackerService.connected$.subscribe(connected => {
      this.connected.set(connected);
    });
  }

  private updateTrackerOnMap(tracker: TrackerState): void {
    if (!tracker.currentPosition) return;

    const { lat, lon } = tracker.currentPosition;
    const icon = createGreyhoundIcon(tracker.color);

    if (this.markers.has(tracker.id)) {
      this.markers.get(tracker.id)!.setLatLng([lat, lon]);
    } else {
      const marker = L.marker([lat, lon], { icon })
        .addTo(this.map)
        .bindPopup(`<b>${tracker.name}</b>`);
      this.markers.set(tracker.id, marker);
    }

    const pathColor = PATH_COLORS[tracker.color];
    const pathCoords = tracker.path.map(p => [p.lat, p.lon] as [number, number]);

    if (this.paths.has(tracker.id)) {
      this.paths.get(tracker.id)!.setLatLngs(pathCoords);
    } else {
      const polyline = L.polyline(pathCoords, {
        color: pathColor,
        weight: 3,
        opacity: 0.7,
        dashArray: '6, 4',
      }).addTo(this.map);
      this.paths.set(tracker.id, polyline);
    }
  }

  private fitMapToTrackers(trackers: [TrackerState, TrackerState]): void {
    const positions = trackers
      .filter(t => t.currentPosition)
      .map(t => [t.currentPosition!.lat, t.currentPosition!.lon] as [number, number]);

    if (positions.length === 1) {
      this.map.setView(positions[0], Math.max(this.map.getZoom(), 15));
    } else if (positions.length === 2) {
      this.map.fitBounds(L.latLngBounds(positions), { padding: [60, 60], maxZoom: 17 });
    }
  }

  centerOnTracker(trackerId: 1 | 2): void {
    const trackers = this.trackers();
    if (!trackers) return;
    const tracker = trackers[trackerId - 1];
    if (tracker.currentPosition) {
      this.map.setView([tracker.currentPosition.lat, tracker.currentPosition.lon], 16, {
        animate: true,
      });
    }
  }

  showTrackerInfo(trackerId: 1 | 2): void {
    const trackers = this.trackers();
    if (!trackers) return;
    this.bottomSheet.open(TrackerInfoSheetComponent, {
      data: trackers[trackerId - 1],
    });
  }

  logout(): void {
    this.authService.logout();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.map?.remove();
  }
}
