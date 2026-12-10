import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/models';
import { AuthImageComponent } from '../shared/auth-image.component';

interface UserFilters {
  q: string;
  role: string;
  status: string;
  account: string;
  sort: string;
}

const EMPTY_FILTERS: UserFilters = { q: '', role: '', status: '', account: '', sort: 'name' };
const PAGE_SIZE = 15;

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, AuthImageComponent],
  template: `
    <div class="card-custom">
      <div class="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-3">
        <div>
          <h5 class="fw-bold mb-1"><i class="bi bi-people me-2 text-primary"></i>Users</h5>
          <p class="text-muted small mb-0">Farm owners, managers and partners. Click a user to see their farms, partners and farm data.</p>
        </div>
        <button class="btn btn-primary rounded-pill px-4" (click)="openAddModal()">
          <i class="bi bi-plus-circle me-2"></i>Add New User
        </button>
      </div>

      <!-- Filters -->
      <div class="row g-2 align-items-end mb-3">
        <div class="col-12 col-md-4">
          <label class="form-label small fw-semibold mb-1" for="f-search">Search</label>
          <div class="input-group">
            <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
            <input id="f-search" class="form-control" placeholder="Name, email, phone or user ID"
                   [(ngModel)]="filters.q" (ngModelChange)="applyFilters()">
          </div>
        </div>
        <div class="col-6 col-md-2">
          <label class="form-label small fw-semibold mb-1" for="f-role">Role</label>
          <select id="f-role" class="form-select" [(ngModel)]="filters.role" (ngModelChange)="applyFilters()">
            <option value="">All roles</option>
            <option value="OWNER">Owner</option>
            <option value="FARM_MANAGER">Farm manager</option>
            <option value="PARTNER">Partner</option>
          </select>
        </div>
        <div class="col-6 col-md-2">
          <label class="form-label small fw-semibold mb-1" for="f-status">Status</label>
          <select id="f-status" class="form-select" [(ngModel)]="filters.status" (ngModelChange)="applyFilters()">
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div class="col-6 col-md-2" *ngIf="isAdmin">
          <label class="form-label small fw-semibold mb-1" for="f-account">Account</label>
          <select id="f-account" class="form-select" [(ngModel)]="filters.account" (ngModelChange)="applyFilters()">
            <option value="">All accounts</option>
            <option *ngFor="let a of accounts" [value]="a.tenantId">{{ a.label }}</option>
          </select>
        </div>
        <div class="col-6 col-md-2">
          <label class="form-label small fw-semibold mb-1" for="f-sort">Sort by</label>
          <select id="f-sort" class="form-select" [(ngModel)]="filters.sort" (ngModelChange)="applyFilters()">
            <option value="name">Name (A-Z)</option>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="role">Role</option>
          </select>
        </div>
      </div>
      <div class="d-flex justify-content-between align-items-center mb-2 small text-muted">
        <span>{{ filtered.length }} of {{ users.length }} users</span>
        <button *ngIf="hasFilters" type="button" class="btn btn-link btn-sm p-0" (click)="clearFilters()">
          <i class="bi bi-x-circle me-1"></i>Clear filters
        </button>
      </div>

      <div class="table-responsive">
        <table class="table table-custom table-hover align-middle">
          <thead>
            <tr>
              <th>User</th>
              <th>Contact</th>
              <th>Role</th>
              <th *ngIf="isAdmin">Account</th>
              <th>Joined</th>
              <th>Status</th>
              <th class="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let user of page" (click)="open(user)" style="cursor: pointer;">
              <td>
                <div class="d-flex align-items-center gap-2">
                  <app-auth-image [photoId]="user.photoId" [size]="38" [initial]="(user.firstName || '?').charAt(0).toUpperCase()" alt=""></app-auth-image>
                  <div>
                    <div class="fw-semibold text-dark">{{ user.firstName }} {{ user.lastName }}</div>
                    <div class="small text-muted">{{ user.userId }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div class="small fw-medium">{{ user.email || '-' }}</div>
                <div class="small text-muted">{{ user.dialCode }} {{ user.phoneNumber }}</div>
              </td>
              <td>
                <span class="badge" [ngClass]="roleClass(user.role)">{{ roleLabel(user.role) }}</span>
              </td>
              <td *ngIf="isAdmin" class="small">{{ accountLabel(user.tenantId) }}</td>
              <td class="small text-muted">{{ user.createdDate | date:'dd MMM yyyy' }}</td>
              <td>
                <span [class]="user.active ? 'badge badge-active' : 'badge badge-inactive'">
                  {{ user.active ? 'ACTIVE' : 'INACTIVE' }}
                </span>
              </td>
              <td class="text-end" (click)="$event.stopPropagation()">
                <div class="btn-group btn-group-sm">
                  <button class="btn btn-outline-primary btn-sm rounded-pill me-1" (click)="open(user)">
                    <i class="bi bi-eye me-1"></i>View
                  </button>
                  <button *ngIf="!user.active" class="btn btn-success btn-sm rounded-pill me-1" (click)="toggleActivate(user)" title="Activate">
                    <i class="bi bi-check-circle"></i>
                  </button>
                  <button *ngIf="user.active" class="btn btn-warning btn-sm rounded-pill me-1 text-white" (click)="toggleActivate(user)" title="Deactivate">
                    <i class="bi bi-slash-circle"></i>
                  </button>
                  <button class="btn btn-outline-danger btn-sm rounded-pill" (click)="deleteUser(user)" title="Delete">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
            <tr *ngIf="filtered.length === 0">
              <td [attr.colspan]="isAdmin ? 7 : 6" class="text-center text-muted py-4">
                {{ users.length === 0 ? 'No users yet.' : 'No users match these filters.' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <nav *ngIf="pageCount > 1" class="d-flex justify-content-between align-items-center mt-2" aria-label="Users pages">
        <small class="text-muted">Page {{ pageIndex + 1 }} of {{ pageCount }}</small>
        <div class="btn-group btn-group-sm">
          <button class="btn btn-outline-secondary" [disabled]="pageIndex === 0" (click)="goTo(pageIndex - 1)">
            <i class="bi bi-chevron-left"></i> Previous
          </button>
          <button class="btn btn-outline-secondary" [disabled]="pageIndex >= pageCount - 1" (click)="goTo(pageIndex + 1)">
            Next <i class="bi bi-chevron-right"></i>
          </button>
        </div>
      </nav>
    </div>

    <!-- Modal for Adding New User -->
    <div class="modal show d-block" tabindex="-1" *ngIf="showAddModal" style="background: rgba(0,0,0,0.5); z-index: 1055;">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content rounded-4 p-3 shadow-lg border-0">
          <div class="modal-header border-0 pb-0">
            <h5 class="modal-title fw-bold">Create New System User</h5>
            <button type="button" class="btn-close" (click)="closeAddModal()"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-6">
                <label class="form-label small fw-semibold">First Name</label>
                <input type="text" class="form-control" [(ngModel)]="newUser.firstName">
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Last Name</label>
                <input type="text" class="form-control" [(ngModel)]="newUser.lastName">
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold">Email</label>
                <input type="email" class="form-control" [(ngModel)]="newUser.email">
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Phone Number</label>
                <input type="text" class="form-control" [(ngModel)]="newUser.phoneNumber">
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Role</label>
                <select class="form-select" [(ngModel)]="newUser.role">
                  <option value="FARM_MANAGER">FARM_MANAGER</option>
                  <option value="OWNER">OWNER</option>
                  <option value="PARTNER">PARTNER</option>
                </select>
              </div>
              <div class="col-12" *ngIf="isAdmin && newUser.role !== 'OWNER'">
                <label class="form-label small fw-semibold">Works for (owner)</label>
                <select class="form-select" [(ngModel)]="newUser.tenantId">
                  <option [ngValue]="undefined">Vakaliya (default)</option>
                  <option *ngFor="let o of ownerUsers" [ngValue]="o.tenantId">{{ o.firstName }} {{ o.lastName }} ({{ o.email }})</option>
                </select>
                <small class="text-muted">A new OWNER always gets their own separate account space.</small>
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold">Password (min 8 characters)</label>
                <input type="password" class="form-control" [(ngModel)]="newUser.password" autocomplete="new-password">
              </div>
              <div class="col-12" *ngIf="saveError">
                <div class="alert alert-danger py-2 small mb-0">{{ saveError }}</div>
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold">Address</label>
                <input type="text" class="form-control" [(ngModel)]="newUser.address">
              </div>
            </div>
          </div>
          <div class="modal-footer border-0 pt-0">
            <button type="button" class="btn btn-light rounded-pill" (click)="closeAddModal()">Cancel</button>
            <button type="button" class="btn btn-primary rounded-pill px-4" (click)="saveUser()">Save User</button>
          </div>
        </div>
      </div>
    </div>

  `
})
export class UsersComponent implements OnInit {
  users: User[] = [];
  filtered: User[] = [];
  page: User[] = [];
  pageIndex = 0;
  filters: UserFilters = { ...EMPTY_FILTERS };
  accounts: { tenantId: string; label: string }[] = [];

  showAddModal = false;
  saveError = '';
  newUser: User = { firstName: '', lastName: '', email: '', role: 'FARM_MANAGER', active: true, dialCode: '+91' };

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  get isAdmin(): boolean {
    return this.auth.isAdmin();
  }

  get ownerUsers(): User[] {
    return this.users.filter(u => u.role === 'OWNER' && u.tenantId);
  }

  get hasFilters(): boolean {
    const f = this.filters;
    return !!(f.q || f.role || f.status || f.account || f.sort !== 'name');
  }

  get pageCount(): number {
    return Math.max(1, Math.ceil(this.filtered.length / PAGE_SIZE));
  }

  ngOnInit() {
    // Filters live in the address bar, so "back" from a user page returns to the same list.
    const q = this.route.snapshot.queryParamMap;
    this.filters = {
      q: q.get('q') ?? '',
      role: q.get('role') ?? '',
      status: q.get('status') ?? '',
      account: q.get('account') ?? '',
      sort: q.get('sort') ?? 'name'
    };
    this.pageIndex = Math.max(0, Number(q.get('page') ?? 1) - 1) || 0;
    this.loadUsers();
  }

  loadUsers() {
    this.api.getUsers().subscribe({
      next: (res) => {
        // The admin account is managed in Settings, not in this list.
        this.users = res.filter(u => u.role !== 'ADMIN');
        this.buildAccounts();
        this.applyFilters(false);
      },
      error: (err) => console.error(err)
    });
  }

  private buildAccounts() {
    const map = new Map<string, string>();
    for (const u of this.users) {
      if (u.role === 'OWNER' && u.tenantId) map.set(u.tenantId, `${u.firstName} ${u.lastName}`.trim());
    }
    if (this.users.some(u => u.tenantId === 'TEN-DEFAULT')) map.set('TEN-DEFAULT', map.get('TEN-DEFAULT') ?? 'Vakaliya (default)');
    this.accounts = [...map.entries()]
      .map(([tenantId, label]) => ({ tenantId, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  accountLabel(tenantId?: string): string {
    return this.accounts.find(a => a.tenantId === tenantId)?.label ?? (tenantId || '-');
  }

  roleLabel(role: string): string {
    return ({ OWNER: 'Owner', FARM_MANAGER: 'Farm manager', PARTNER: 'Partner' } as Record<string, string>)[role] ?? role;
  }

  roleClass(role: string): string {
    return ({
      FARM_MANAGER: 'bg-primary-subtle text-primary',
      OWNER: 'bg-info-subtle text-info-emphasis',
      PARTNER: 'bg-secondary-subtle text-secondary'
    } as Record<string, string>)[role] ?? 'bg-light text-dark';
  }

  /** Filters, sorts and pages the list. [resetPage] = a filter changed, so start at page 1. */
  applyFilters(resetPage = true) {
    const f = this.filters;
    const q = f.q.trim().toLowerCase();
    let list = this.users.filter(u => {
      if (f.role && u.role !== f.role) return false;
      if (f.status === 'active' && !u.active) return false;
      if (f.status === 'inactive' && u.active) return false;
      if (f.account && u.tenantId !== f.account) return false;
      if (!q) return true;
      const hay = [u.firstName, u.lastName, `${u.firstName} ${u.lastName}`, u.email, u.phoneNumber, u.userId, u.address]
        .filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q);
    });
    const name = (u: User) => `${u.firstName} ${u.lastName}`.toLowerCase();
    const date = (u: User) => u.createdDate ?? '';
    list = [...list].sort((a, b) => {
      switch (f.sort) {
        case 'newest': return date(b).localeCompare(date(a));
        case 'oldest': return date(a).localeCompare(date(b));
        case 'role': return a.role.localeCompare(b.role) || name(a).localeCompare(name(b));
        default: return name(a).localeCompare(name(b));
      }
    });
    this.filtered = list;
    if (resetPage) this.pageIndex = 0;
    this.pageIndex = Math.min(this.pageIndex, this.pageCount - 1);
    this.page = list.slice(this.pageIndex * PAGE_SIZE, (this.pageIndex + 1) * PAGE_SIZE);
    this.syncUrl();
  }

  goTo(index: number) {
    this.pageIndex = index;
    this.applyFilters(false);
  }

  clearFilters() {
    this.filters = { ...EMPTY_FILTERS };
    this.applyFilters();
  }

  private syncUrl() {
    const f = this.filters;
    this.router.navigate([], {
      relativeTo: this.route,
      replaceUrl: true,
      queryParams: {
        q: f.q || null,
        role: f.role || null,
        status: f.status || null,
        account: f.account || null,
        sort: f.sort !== 'name' ? f.sort : null,
        page: this.pageIndex > 0 ? this.pageIndex + 1 : null
      }
    });
  }

  open(user: User) {
    this.router.navigate(['/users', user.userId || user.id]);
  }

  toggleActivate(user: User) {
    if (!user.id && !user.userId) return;
    const targetId = user.userId || user.id!;
    const call = user.active ? this.api.deactivateUser(targetId) : this.api.activateUser(targetId);
    call.subscribe({ next: () => this.loadUsers(), error: err => alert(err?.error?.message || 'Could not change the user.') });
  }

  deleteUser(user: User) {
    if (confirm(`Delete user ${user.firstName} ${user.lastName}? This cannot be undone.`)) {
      this.api.deleteUser(user.userId || user.id!).subscribe({
        next: () => this.loadUsers(),
        error: err => alert(err?.error?.message || 'Could not delete the user.')
      });
    }
  }

  openAddModal() {
    this.newUser = { firstName: '', lastName: '', email: '', role: 'FARM_MANAGER', active: true, dialCode: '+91' };
    this.saveError = '';
    this.showAddModal = true;
  }

  closeAddModal() {
    this.showAddModal = false;
  }

  saveUser() {
    this.saveError = '';
    if (this.newUser.role === 'OWNER') this.newUser.tenantId = undefined;
    this.api.createUser(this.newUser).subscribe({
      next: () => {
        this.closeAddModal();
        this.loadUsers();
      },
      error: (err) => {
        this.saveError = err.error?.message || (err.status === 409 ? 'This email is already used.' : 'Could not create the user.');
      }
    });
  }
}
