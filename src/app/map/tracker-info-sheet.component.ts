import { Component, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { TrackerState } from '../models/tracker.model';

@Component({
  selector: 'app-tracker-info-sheet',
  imports: [CommonModule, MatListModule, MatIconModule, MatButtonModule, MatDividerModule, DatePipe],
  template: `
    <div class="sheet-header">
      <div class="sheet-dog-icon" [class]="'color-' + data.color">
        {{ data.color === 'brown' ? '🟤' : '⚪' }}
      </div>
      <div>
        <h3>{{ data.name }}</h3>
        <span class="status-badge" [class.online]="data.isOnline">
          {{ data.isOnline ? 'Online' : 'Offline' }}
        </span>
      </div>
      <button mat-icon-button class="close-btn" (click)="close()">
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <mat-divider />

    <mat-list>
      @if (data.currentPosition) {
        <mat-list-item>
          <mat-icon matListItemIcon>location_on</mat-icon>
          <span matListItemTitle>Aktuelle Position</span>
          <span matListItemLine>
            {{ data.currentPosition.lat | number:'1.5-5' }}°N,
            {{ data.currentPosition.lon | number:'1.5-5' }}°E
          </span>
        </mat-list-item>
      }
      @if (data.lastUpdate) {
        <mat-list-item>
          <mat-icon matListItemIcon>schedule</mat-icon>
          <span matListItemTitle>Letztes Signal</span>
          <span matListItemLine>{{ data.lastUpdate | date:'HH:mm:ss, dd.MM.yyyy' }}</span>
        </mat-list-item>
      }
      <mat-list-item>
        <mat-icon matListItemIcon>route</mat-icon>
        <span matListItemTitle>Datenpunkte (letzte Stunde)</span>
        <span matListItemLine>{{ data.path.length }} Punkte</span>
      </mat-list-item>
    </mat-list>
  `,
  styles: [`
    :host { display: block; padding: 0 0 1rem; }

    .sheet-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem 1rem 0.75rem;

      .sheet-dog-icon { font-size: 2rem; }

      h3 { margin: 0; font-size: 1.1rem; font-weight: 500; }

      .status-badge {
        font-size: 0.75rem;
        padding: 2px 8px;
        border-radius: 10px;
        background: #f44336;
        color: white;

        &.online { background: #4caf50; }
      }

      .close-btn { margin-left: auto; }
    }
  `],
})
export class TrackerInfoSheetComponent {
  readonly data: TrackerState = inject(MAT_BOTTOM_SHEET_DATA);
  private readonly sheetRef = inject(MatBottomSheetRef);

  close(): void {
    this.sheetRef.dismiss();
  }
}
