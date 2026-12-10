import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Owner, Partner } from '../../models/models';

@Component({
  selector: 'app-owners-partners',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="row g-4">
      <!-- Owners Section -->
      <div class="col-md-6">
        <div class="card-custom">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0"><i class="bi bi-person-badge text-primary me-2"></i>Farm Owners</h5>
            <button class="btn btn-sm btn-outline-primary rounded-pill" (click)="openAddOwnerModal()">
              <i class="bi bi-plus me-1"></i>Add Owner
            </button>
          </div>
          <div class="table-responsive">
            <table class="table table-custom align-middle">
              <thead>
                <tr>
                  <th>Owner ID</th>
                  <th>Name</th>
                  <th>Company</th>
                  <th>Ownership %</th>
                  <th>Tax ID</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let o of owners">
                  <td class="fw-bold">{{ o.ownerId || o.id }}</td>
                  <td class="fw-semibold">{{ o.ownerName }}</td>
                  <td>{{ o.companyName || '-' }}</td>
                  <td><span class="badge bg-primary-subtle text-primary">{{ o.ownershipPercent || 100 }}%</span></td>
                  <td class="small">{{ o.taxId || '-' }}</td>
                </tr>
                <tr *ngIf="owners.length === 0">
                  <td colspan="5" class="text-center text-muted py-3">No owners recorded.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Partners Section -->
      <div class="col-md-6">
        <div class="card-custom">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0"><i class="bi bi-handbag text-success me-2"></i>Business Partners</h5>
            <button class="btn btn-sm btn-outline-success rounded-pill" (click)="openAddPartnerModal()">
              <i class="bi bi-plus me-1"></i>Add Partner
            </button>
          </div>
          <div class="table-responsive">
            <table class="table table-custom align-middle">
              <thead>
                <tr>
                  <th>Partner ID</th>
                  <th>Partner Name</th>
                  <th>Type</th>
                  <th>Commission %</th>
                  <th>Agreement</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let p of partners">
                  <td class="fw-bold">{{ p.partnerId || p.id }}</td>
                  <td class="fw-semibold">{{ p.partnerName }}</td>
                  <td>{{ p.partnerType || 'General' }}</td>
                  <td><span class="badge bg-success-subtle text-success">{{ p.commissionRate || 0 }}%</span></td>
                  <td class="small">{{ p.agreementDate || '-' }}</td>
                </tr>
                <tr *ngIf="partners.length === 0">
                  <td colspan="5" class="text-center text-muted py-3">No partners recorded.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal for Adding Owner -->
    <div class="modal show d-block" tabindex="-1" *ngIf="showOwnerModal" style="background: rgba(0,0,0,0.5); z-index: 1055;">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content rounded-4 p-3 shadow-lg border-0">
          <div class="modal-header border-0 pb-0">
            <h5 class="modal-title fw-bold">Add Farm Owner</h5>
            <button type="button" class="btn-close" (click)="closeOwnerModal()"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label small fw-semibold">Owner Name</label>
              <input type="text" class="form-control" [(ngModel)]="newOwner.ownerName">
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold">Company Name</label>
              <input type="text" class="form-control" [(ngModel)]="newOwner.companyName">
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold">Tax ID</label>
              <input type="text" class="form-control" [(ngModel)]="newOwner.taxId">
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold">Ownership Percent (%)</label>
              <input type="number" class="form-control" [(ngModel)]="newOwner.ownershipPercent">
            </div>
          </div>
          <div class="modal-footer border-0 pt-0">
            <button type="button" class="btn btn-light rounded-pill" (click)="closeOwnerModal()">Cancel</button>
            <button type="button" class="btn btn-primary rounded-pill px-4" (click)="saveOwner()">Save Owner</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal for Adding Partner -->
    <div class="modal show d-block" tabindex="-1" *ngIf="showPartnerModal" style="background: rgba(0,0,0,0.5); z-index: 1055;">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content rounded-4 p-3 shadow-lg border-0">
          <div class="modal-header border-0 pb-0">
            <h5 class="modal-title fw-bold">Add Business Partner</h5>
            <button type="button" class="btn-close" (click)="closePartnerModal()"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label small fw-semibold">Partner Name</label>
              <input type="text" class="form-control" [(ngModel)]="newPartner.partnerName">
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold">Partner Type</label>
              <input type="text" class="form-control" [(ngModel)]="newPartner.partnerType" placeholder="Feed Supplier / Feed Distributor / Dealer">
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold">Commission Rate (%)</label>
              <input type="number" class="form-control" [(ngModel)]="newPartner.commissionRate">
            </div>
          </div>
          <div class="modal-footer border-0 pt-0">
            <button type="button" class="btn btn-light rounded-pill" (click)="closePartnerModal()">Cancel</button>
            <button type="button" class="btn btn-success rounded-pill px-4" (click)="savePartner()">Save Partner</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class OwnersPartnersComponent implements OnInit {
  owners: Owner[] = [];
  partners: Partner[] = [];
  showOwnerModal = false;
  showPartnerModal = false;
  newOwner: Owner = { ownerName: '', ownershipPercent: 100 };
  newPartner: Partner = { partnerName: '', commissionRate: 5 };

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.api.getOwners().subscribe(res => this.owners = res);
    this.api.getPartners().subscribe(res => this.partners = res);
  }

  openAddOwnerModal() {
    this.newOwner = { ownerName: '', ownershipPercent: 100 };
    this.showOwnerModal = true;
  }
  closeOwnerModal() { this.showOwnerModal = false; }
  saveOwner() {
    this.api.createOwner(this.newOwner).subscribe(() => {
      this.closeOwnerModal();
      this.loadData();
    });
  }

  openAddPartnerModal() {
    this.newPartner = { partnerName: '', commissionRate: 5 };
    this.showPartnerModal = true;
  }
  closePartnerModal() { this.showPartnerModal = false; }
  savePartner() {
    this.api.createPartner(this.newPartner).subscribe(() => {
      this.closePartnerModal();
      this.loadData();
    });
  }
}
