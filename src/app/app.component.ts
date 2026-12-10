import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './services/auth.service';
import { User } from './models/models';
import { SettingsPanelComponent } from './components/settings-panel/settings-panel.component';
import { AuthImageComponent } from './components/shared/auth-image.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, SettingsPanelComponent, AuthImageComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {
  title = 'Vakaliya Poultry - Admin Control Panel';
  currentDate = new Date();
  showSettings = false;
  /** Phone/tablet: left sidebar open. */
  menuOpen = false;

  constructor(public auth: AuthService) {}

  get me(): User | null {
    return this.auth.currentUser;
  }

  get initial(): string {
    return (this.me?.firstName || '?').charAt(0).toUpperCase();
  }

  openSettings() {
    this.menuOpen = false;
    this.showSettings = true;
  }
}
