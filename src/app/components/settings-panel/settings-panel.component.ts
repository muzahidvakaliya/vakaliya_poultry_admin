import { Component, EventEmitter, HostListener, Input, OnChanges, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ImageService } from '../../services/image.service';
import { User } from '../../models/models';
import { AuthImageComponent } from '../shared/auth-image.component';

/** Settings as a sidebar: slides in from the right with the profile, photo, password and sign out. */
@Component({
  selector: 'app-settings-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, AuthImageComponent],
  styles: [`
    .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.35); z-index: 1050; }
    .panel {
      position: fixed; top: 0; right: 0; bottom: 0; width: 400px; max-width: 100vw;
      background: #fff; z-index: 1055; box-shadow: -8px 0 30px rgba(0,0,0,.12);
      display: flex; flex-direction: column; animation: slideIn .2s ease-out;
    }
    @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
    .panel-body { overflow-y: auto; padding: 20px; flex: 1; }
    .section-title { font-size: .72rem; font-weight: 700; letter-spacing: .06em; color: #8a94a6; text-transform: uppercase; margin: 20px 0 10px; }
  `],
  template: `
    <ng-container *ngIf="open">
      <div class="backdrop" (click)="close()"></div>
      <aside class="panel" role="dialog" aria-modal="true" aria-label="Settings">
        <div class="d-flex align-items-center justify-content-between p-3 border-bottom">
          <h5 class="fw-bold mb-0"><i class="bi bi-gear me-2 text-primary"></i>Settings</h5>
          <button type="button" class="btn-close" aria-label="Close" (click)="close()"></button>
        </div>

        <div class="panel-body">
          <div *ngIf="message" class="alert py-2 small rounded-3" [class.alert-success]="!isError" [class.alert-danger]="isError">{{ message }}</div>

          <div class="section-title mt-0">Profile picture</div>
          <div class="d-flex align-items-center gap-3">
            <app-auth-image [photoId]="profile.photoId" [size]="80" [initial]="initial" alt="Profile picture"></app-auth-image>
            <div class="d-flex flex-column gap-2">
              <input #photoInput type="file" accept="image/jpeg,image/png,image/webp" class="d-none" (change)="onPhotoChosen($event)">
              <button type="button" class="btn btn-sm btn-primary rounded-pill" [disabled]="busy" (click)="photoInput.click()">
                <i class="bi bi-camera me-1"></i>{{ profile.photoId ? 'Change photo' : 'Upload photo' }}
              </button>
              <button *ngIf="profile.photoId" type="button" class="btn btn-sm btn-outline-danger rounded-pill" [disabled]="busy" (click)="removePhoto()">
                <i class="bi bi-trash me-1"></i>Remove
              </button>
              <small class="text-muted">JPG, PNG or WebP, max 5 MB</small>
            </div>
          </div>

          <div class="section-title">My profile</div>
          <div class="row g-3">
            <div class="col-6">
              <label class="form-label small fw-semibold" for="s-first">First name</label>
              <input id="s-first" class="form-control" [(ngModel)]="profile.firstName">
            </div>
            <div class="col-6">
              <label class="form-label small fw-semibold" for="s-last">Last name</label>
              <input id="s-last" class="form-control" [(ngModel)]="profile.lastName">
            </div>
            <div class="col-12">
              <label class="form-label small fw-semibold" for="s-email">Email</label>
              <input id="s-email" type="email" class="form-control" [(ngModel)]="profile.email">
            </div>
            <div class="col-12">
              <label class="form-label small fw-semibold" for="s-phone">Phone number</label>
              <input id="s-phone" class="form-control" [(ngModel)]="profile.phoneNumber">
            </div>
            <div class="col-12">
              <label class="form-label small fw-semibold" for="s-address">Address / location</label>
              <input id="s-address" class="form-control" [(ngModel)]="profile.address">
            </div>
          </div>

          <div class="section-title">Security</div>
          <label class="form-label small fw-semibold" for="s-pass">New password</label>
          <input id="s-pass" type="password" class="form-control" [(ngModel)]="newPassword"
                 placeholder="Leave empty to keep the current one" autocomplete="new-password">

          <div class="section-title">Account</div>
          <div class="small text-muted mb-1">Role: <span class="fw-semibold text-dark">{{ profile.role }}</span></div>
          <div class="small text-muted">User ID: <span class="fw-semibold text-dark">{{ profile.userId }}</span></div>
        </div>

        <div class="p-3 border-top d-flex gap-2">
          <button type="button" class="btn btn-outline-danger rounded-pill" (click)="signOut()">
            <i class="bi bi-box-arrow-right me-1"></i>Sign out
          </button>
          <button type="button" class="btn btn-primary rounded-pill ms-auto px-4" [disabled]="busy" (click)="save()">
            {{ busy ? 'Saving…' : 'Save profile' }}
          </button>
        </div>
      </aside>
    </ng-container>
  `
})
export class SettingsPanelComponent implements OnChanges {
  @Input() open = false;
  @Output() closed = new EventEmitter<void>();

  profile: User = { firstName: '', lastName: '', email: '', role: '', active: true };
  newPassword = '';
  message = '';
  isError = false;
  busy = false;

  constructor(private api: ApiService, private auth: AuthService, private images: ImageService) {}

  get initial(): string {
    return (this.profile.firstName || '?').charAt(0).toUpperCase();
  }

  private get myId(): string {
    return this.profile.userId || this.profile.id || '';
  }

  ngOnChanges() {
    if (!this.open) return;
    this.message = '';
    this.newPassword = '';
    if (this.auth.currentUser) this.profile = { ...this.auth.currentUser };
    this.api.getMe().subscribe({ next: user => this.setProfile(user), error: () => {} });
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.open) this.close();
  }

  close() {
    this.closed.emit();
  }

  private setProfile(user: User) {
    this.profile = { ...user };
    this.auth.updateCachedUser(user);
  }

  private show(text: string, error = false) {
    this.message = text;
    this.isError = error;
  }

  private errorText(err: any, fallback: string): string {
    return err?.error?.message || fallback;
  }

  onPhotoChosen(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ''; // allow choosing the same file again
    if (!file) return;
    const problem = this.images.validate(file);
    if (problem) return this.show(problem, true);
    this.busy = true;
    this.images.uploadUserPhoto(this.myId, file).subscribe({
      next: user => { this.busy = false; this.setProfile(user); this.show('Profile picture updated.'); },
      error: err => { this.busy = false; this.show(this.errorText(err, 'Could not upload the picture.'), true); }
    });
  }

  removePhoto() {
    this.busy = true;
    this.images.deleteUserPhoto(this.myId).subscribe({
      next: user => { this.busy = false; this.setProfile(user); this.show('Profile picture removed.'); },
      error: err => { this.busy = false; this.show(this.errorText(err, 'Could not remove the picture.'), true); }
    });
  }

  save() {
    if (!this.myId) return;
    if (this.newPassword && this.newPassword.length < 8) {
      return this.show('The new password must be at least 8 characters.', true);
    }
    this.busy = true;
    const update: User = { ...this.profile, password: this.newPassword || undefined };
    this.api.updateUser(this.myId, update).subscribe({
      next: user => { this.busy = false; this.newPassword = ''; this.setProfile(user); this.show('Profile saved.'); },
      error: err => { this.busy = false; this.show(this.errorText(err, 'Could not save the profile.'), true); }
    });
  }

  signOut() {
    this.close();
    this.auth.logout();
  }
}
