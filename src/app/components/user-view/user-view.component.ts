import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AdPost, FarmData, User, UserOverview } from '../../models/models';
import { AuthImageComponent } from '../shared/auth-image.component';

type Tab = 'farms' | 'partners' | 'profile' | 'ads';

/** One user with their farms (and each farm's data), partners, profile and ads. */
@Component({
  selector: 'app-user-view',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, AuthImageComponent],
  styles: [`
    .kpi { font-size: .72rem; font-weight: 700; letter-spacing: .05em; color: #8a94a6; text-transform: uppercase; }
    .farm-card { border: 1px solid #e9edf5; border-radius: 16px; background: #fff; }
    .mini-stat { background: #f6f8fc; border-radius: 12px; padding: 10px 12px; }
    .mini-stat .v { font-weight: 700; font-size: 1.05rem; }
    .mini-stat .l { font-size: .72rem; color: #8a94a6; }
  `],
  template: `
    <div *ngIf="loading" class="text-center text-muted py-5"><div class="spinner-border text-primary"></div></div>
    <div *ngIf="error" class="alert alert-danger rounded-4">
      {{ error }} <a routerLink="/users" class="alert-link ms-2">Back to users</a>
    </div>

    <div class="container-fluid p-0" *ngIf="data && user">
      <!-- Header -->
      <div class="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-4 bg-white p-3 rounded-4 shadow-sm">
        <div class="d-flex align-items-center gap-3">
          <button type="button" class="btn btn-light rounded-circle p-2 d-flex align-items-center justify-content-center"
                  style="width: 40px; height: 40px;" (click)="back()" aria-label="Back to users">
            <i class="bi bi-arrow-left fs-5"></i>
          </button>
          <app-auth-image [photoId]="user.photoId" [size]="56" [initial]="(user.firstName || '?').charAt(0).toUpperCase()" alt="Profile picture"></app-auth-image>
          <div>
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <h4 class="fw-bold mb-0 text-dark">{{ user.firstName }} {{ user.lastName }}</h4>
              <span class="badge" [ngClass]="roleClass(user.role)">{{ roleLabel(user.role) }}</span>
              <span [class]="user.active ? 'badge badge-active' : 'badge badge-inactive'">{{ user.active ? 'ACTIVE' : 'INACTIVE' }}</span>
            </div>
            <small class="text-muted">
              {{ user.userId }}
              <ng-container *ngIf="user.phoneNumber"> · <i class="bi bi-telephone"></i> {{ user.dialCode }} {{ user.phoneNumber }}</ng-container>
              <ng-container *ngIf="user.email"> · <i class="bi bi-envelope"></i> {{ user.email }}</ng-container>
            </small>
          </div>
        </div>
        <button *ngIf="!user.active" class="btn btn-success rounded-pill px-3" (click)="toggleActivate()">
          <i class="bi bi-check-circle me-1"></i>Activate account
        </button>
        <button *ngIf="user.active" class="btn btn-warning text-white rounded-pill px-3" (click)="toggleActivate()">
          <i class="bi bi-slash-circle me-1"></i>Deactivate account
        </button>
      </div>

      <!-- Totals -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-lg-2"><div class="card-custom h-100">
          <div class="kpi">Farms</div><h3 class="fw-bold my-1 kpi-value text-primary">{{ data.totals.farms }}</h3>
          <small class="text-muted">{{ data.totals.totalCapacity | number }} capacity</small>
        </div></div>
        <div class="col-6 col-lg-2"><div class="card-custom h-100">
          <div class="kpi">Live birds</div><h3 class="fw-bold my-1 kpi-value text-success">{{ data.totals.liveBirds | number }}</h3>
          <small class="text-muted">{{ data.totals.runningFlocks }} running flocks</small>
        </div></div>
        <div class="col-6 col-lg-2"><div class="card-custom h-100">
          <div class="kpi">Partners</div><h3 class="fw-bold my-1 kpi-value text-info">{{ data.totals.partners }}</h3>
          <small class="text-muted">working with these farms</small>
        </div></div>
        <div class="col-6 col-lg-2"><div class="card-custom h-100">
          <div class="kpi">Feed stock</div>
          <h3 class="fw-bold my-1 kpi-value" [class.text-danger]="data.totals.feedStockKg < 0">{{ data.totals.feedStockKg | number:'1.0-1' }} kg</h3>
          <small class="text-muted">all farms</small>
        </div></div>
        <div class="col-6 col-lg-2"><div class="card-custom h-100">
          <div class="kpi">Egg stock</div><h3 class="fw-bold my-1 kpi-value text-warning">{{ data.totals.eggStock | number }}</h3>
          <small class="text-muted">{{ trays(data.totals.eggStock) }} trays</small>
        </div></div>
        <div class="col-6 col-lg-2"><div class="card-custom h-100">
          <div class="kpi">Profit / loss</div>
          <h3 class="fw-bold my-1 kpi-value" [class.text-success]="data.totals.profit >= 0" [class.text-danger]="data.totals.profit < 0">₹ {{ data.totals.profit | number:'1.0-0' }}</h3>
          <small class="text-muted">₹ {{ data.totals.totalSales | number:'1.0-0' }} sales</small>
        </div></div>
      </div>

      <div class="card-custom">
        <ul class="nav nav-pills mb-4 gap-2 flex-wrap" role="tablist">
          <li class="nav-item" *ngFor="let t of tabs">
            <button type="button" class="nav-link rounded-pill" [class.active]="tab === t.id" (click)="tab = t.id" role="tab" [attr.aria-selected]="tab === t.id">
              <i class="bi me-1" [ngClass]="t.icon"></i>{{ t.label }}
              <span *ngIf="t.count !== undefined" class="badge rounded-pill ms-1" [ngClass]="tab === t.id ? 'bg-white text-primary' : 'bg-light text-dark'">{{ t.count }}</span>
            </button>
          </li>
        </ul>

        <!-- Farms with their data -->
        <div *ngIf="tab === 'farms'">
          <div *ngIf="data.farms.length === 0" class="text-center text-muted py-4">This user has no farms.</div>
          <div class="farm-card p-3 mb-3" *ngFor="let fd of data.farms">
            <div class="d-flex flex-wrap gap-3 align-items-center">
              <app-auth-image [photoId]="fd.farm.photoId" [size]="64" shape="rounded" icon="bi-house-door" [alt]="fd.farm.farmName + ' photo'"></app-auth-image>
              <div class="flex-grow-1">
                <div class="d-flex align-items-center gap-2 flex-wrap">
                  <h6 class="fw-bold mb-0">{{ fd.farm.farmName }}</h6>
                  <span class="badge bg-light text-dark border">{{ fd.farm.farmId }}</span>
                  <span class="badge" [ngClass]="relationClass(fd.relation)">{{ relationLabel(fd.relation) }}</span>
                  <span [class]="fd.farm.active ? 'badge badge-active' : 'badge badge-inactive'">{{ fd.farm.active ? 'ACTIVE' : 'INACTIVE' }}</span>
                </div>
                <div class="small text-muted mt-1">
                  <i class="bi bi-geo-alt"></i> {{ fd.farm.location || 'No location' }}
                  · {{ fd.farm.shedCount || 0 }} sheds · {{ fd.farm.totalCapacity | number }} capacity
                  <ng-container *ngIf="fd.partner"> · <i class="bi bi-briefcase"></i> Partner: {{ fd.partner.partnerName }}</ng-container>
                  <ng-container *ngIf="fd.owner"> · <i class="bi bi-person-badge"></i> Owner: {{ fd.owner.ownerName }}</ng-container>
                </div>
              </div>
              <button type="button" class="btn btn-outline-primary btn-sm rounded-pill" (click)="toggleFarm(fd)"
                      [attr.aria-expanded]="isOpen(fd)">
                <i class="bi" [ngClass]="isOpen(fd) ? 'bi-chevron-up' : 'bi-chevron-down'"></i>
                {{ isOpen(fd) ? 'Hide farm data' : 'Show farm data' }}
              </button>
            </div>

            <div class="row g-2 mt-2">
              <div class="col-6 col-md-2"><div class="mini-stat"><div class="v">{{ fd.liveBirds | number }}</div><div class="l">Live birds</div></div></div>
              <div class="col-6 col-md-2"><div class="mini-stat"><div class="v">{{ fd.runningFlocks }}</div><div class="l">Running flocks</div></div></div>
              <div class="col-6 col-md-2"><div class="mini-stat"><div class="v" [class.text-danger]="fd.feedStockKg < 0">{{ fd.feedStockKg | number:'1.0-1' }} kg</div><div class="l">Feed stock</div></div></div>
              <div class="col-6 col-md-2"><div class="mini-stat"><div class="v">{{ fd.eggStock | number }}</div><div class="l">Egg stock</div></div></div>
              <div class="col-6 col-md-2"><div class="mini-stat"><div class="v">₹ {{ fd.totalExpenses | number:'1.0-0' }}</div><div class="l">Expenses</div></div></div>
              <div class="col-6 col-md-2"><div class="mini-stat"><div class="v" [class.text-success]="fd.profit >= 0" [class.text-danger]="fd.profit < 0">₹ {{ fd.profit | number:'1.0-0' }}</div><div class="l">Profit (sales ₹ {{ fd.totalSales | number:'1.0-0' }})</div></div></div>
            </div>

            <div *ngIf="isOpen(fd)" class="mt-3">
              <h6 class="fw-bold small text-uppercase text-muted mb-2">Flocks</h6>
              <div class="table-responsive mb-3">
                <table class="table table-custom table-sm align-middle mb-0">
                  <thead>
                    <tr><th>Batch</th><th>Breed</th><th>Shed</th><th>Age</th><th>Live / received</th><th>Mortality (7 days)</th><th>Production (last)</th><th>Last entry</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let fl of fd.flocks">
                      <td class="fw-semibold">{{ fl.flock.batchName }} <span class="text-muted small">{{ fl.flock.flockId }}</span></td>
                      <td>{{ fl.flock.breed || '-' }}</td>
                      <td>{{ fl.flock.shedNo || '-' }}</td>
                      <td>Week {{ fl.ageWeeks }} <span class="text-muted small">(day {{ fl.ageDays }})</span></td>
                      <td>{{ fl.flock.currentBirds | number }} / {{ fl.flock.initialBirds | number }}</td>
                      <td [class.text-danger]="fl.mortalityLast7Days > 0">{{ fl.mortalityLast7Days }}</td>
                      <td>{{ fl.lastProductionPct != null ? (fl.lastProductionPct | number:'1.1-1') + '%' : '-' }}</td>
                      <td>{{ fl.lastLogDate ? (fl.lastLogDate | date:'dd MMM') : 'No entries' }}</td>
                      <td><span class="badge bg-light text-dark border">{{ fl.flock.status }}</span></td>
                    </tr>
                    <tr *ngIf="fd.flocks.length === 0"><td colspan="9" class="text-center text-muted py-3">No flocks on this farm.</td></tr>
                  </tbody>
                </table>
              </div>

              <h6 class="fw-bold small text-uppercase text-muted mb-2">Daily records, last 14 days</h6>
              <div class="table-responsive">
                <table class="table table-custom table-sm align-middle mb-0">
                  <thead>
                    <tr><th>Date</th><th>Flock</th><th>Mortality</th><th>Culls</th><th>Eggs</th><th>Production</th><th>Feed</th><th>Birds</th></tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let l of fd.recentLogs">
                      <td>{{ l.logDate | date:'dd MMM yyyy' }}</td>
                      <td>{{ l.batchName }}</td>
                      <td [class.text-danger]="l.mortality > 0">{{ l.mortality }}</td>
                      <td>{{ l.culls }}</td>
                      <td>{{ l.eggs | number }}</td>
                      <td>{{ l.productionPct | number:'1.1-1' }}%</td>
                      <td>{{ l.feedKg | number:'1.0-1' }} kg</td>
                      <td>{{ l.birds | number }}</td>
                    </tr>
                    <tr *ngIf="fd.recentLogs.length === 0"><td colspan="8" class="text-center text-muted py-3">No daily records in the last 14 days.</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- Partners -->
        <div *ngIf="tab === 'partners'">
          <div class="table-responsive">
            <table class="table table-custom align-middle mb-0">
              <thead>
                <tr><th>Partner</th><th>Type</th><th>Commission</th><th>Since</th><th>Contact</th><th>Farms served</th><th>Status</th></tr>
              </thead>
              <tbody>
                <tr *ngFor="let p of data.partners">
                  <td class="fw-semibold">{{ p.partner.partnerName }} <span class="text-muted small">{{ p.partner.partnerId }}</span></td>
                  <td>{{ p.partner.partnerType || '-' }}</td>
                  <td>{{ p.partner.commissionRate != null ? p.partner.commissionRate + '%' : '-' }}</td>
                  <td>{{ p.partner.agreementDate ? (p.partner.agreementDate | date:'dd MMM yyyy') : '-' }}</td>
                  <td>
                    <ng-container *ngIf="p.partnerUser; else noUser">
                      <a [routerLink]="['/users', p.partnerUser.userId]" class="fw-semibold">{{ p.partnerUser.firstName }} {{ p.partnerUser.lastName }}</a>
                      <div class="small text-muted">{{ p.partnerUser.phoneNumber }} {{ p.partnerUser.email }}</div>
                    </ng-container>
                    <ng-template #noUser><span class="text-muted">-</span></ng-template>
                  </td>
                  <td><span *ngFor="let n of p.farmNames" class="badge bg-light text-dark border me-1">{{ n }}</span></td>
                  <td><span class="badge bg-light text-dark border">{{ p.partner.status }}</span></td>
                </tr>
                <tr *ngIf="data.partners.length === 0"><td colspan="7" class="text-center text-muted py-4">No partners work with this user's farms.</td></tr>
              </tbody>
            </table>
          </div>

          <ng-container *ngIf="data.ownerProfiles.length || data.partnerProfiles.length">
            <h6 class="fw-bold small text-uppercase text-muted mt-4 mb-2">This user's own business records</h6>
            <div class="row g-3">
              <div class="col-md-6" *ngFor="let o of data.ownerProfiles">
                <div class="farm-card p-3">
                  <div class="fw-bold"><i class="bi bi-person-badge me-1 text-primary"></i>Owner: {{ o.ownerName }}</div>
                  <div class="small text-muted">{{ o.companyName || 'No company' }} · Tax ID {{ o.taxId || '-' }} · {{ o.ownershipPercent ?? 0 }}% share</div>
                </div>
              </div>
              <div class="col-md-6" *ngFor="let p of data.partnerProfiles">
                <div class="farm-card p-3">
                  <div class="fw-bold"><i class="bi bi-briefcase me-1 text-info"></i>Partner: {{ p.partnerName }}</div>
                  <div class="small text-muted">{{ p.partnerType || '-' }} · {{ p.commissionRate ?? 0 }}% commission · since {{ p.agreementDate ? (p.agreementDate | date:'dd MMM yyyy') : '-' }}</div>
                </div>
              </div>
            </div>
          </ng-container>
        </div>

        <!-- Profile -->
        <div *ngIf="tab === 'profile'" class="row g-3">
          <div class="col-md-6">
            <label class="form-label small fw-semibold" for="u-first">First name</label>
            <input id="u-first" class="form-control" [(ngModel)]="edit.firstName">
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-semibold" for="u-last">Last name</label>
            <input id="u-last" class="form-control" [(ngModel)]="edit.lastName">
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-semibold" for="u-email">Email</label>
            <input id="u-email" type="email" class="form-control" [(ngModel)]="edit.email">
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-semibold" for="u-phone">Phone number</label>
            <input id="u-phone" class="form-control" [(ngModel)]="edit.phoneNumber">
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-semibold" for="u-role">Role</label>
            <select id="u-role" class="form-select" [(ngModel)]="edit.role">
              <option value="FARM_MANAGER">Farm manager</option>
              <option value="OWNER">Owner</option>
              <option value="PARTNER">Partner</option>
            </select>
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-semibold" for="u-pass">New password</label>
            <input id="u-pass" type="password" class="form-control" [(ngModel)]="edit.password" placeholder="Leave empty to keep" autocomplete="new-password">
          </div>
          <div class="col-12">
            <label class="form-label small fw-semibold" for="u-address">Address / location</label>
            <input id="u-address" class="form-control" [(ngModel)]="edit.address">
          </div>
          <div class="col-12 mt-3 d-flex align-items-center gap-3">
            <button class="btn btn-primary rounded-pill px-4" (click)="saveProfile()"><i class="bi bi-save me-2"></i>Save changes</button>
            <span *ngIf="saveMsg" class="small fw-semibold" [class.text-success]="!saveError" [class.text-danger]="saveError">{{ saveMsg }}</span>
          </div>
        </div>

        <!-- Ads -->
        <div *ngIf="tab === 'ads'">
          <div class="table-responsive">
            <table class="table table-custom align-middle mb-0">
              <thead>
                <tr><th>Title</th><th>Category</th><th>Price (₹)</th><th>Phone</th><th>Status</th></tr>
              </thead>
              <tbody>
                <tr *ngFor="let ad of ads">
                  <td class="fw-bold text-dark">{{ ad.title }}</td>
                  <td><span class="badge bg-primary-subtle text-primary">{{ ad.category }}</span></td>
                  <td class="fw-bold text-success">₹ {{ ad.price | number:'1.2-2' }}</td>
                  <td>{{ ad.phoneNumber }}</td>
                  <td><span [class]="ad.status === 'ACTIVE' ? 'badge badge-active' : 'badge badge-inactive'">{{ ad.status }}</span></td>
                </tr>
                <tr *ngIf="ads.length === 0"><td colspan="5" class="text-center text-muted py-4">This user has no marketplace ads.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `
})
export class UserViewComponent implements OnInit {
  data: UserOverview | null = null;
  ads: AdPost[] = [];
  edit: User = { firstName: '', lastName: '', email: '', role: '', active: true };
  tab: Tab = 'farms';
  loading = true;
  error = '';
  saveMsg = '';
  saveError = false;
  private openFarms = new Set<string>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private api: ApiService
  ) {}

  get user(): User | null {
    return this.data?.user ?? null;
  }

  get tabs(): { id: Tab; label: string; icon: string; count?: number }[] {
    return [
      { id: 'farms', label: 'Farms & farm data', icon: 'bi-house-door', count: this.data?.farms.length ?? 0 },
      { id: 'partners', label: 'Partners', icon: 'bi-briefcase', count: this.data?.partners.length ?? 0 },
      { id: 'profile', label: 'Profile', icon: 'bi-person' },
      { id: 'ads', label: 'Ads', icon: 'bi-megaphone', count: this.ads.length }
    ];
  }

  ngOnInit() {
    // Re-load when moving from one user to another (e.g. clicking a partner's name).
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) this.load(id);
    });
  }

  private load(id: string) {
    this.loading = true;
    this.error = '';
    this.data = null;
    this.tab = 'farms';
    this.api.getUserOverview(id).subscribe({
      next: overview => {
        this.data = overview;
        this.edit = { ...overview.user, password: undefined };
        this.openFarms = new Set(overview.farms.slice(0, 1).map(f => this.key(f)));
        this.loading = false;
        this.api.getAdPosts(overview.user.userId).subscribe({ next: ads => this.ads = ads, error: () => this.ads = [] });
      },
      error: err => {
        this.loading = false;
        this.error = err.status === 404 ? 'This user was not found or is not in your account.' : (err.error?.message || 'Could not load this user.');
      }
    });
  }

  private key(fd: FarmData): string {
    return fd.farm.farmId || fd.farm.id || fd.farm.farmName;
  }

  isOpen(fd: FarmData): boolean {
    return this.openFarms.has(this.key(fd));
  }

  toggleFarm(fd: FarmData) {
    const k = this.key(fd);
    if (this.openFarms.has(k)) this.openFarms.delete(k);
    else this.openFarms.add(k);
  }

  back() {
    // Return to the list with its filters when we came from it; otherwise open the list.
    if (window.history.length > 1) this.location.back();
    else this.router.navigate(['/users']);
  }

  trays(eggs: number): number {
    return Math.floor((eggs || 0) / 30);
  }

  roleLabel(role: string): string {
    return ({ OWNER: 'Owner', FARM_MANAGER: 'Farm manager', PARTNER: 'Partner', ADMIN: 'Admin' } as Record<string, string>)[role] ?? role;
  }

  roleClass(role: string): string {
    return ({
      FARM_MANAGER: 'bg-primary-subtle text-primary',
      OWNER: 'bg-info-subtle text-info-emphasis',
      PARTNER: 'bg-secondary-subtle text-secondary'
    } as Record<string, string>)[role] ?? 'bg-light text-dark';
  }

  relationLabel(relation: string): string {
    return ({
      OWNER: 'Owns this farm',
      CREATED: 'Created by this user',
      PARTNER: 'Partner of this farm',
      ACCOUNT: 'Farm of this account'
    } as Record<string, string>)[relation] ?? relation;
  }

  relationClass(relation: string): string {
    return relation === 'PARTNER' ? 'bg-secondary-subtle text-secondary' : 'bg-success-subtle text-success';
  }

  toggleActivate() {
    const u = this.user;
    if (!u) return;
    const id = u.userId || u.id!;
    const call = u.active ? this.api.deactivateUser(id) : this.api.activateUser(id);
    call.subscribe({
      next: updated => { if (this.data) this.data = { ...this.data, user: updated }; },
      error: err => alert(err?.error?.message || 'Could not change this user.')
    });
  }

  saveProfile() {
    const u = this.user;
    if (!u) return;
    if (this.edit.password && this.edit.password.length < 8) {
      this.saveError = true;
      this.saveMsg = 'The new password must be at least 8 characters.';
      return;
    }
    this.api.updateUser(u.userId || u.id!, { ...this.edit, password: this.edit.password || undefined }).subscribe({
      next: updated => {
        if (this.data) this.data = { ...this.data, user: updated };
        this.edit = { ...updated, password: undefined };
        this.saveError = false;
        this.saveMsg = 'Changes saved.';
        setTimeout(() => this.saveMsg = '', 2500);
      },
      error: err => {
        this.saveError = true;
        this.saveMsg = err?.error?.message || 'Could not save the changes.';
      }
    });
  }
}
