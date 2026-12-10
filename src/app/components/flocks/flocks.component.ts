import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Flock, Farm } from '../../models/models';

@Component({
  selector: 'app-flocks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card-custom">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h5 class="fw-bold mb-1"><i class="bi bi-diagram-3 me-2 text-primary"></i>Flock Batch Management</h5>
          <p class="text-muted small mb-0">Track active, upcoming, and completed poultry batches across farms</p>
        </div>
        <button class="btn btn-primary rounded-pill px-4" (click)="openAddModal()">
          <i class="bi bi-plus-circle me-2"></i>Create New Flock
        </button>
      </div>

      <!-- Flock Table -->
      <div class="table-responsive">
        <table class="table table-custom align-middle">
          <thead>
            <tr>
              <th>Flock ID</th>
              <th>Batch Name</th>
              <th>Farm ID</th>
              <th>Breed</th>
              <th>Initial Birds</th>
              <th>Current Live Birds</th>
              <th>Placement Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let flock of flocks">
              <td class="fw-bold">{{ flock.flockId || flock.id }}</td>
              <td class="fw-bold text-dark">{{ flock.batchName }}</td>
              <td><span class="badge bg-light text-dark border">{{ flock.farmId }}</span></td>
              <td><span class="badge bg-secondary-subtle text-secondary">{{ flock.breed || 'BV 300' }}</span></td>
              <td>{{ flock.initialBirds | number }}</td>
              <td class="fw-bold text-success">{{ flock.currentBirds | number }}</td>
              <td>{{ flock.placementDate || '-' }}</td>
              <td>
                <span class="badge" [ngClass]="{
                  'bg-success-subtle text-success': flock.status === 'RUNNING',
                  'bg-warning-subtle text-warning-emphasis': flock.status === 'UPCOMING',
                  'bg-secondary-subtle text-secondary': flock.status === 'OVER'
                }">{{ flock.status }}</span>
              </td>
              <td>
                <button class="btn btn-outline-danger btn-sm rounded-pill" (click)="deleteFlock(flock)">
                  <i class="bi bi-trash"></i>
                </button>
              </td>
            </tr>
            <tr *ngIf="flocks.length === 0">
              <td colspan="9" class="text-center text-muted py-4">No flock batches found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal for Adding Flock -->
    <div class="modal show d-block" tabindex="-1" *ngIf="showModal" style="background: rgba(0,0,0,0.5); z-index: 1055;">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content rounded-4 p-3 shadow-lg border-0">
          <div class="modal-header border-0 pb-0">
            <h5 class="modal-title fw-bold">Create New Flock Batch</h5>
            <button type="button" class="btn-close" (click)="closeModal()"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-12">
                <label class="form-label small fw-semibold">Batch Name</label>
                <input type="text" class="form-control" [(ngModel)]="newFlock.batchName" placeholder="e.g. Batch #3 - Layer Phase">
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Select Farm</label>
                <select class="form-select" [(ngModel)]="newFlock.farmId">
                  <option *ngFor="let f of farms" [value]="f.farmId">{{ f.farmName }} ({{ f.farmId }})</option>
                </select>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Breed</label>
                <input type="text" class="form-control" [(ngModel)]="newFlock.breed" placeholder="BV 300 / Ross 308">
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Initial Chicks Received</label>
                <input type="number" class="form-control" [(ngModel)]="newFlock.initialBirds">
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Placement Date</label>
                <input type="date" class="form-control" [(ngModel)]="newFlock.placementDate">
              </div>
            </div>
          </div>
          <div class="modal-footer border-0 pt-0">
            <button type="button" class="btn btn-light rounded-pill" (click)="closeModal()">Cancel</button>
            <button type="button" class="btn btn-primary rounded-pill px-4" (click)="saveFlock()">Save Flock</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class FlocksComponent implements OnInit {
  flocks: Flock[] = [];
  farms: Farm[] = [];
  showModal = false;
  newFlock: Flock = { farmId: '', batchName: '', breed: 'BV 300', initialBirds: 5000, status: 'RUNNING' };

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadFlocks();
    this.api.getFarms().subscribe(res => this.farms = res);
  }

  loadFlocks() {
    this.api.getFlocks().subscribe({
      next: (res) => this.flocks = res,
      error: (err) => console.error(err)
    });
  }

  deleteFlock(flock: Flock) {
    if (confirm(`Are you sure you want to delete batch ${flock.batchName}?`)) {
      this.api.deleteFlock(flock.id || flock.flockId!).subscribe(() => this.loadFlocks());
    }
  }

  openAddModal() {
    this.newFlock = { farmId: this.farms[0]?.farmId || '', batchName: '', breed: 'BV 300', initialBirds: 5000, status: 'RUNNING' };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  saveFlock() {
    this.api.createFlock(this.newFlock).subscribe(() => {
      this.closeModal();
      this.loadFlocks();
    });
  }
}
