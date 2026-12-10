import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { UsersComponent } from './components/users/users.component';
import { UserViewComponent } from './components/user-view/user-view.component';
import { FarmsComponent } from './components/farms/farms.component';
import { OwnersPartnersComponent } from './components/owners-partners/owners-partners.component';
import { FlocksComponent } from './components/flocks/flocks.component';
import { DailyLogsComponent } from './components/daily-logs/daily-logs.component';
import { ReportsComponent } from './components/reports/reports.component';
import { PostAdsComponent } from './components/post-ads/post-ads.component';
import { SettingsComponent } from './components/settings/settings.component';
import { LoginComponent } from './components/login/login.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'users', component: UsersComponent, canActivate: [authGuard] },
  { path: 'users/:id', component: UserViewComponent, canActivate: [authGuard] },
  { path: 'farms', component: FarmsComponent, canActivate: [authGuard] },
  { path: 'owners-partners', component: OwnersPartnersComponent, canActivate: [authGuard] },
  { path: 'flocks', component: FlocksComponent, canActivate: [authGuard] },
  { path: 'daily-logs', component: DailyLogsComponent, canActivate: [authGuard] },
  { path: 'reports', component: ReportsComponent, canActivate: [authGuard] },
  { path: 'post-ads', component: PostAdsComponent, canActivate: [authGuard] },
  { path: 'settings', component: SettingsComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'dashboard' }
];
