import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ImageService } from '../../services/image.service';
import { AuthImageComponent } from '../shared/auth-image.component';
import { Farm, Owner, Partner } from '../../models/models';

@Component({
  selector: 'app-farms',
  standalone: true,
  imports: [CommonModule, FormsModule, AuthImageComponent],
  template: `
    <div class="card-custom">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h5 class="fw-bold mb-1"><i class="bi bi-house-door me-2 text-primary"></i>Poultry Farm Management & Activation</h5>
          <p class="text-muted small mb-0">Control farm operations, capacity, owner/partner assignments, and active status</p>
        </div>
        <button class="btn btn-primary rounded-pill px-4" (click)="openAddModal()">
          <i class="bi bi-plus-circle me-2"></i>Add New Farm
        </button>
      </div>

      <div *ngIf="photoMessage" class="alert py-2 small rounded-3" [class.alert-danger]="photoError" [class.alert-success]="!photoError">{{ photoMessage }}</div>

      <!-- Farm List Table -->
      <div class="table-responsive">
        <table class="table table-custom align-middle">
          <thead>
            <tr>
              <th>Photo</th>
              <th>Farm ID</th>
              <th>Farm Name</th>
              <th>Location</th>
              <th>Owner ID</th>
              <th>Partner ID</th>
              <th>Sheds</th>
              <th>Total Capacity</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let farm of farms">
              <td>
                <div class="d-flex align-items-center gap-2">
                  <app-auth-image [photoId]="farm.photoId" [size]="44" shape="rounded" icon="bi-house-door" [alt]="farm.farmName + ' photo'"></app-auth-image>
                  <input #farmPhoto type="file" accept="image/jpeg,image/png,image/webp" class="d-none" (change)="onFarmPhoto(farm, $event)">
                  <div class="btn-group btn-group-sm">
                    <button type="button" class="btn btn-outline-primary" [disabled]="uploading === farm.farmId" (click)="farmPhoto.click()"
                            [title]="farm.photoId ? 'Change photo' : 'Upload photo'" [attr.aria-label]="'Upload photo for ' + farm.farmName">
                      <i class="bi" [ngClass]="uploading === farm.farmId ? 'bi-hourglass-split' : 'bi-camera'"></i>
                    </button>
                    <button *ngIf="farm.photoId" type="button" class="btn btn-outline-danger" (click)="removeFarmPhoto(farm)"
                            title="Remove photo" [attr.aria-label]="'Remove photo of ' + farm.farmName">
                      <i class="bi bi-x-lg"></i>
                    </button>
                  </div>
                </div>
              </td>
              <td class="fw-bold">{{ farm.farmId || farm.id }}</td>
              <td class="fw-bold text-dark">{{ farm.farmName }}</td>
              <td>{{ farm.location || '-' }}</td>
              <td><span class="badge bg-light text-dark border">{{ farm.ownerId || '-' }}</span></td>
              <td><span class="badge bg-light text-dark border">{{ farm.partnerId || '-' }}</span></td>
              <td>{{ farm.shedCount || 0 }} Sheds</td>
              <td class="fw-bold text-primary">{{ farm.totalCapacity | number }} Birds</td>
              <td>
                <span [class]="farm.active ? 'badge badge-active' : 'badge badge-inactive'">
                  {{ farm.active ? 'ACTIVE' : 'INACTIVE' }}
                </span>
              </td>
              <td>
                <div class="btn-group btn-group-sm">
                  <button *ngIf="!farm.active" class="btn btn-success btn-sm rounded-pill me-1" (click)="toggleActivate(farm)">
                    <i class="bi bi-check-circle me-1"></i>Activate
                  </button>
                  <button *ngIf="farm.active" class="btn btn-warning btn-sm rounded-pill me-1 text-white" (click)="toggleActivate(farm)">
                    <i class="bi bi-slash-circle me-1"></i>Deactivate
                  </button>
                  <button class="btn btn-outline-danger btn-sm rounded-pill" (click)="deleteFarm(farm)">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
            <tr *ngIf="farms.length === 0">
              <td colspan="10" class="text-center text-muted py-4">No farms found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal for Adding New Farm -->
    <div class="modal show d-block" tabindex="-1" *ngIf="showModal" style="background: rgba(0,0,0,0.5); z-index: 1055;">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content rounded-4 p-3 shadow-lg border-0">
          <div class="modal-header border-0 pb-0">
            <h5 class="modal-title fw-bold">Add New Farm</h5>
            <button type="button" class="btn-close" (click)="closeModal()"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-12">
                <label class="form-label small fw-semibold">Farm Name</label>
                <input type="text" class="form-control" [(ngModel)]="newFarm.farmName">
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold">Location / Address</label>
                <input type="text" class="form-control" [(ngModel)]="newFarm.location">
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Owner</label>
                <select class="form-select" [(ngModel)]="newFarm.ownerId">
                  <option *ngFor="let o of owners" [value]="o.ownerId">{{ o.ownerName }} ({{ o.ownerId }})</option>
                </select>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Partner</label>
                <select class="form-select" [(ngModel)]="newFarm.partnerId">
                  <option *ngFor="let p of partners" [value]="p.partnerId">{{ p.partnerName }} ({{ p.partnerId }})</option>
                </select>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Shed Count</label>
                <input type="number" class="form-control" [(ngModel)]="newFarm.shedCount">
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Total Capacity (Birds)</label>
                <input type="number" class="form-control" [(ngModel)]="newFarm.totalCapacity">
              </div>
            </div>
          </div>
          <div class="modal-footer border-0 pt-0">
            <button type="button" class="btn btn-light rounded-pill" (click)="closeModal()">Cancel</button>
            <button type="button" class="btn btn-primary rounded-pill px-4" (click)="saveFarm()">Save Farm</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class FarmsComponent implements OnInit {
  farms: Farm[] = [];
  owners: Owner[] = [];
  partners: Partner[] = [];
  showModal = false;
  newFarm: Farm = { farmName: '', active: true, shedCount: 2, totalCapacity: 10000 };

  uploading: string | null = null;
  photoMessage = '';
  photoError = false;

  constructor(private api: ApiService, private images: ImageService) {}

  private replaceFarm(updated: Farm) {
    this.farms = this.farms.map(f => (f.farmId === updated.farmId ? updated : f));
  }

  onFarmPhoto(farm: Farm, event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file || !farm.farmId) return;
    const problem = this.images.validate(file);
    if (problem) {
      this.photoMessage = problem;
      this.photoError = true;
      return;
    }
    this.uploading = farm.farmId;
    this.images.uploadFarmPhoto(farm.farmId, file).subscribe({
      next: updated => {
        this.uploading = null;
        this.replaceFarm(updated);
        this.photoMessage = `Photo saved for ${farm.farmName}.`;
        this.photoError = false;
      },
      error: err => {
        this.uploading = null;
        this.photoMessage = err?.error?.message || 'Could not upload the photo.';
        this.photoError = true;
      }
    });
  }

  removeFarmPhoto(farm: Farm) {
    if (!farm.farmId || !confirm(`Remove the photo of ${farm.farmName}?`)) return;
    this.images.deleteFarmPhoto(farm.farmId).subscribe({
      next: updated => {
        this.replaceFarm(updated);
        this.photoMessage = '';
      },
      error: err => {
        this.photoMessage = err?.error?.message || 'Could not remove the photo.';
        this.photoError = true;
      }
    });
  }

  ngOnInit() {
    this.loadFarms();
    this.api.getOwners().subscribe(res => this.owners = res);
    this.api.getPartners().subscribe(res => this.partners = res);
  }

  loadFarms() {
    this.api.getFarms().subscribe({
      next: (res) => this.farms = res,
      error: (err) => console.error(err)
    });
  }

  toggleActivate(farm: Farm) {
    if (!farm.id && !farm.farmId) return;
    const targetId = farm.id || farm.farmId!;
    if (farm.active) {
      this.api.deactivateFarm(targetId).subscribe(() => this.loadFarms());
    } else {
      this.api.activateFarm(targetId).subscribe(() => this.loadFarms());
    }
  }

  deleteFarm(farm: Farm) {
    if (confirm(`Are you sure you want to delete farm ${farm.farmName}?`)) {
      this.api.deleteFarm(farm.id || farm.farmId!).subscribe(() => this.loadFarms());
    }
  }

  openAddModal() {
    this.newFarm = { farmName: '', active: true, shedCount: 2, totalCapacity: 10000, ownerId: this.owners[0]?.ownerId, partnerId: this.partners[0]?.partnerId };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  saveFarm() {
    this.api.createFarm(this.newFarm).subscribe(() => {
      this.closeModal();
      this.loadFarms();
    });
  }
}
