import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { DailyLog, Flock } from '../../models/models';

@Component({
  selector: 'app-daily-logs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card-custom">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h5 class="fw-bold mb-1"><i class="bi bi-journal-check me-2 text-primary"></i>Daily Logging Records</h5>
          <p class="text-muted small mb-0">Monitor daily mortality, feed intake, egg production, and environmental metrics</p>
        </div>
        <button class="btn btn-primary rounded-pill px-4" (click)="openAddModal()">
          <i class="bi bi-plus-circle me-2"></i>Record Daily Entry
        </button>
      </div>

      <!-- Logs Table -->
      <div class="table-responsive">
        <table class="table table-custom align-middle">
          <thead>
            <tr>
              <th>Log Date</th>
              <th>Flock ID</th>
              <th>Mortality</th>
              <th>Feed Consumed (kg)</th>
              <th>Water (L)</th>
              <th>Eggs Collected</th>
              <th>Avg Weight (g)</th>
              <th>Temp (°C)</th>
              <th>Recorded By</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let log of logs">
              <td class="fw-bold text-dark">{{ log.logDate }}</td>
              <td><span class="badge bg-light text-dark border">{{ log.flockId }}</span></td>
              <td class="fw-bold text-danger">{{ log.mortalityCount || 0 }}</td>
              <td class="fw-medium">{{ log.feedConsumedKg || 0 }} kg</td>
              <td>{{ log.waterConsumedL || 0 }} L</td>
              <td class="fw-bold text-success">{{ log.eggsCollected || 0 }}</td>
              <td>{{ log.avgWeightGrams || 0 }} g</td>
              <td>{{ log.temperatureC || 0 }} °C</td>
              <td class="small text-muted">{{ log.recordedBy || 'System' }}</td>
            </tr>
            <tr *ngIf="logs.length === 0">
              <td colspan="9" class="text-center text-muted py-4">No daily logs recorded.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal for Adding Daily Log -->
    <div class="modal show d-block" tabindex="-1" *ngIf="showModal" style="background: rgba(0,0,0,0.5); z-index: 1055;">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content rounded-4 p-3 shadow-lg border-0">
          <div class="modal-header border-0 pb-0">
            <h5 class="modal-title fw-bold">New Daily Record Entry</h5>
            <button type="button" class="btn-close" (click)="closeModal()"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-6">
                <label class="form-label small fw-semibold">Flock ID</label>
                <select class="form-select" [(ngModel)]="newLog.flockId">
                  <option *ngFor="let f of flocks" [value]="f.flockId">{{ f.batchName }} ({{ f.flockId }})</option>
                </select>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Date</label>
                <input type="date" class="form-control" [(ngModel)]="newLog.logDate">
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Mortality Count</label>
                <input type="number" class="form-control" [(ngModel)]="newLog.mortalityCount">
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Feed Consumed (Kg)</label>
                <input type="number" class="form-control" [(ngModel)]="newLog.feedConsumedKg">
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Water Consumed (L)</label>
                <input type="number" class="form-control" [(ngModel)]="newLog.waterConsumedL">
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Eggs Collected</label>
                <input type="number" class="form-control" [(ngModel)]="newLog.eggsCollected">
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Average Weight (Grams)</label>
                <input type="number" class="form-control" [(ngModel)]="newLog.avgWeightGrams">
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Shed Temperature (°C)</label>
                <input type="number" class="form-control" [(ngModel)]="newLog.temperatureC">
              </div>
            </div>
          </div>
          <div class="modal-footer border-0 pt-0">
            <button type="button" class="btn btn-light rounded-pill" (click)="closeModal()">Cancel</button>
            <button type="button" class="btn btn-primary rounded-pill px-4" (click)="saveLog()">Save Record</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DailyLogsComponent implements OnInit {
  logs: DailyLog[] = [];
  flocks: Flock[] = [];
  showModal = false;
  newLog: DailyLog = { flockId: '', logDate: new Date().toISOString().substring(0, 10), mortalityCount: 0, feedConsumedKg: 100, waterConsumedL: 200, eggsCollected: 0 };

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadLogs();
    this.api.getFlocks().subscribe(res => this.flocks = res);
  }

  loadLogs() {
    this.api.getDailyLogs().subscribe({
      next: (res) => this.logs = res,
      error: (err) => console.error(err)
    });
  }

  openAddModal() {
    this.newLog = { flockId: this.flocks[0]?.flockId || '', logDate: new Date().toISOString().substring(0, 10), mortalityCount: 0, feedConsumedKg: 100, waterConsumedL: 200, eggsCollected: 0 };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  saveLog() {
    this.api.createDailyLog(this.newLog).subscribe(() => {
      this.closeModal();
      this.loadLogs();
    });
  }
}
