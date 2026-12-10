import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AdPost } from '../../models/models';

@Component({
  selector: 'app-post-ads',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card-custom">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h5 class="fw-bold mb-1"><i class="bi bi-megaphone me-2 text-primary"></i>Post Ad & Market Announcements</h5>
          <p class="text-muted small mb-0">Publish commercial ads, feed offers, egg wholesale listings, and equipment deals for farmers</p>
        </div>
        <button class="btn btn-primary rounded-pill px-4" (click)="openAddModal()">
          <i class="bi bi-plus-circle me-2"></i>Create New Post Ad
        </button>
      </div>

      <!-- Post Ads Table -->
      <div class="table-responsive">
        <table class="table table-custom align-middle">
          <thead>
            <tr>
              <th>Ad ID</th>
              <th>Title</th>
              <th>Category</th>
              <th>Price (₹)</th>
              <th>Contact Phone</th>
              <th>Status</th>
              <th>Date Posted</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let ad of adPosts">
              <td class="fw-bold">{{ ad.adId || ad.id }}</td>
              <td class="fw-bold text-dark">
                {{ ad.title }}
                <div class="small text-muted fw-normal">{{ ad.description }}</div>
              </td>
              <td>
                <span class="badge" [ngClass]="{
                  'bg-primary-subtle text-primary': ad.category === 'Feed Sale',
                  'bg-warning-subtle text-warning-emphasis': ad.category === 'Egg Wholesale',
                  'bg-danger-subtle text-danger': ad.category === 'Medicine Offer',
                  'bg-info-subtle text-info': ad.category === 'Chicks Booking',
                  'bg-secondary-subtle text-secondary': ad.category === 'Equipment'
                }">{{ ad.category }}</span>
              </td>
              <td class="fw-bold text-success">
                {{ ad.price ? ('₹ ' + (ad.price | number:'1.2-2')) : 'Market Price' }}
              </td>
              <td>{{ ad.phoneNumber || '-' }}</td>
              <td>
                <span [class]="ad.status === 'ACTIVE' ? 'badge badge-active' : 'badge badge-inactive'">
                  {{ ad.status }}
                </span>
              </td>
              <td class="small text-muted">{{ ad.createdDate | date:'short' }}</td>
              <td>
                <div class="btn-group btn-group-sm">
                  <button *ngIf="ad.status !== 'ACTIVE'" class="btn btn-success btn-sm rounded-pill me-1" (click)="toggleStatus(ad)">
                    <i class="bi bi-check-circle me-1"></i>Activate
                  </button>
                  <button *ngIf="ad.status === 'ACTIVE'" class="btn btn-warning btn-sm rounded-pill me-1 text-white" (click)="toggleStatus(ad)">
                    <i class="bi bi-slash-circle me-1"></i>Deactivate
                  </button>
                  <button class="btn btn-outline-danger btn-sm rounded-pill" (click)="deleteAd(ad)">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
            <tr *ngIf="adPosts.length === 0">
              <td colspan="8" class="text-center text-muted py-4">No active market ads or announcements found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal for Adding New Post Ad -->
    <div class="modal show d-block" tabindex="-1" *ngIf="showModal" style="background: rgba(0,0,0,0.5); z-index: 1055;">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content rounded-4 p-3 shadow-lg border-0">
          <div class="modal-header border-0 pb-0">
            <h5 class="modal-title fw-bold"><i class="bi bi-megaphone me-2 text-primary"></i>Create Commercial Post Ad</h5>
            <button type="button" class="btn-close" (click)="closeModal()"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-12">
                <label class="form-label small fw-semibold">Ad Title</label>
                <input type="text" class="form-control" [(ngModel)]="newAd.title" placeholder="e.g. Premium Layer Phase 1 Feed (50kg Bags)">
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Category</label>
                <select class="form-select" [(ngModel)]="newAd.category">
                  <option value="Feed Sale">Feed Sale</option>
                  <option value="Egg Wholesale">Egg Wholesale</option>
                  <option value="Medicine Offer">Medicine Offer</option>
                  <option value="Chicks Booking">Chicks Booking</option>
                  <option value="Equipment">Equipment</option>
                </select>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Price (₹)</label>
                <input type="number" class="form-control" [(ngModel)]="newAd.price" placeholder="1650">
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold">Contact Phone Number</label>
                <input type="text" class="form-control" [(ngModel)]="newAd.phoneNumber" placeholder="+91 9876543210">
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold">Description & Deal Details</label>
                <textarea class="form-control" rows="3" [(ngModel)]="newAd.description" placeholder="Enter details about delivery, stock availability, discounts..."></textarea>
              </div>
            </div>
          </div>
          <div class="modal-footer border-0 pt-0">
            <button type="button" class="btn btn-light rounded-pill" (click)="closeModal()">Cancel</button>
            <button type="button" class="btn btn-primary rounded-pill px-4" (click)="saveAd()">Publish Post Ad</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PostAdsComponent implements OnInit {
  adPosts: AdPost[] = [];
  showModal = false;
  newAd: AdPost = {
    title: '',
    category: 'Feed Sale',
    description: '',
    price: 1500,
    phoneNumber: '9876543210',
    status: 'ACTIVE'
  };

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadAdPosts();
  }

  loadAdPosts() {
    this.api.getAdPosts().subscribe({
      next: (res) => this.adPosts = res,
      error: (err) => console.error(err)
    });
  }

  toggleStatus(ad: AdPost) {
    const targetId = ad.id || ad.adId;
    if (!targetId) return;
    const updatedStatus = ad.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.api.updateAdPost(targetId, { ...ad, status: updatedStatus }).subscribe(() => this.loadAdPosts());
  }

  deleteAd(ad: AdPost) {
    if (confirm(`Are you sure you want to delete ad post "${ad.title}"?`)) {
      this.api.deleteAdPost(ad.id || ad.adId!).subscribe(() => this.loadAdPosts());
    }
  }

  openAddModal() {
    this.newAd = {
      title: '',
      category: 'Feed Sale',
      description: '',
      price: 1500,
      phoneNumber: '9876543210',
      status: 'ACTIVE'
    };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  saveAd() {
    this.api.createAdPost(this.newAd).subscribe(() => {
      this.closeModal();
      this.loadAdPosts();
    });
  }
}
