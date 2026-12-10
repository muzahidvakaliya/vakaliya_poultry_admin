import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { DashboardReport, ActiveFarmReport, EggRate, WeatherInfo, AdvisoryDto } from '../../models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container-fluid p-0">

      <!-- Auto-Sync Status & Header Bar -->
      <div class="d-flex justify-content-between align-items-center mb-3">
        <div class="d-flex align-items-center gap-2">
          <span class="badge bg-success-subtle text-success border border-success-subtle px-3 py-2 rounded-pill">
            <i class="bi bi-arrow-repeat spin me-1"></i> Auto Sync Active
          </span>
          <small class="text-muted" style="font-size: 0.8rem;">Last Synced: {{ lastSyncTime | date:'mediumTime' }}</small>
        </div>
        <button class="btn btn-sm btn-outline-primary rounded-pill px-3" (click)="fetchDashboardData()">
          <i class="bi bi-arrow-clockwise me-1"></i> Sync Now
        </button>
      </div>

      <!-- Top Row: Daily Weather Widget & Daily Egg Rate Control -->
      <div class="row g-3 mb-4">

        <!-- Daily Weather Widget -->
        <div class="col-md-6">
          <div class="card-custom bg-gradient text-white" style="background: linear-gradient(135deg, #2b5876 0%, #4e4376 100%);">
            <div class="d-flex justify-content-between align-items-start mb-3">
              <div>
                <span class="badge bg-white text-dark mb-2 px-3 py-1 rounded-pill fw-semibold">
                  <i class="bi bi-geo-alt-fill text-danger me-1"></i> {{ weather?.location || 'Anand, Gujarat' }}
                </span>
                <h2 class="fw-bold mb-0 text-white display-6">{{ weather?.temperatureC || 31.5 }} °C</h2>
                <small class="text-white-50">Feels like {{ weather?.feelsLikeC || 33 }} °C • {{ weather?.condition || 'Partly Cloudy' }}</small>
              </div>
              <div class="stat-icon bg-white bg-opacity-25 text-white">
                <i class="bi bi-sun-fill fs-2"></i>
              </div>
            </div>
            <div class="row pt-2 border-top border-white-50 text-white-50" style="font-size: 0.85rem;">
              <div class="col-6">
                <i class="bi bi-droplet-fill me-1 text-info"></i> Humidity: <strong class="text-white">{{ weather?.humidityPercent || 58 }}%</strong>
              </div>
              <div class="col-6">
                <i class="bi bi-wind me-1 text-warning"></i> Wind: <strong class="text-white">{{ weather?.windSpeedKmH || 12.4 }} km/h</strong>
              </div>
            </div>
            <div *ngIf="weather?.weatherAdvice" class="mt-2 pt-2 border-top border-white-25 small text-warning fw-medium">
              <i class="bi bi-shield-exclamation me-1"></i> {{ weather?.weatherAdvice }}
            </div>
          </div>
        </div>

        <!-- Daily Egg Rate Input & Widget Card -->
        <div class="col-md-6">
          <div class="card-custom border-start border-4 border-warning">
            <div class="d-flex justify-content-between align-items-start mb-2">
              <div>
                <span class="text-uppercase text-muted small fw-bold">Today's Daily Egg Rate</span>
                <div class="d-flex align-items-baseline gap-2 my-1">
                  <h2 class="fw-bold text-dark mb-0">₹ {{ currentRate?.ratePerEgg | number:'1.2-2' }}</h2>
                  <span class="text-muted fw-semibold">/ Egg</span>
                  <span class="badge bg-warning-subtle text-warning-emphasis ms-2 px-2 py-1">₹ {{ currentRate?.ratePer100Eggs }} / 100 Eggs</span>
                </div>
                <small class="text-muted" style="font-size: 0.75rem;">Region: {{ currentRate?.region || 'Anand (Gujarat)' }} • Updated: {{ currentRate?.rateDate }}</small>
              </div>
              <div class="stat-icon bg-warning-subtle text-warning">
                <i class="bi bi-egg-fill fs-2"></i>
              </div>
            </div>

            <!-- Input Form for Setting Daily Egg Rate -->
            <div class="bg-light p-2 rounded-3 mt-2">
              <div class="row g-2 align-items-center">
                <div class="col-7">
                  <div class="input-group input-group-sm">
                    <span class="input-group-text fw-bold">₹</span>
                    <input type="number" step="0.05" class="form-control" [(ngModel)]="newRateInput" placeholder="Enter Rate (e.g. 5.75)">
                    <span class="input-group-text">/ Egg</span>
                  </div>
                </div>
                <div class="col-5">
                  <button class="btn btn-warning btn-sm w-100 fw-bold text-white rounded-2" (click)="publishEggRate()" [disabled]="savingRate">
                    <i class="bi bi-send-fill me-1"></i> {{ savingRate ? 'Saving...' : 'Update Rate' }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Overview Metric Cards -->
      <div class="row g-3 mb-4">
        <!-- Total Users -->
        <div class="col-md-3">
          <div class="card-custom">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <span class="text-muted small fw-medium text-uppercase">Total Users</span>
                <h3 class="fw-bold my-1">{{ stats?.totalUsers || 0 }}</h3>
                <span class="badge badge-active">{{ stats?.activeUsers || 0 }} Active</span>
              </div>
              <div class="stat-icon bg-primary-subtle text-primary">
                <i class="bi bi-people-fill"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Active Farms -->
        <div class="col-md-3">
          <div class="card-custom">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <span class="text-muted small fw-medium text-uppercase">Active Farms</span>
                <h3 class="fw-bold my-1">{{ stats?.activeFarms || 0 }}</h3>
                <span class="text-muted small">Out of {{ stats?.totalFarms || 0 }} Total</span>
              </div>
              <div class="stat-icon bg-success-subtle text-success">
                <i class="bi bi-house-door-fill"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Live Birds -->
        <div class="col-md-3">
          <div class="card-custom">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <span class="text-muted small fw-medium text-uppercase">Total Live Birds</span>
                <h3 class="fw-bold my-1 text-primary">{{ stats?.totalBirds | number }}</h3>
                <span class="text-muted small">{{ stats?.runningFlocks || 0 }} Active Flocks</span>
              </div>
              <div class="stat-icon bg-info-subtle text-info">
                <i class="bi bi-diagram-3-fill"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Today Mortality -->
        <div class="col-md-3">
          <div class="card-custom">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <span class="text-muted small fw-medium text-uppercase">Today's Mortality</span>
                <h3 class="fw-bold my-1 text-danger">{{ stats?.todayMortality || 0 }}</h3>
                <span class="text-muted small">{{ stats?.todayFeedKg }} kg feed used</span>
              </div>
              <div class="stat-icon bg-danger-subtle text-danger">
                <i class="bi bi-heart-pulse-fill"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Smart Advisory & Poultry Business Intelligence Engine -->
      <div class="card-custom mb-4 border-start border-4 border-info">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 class="fw-bold mb-1"><i class="bi bi-lightbulb-fill text-warning me-2"></i>Smart Advisory & Poultry Business Intelligence</h5>
            <p class="text-muted small mb-0">Automated AI/Rule recommendations for Medicine, Vaccination, Feed Stock Reorder & Egg Selling Timing</p>
          </div>
          <span class="badge bg-info-subtle text-info-emphasis px-3 py-2 rounded-pill fw-semibold">
            <i class="bi bi-cpu me-1"></i> Live Advisory Active
          </span>
        </div>

        <div class="row g-3">
          <!-- Medicine & Health Suggestions -->
          <div class="col-md-4">
            <div class="bg-light p-3 rounded-4 h-100 border">
              <h6 class="fw-bold text-dark mb-2"><i class="bi bi-capsule-prescription me-2 text-danger"></i>Medicine & Health Advice</h6>
              <ul class="list-unstyled mb-0 small text-muted">
                <li *ngFor="let m of (advisories[0]?.medicineAdvice || defaultMedicineAdvice)" class="mb-2">
                  <i class="bi bi-check-circle-fill text-danger me-2"></i>{{ m }}
                </li>
              </ul>
            </div>
          </div>

          <!-- Feed Buy/Sell Suggestions -->
          <div class="col-md-4">
            <div class="bg-light p-3 rounded-4 h-100 border">
              <h6 class="fw-bold text-dark mb-2"><i class="bi bi-box-seam me-2 text-primary"></i>Feed Buy/Sell Advisory</h6>
              <ul class="list-unstyled mb-0 small text-muted">
                <li *ngFor="let f of (advisories[0]?.feedAdvice || defaultFeedAdvice)" class="mb-2">
                  <i class="bi bi-cart-check-fill text-primary me-2"></i>{{ f }}
                </li>
              </ul>
            </div>
          </div>

          <!-- Egg Market Advisory -->
          <div class="col-md-4">
            <div class="bg-light p-3 rounded-4 h-100 border">
              <h6 class="fw-bold text-dark mb-2"><i class="bi bi-graph-up-arrow me-2 text-success"></i>Egg & Market Advisory</h6>
              <ul class="list-unstyled mb-0 small text-muted">
                <li *ngFor="let ek of (advisories[0]?.marketAdvice || defaultMarketAdvice)" class="mb-2">
                  <i class="bi bi-currency-rupee text-success me-2"></i>{{ ek }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- Financial Quick Banner -->
      <div class="row g-3 mb-4">
        <div class="col-md-6">
          <div class="card-custom bg-white border-start border-4 border-primary">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-muted mb-1">Total Sales Revenue</h6>
                <h4 class="fw-bold text-success mb-0">₹ {{ stats?.totalSales | number }}</h4>
              </div>
              <i class="bi bi-currency-rupee fs-1 text-success opacity-50"></i>
            </div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="card-custom bg-white border-start border-4 border-danger">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-muted mb-1">Total Expenses</h6>
                <h4 class="fw-bold text-danger mb-0">₹ {{ stats?.totalExpenses | number }}</h4>
              </div>
              <i class="bi bi-wallet2 fs-1 text-danger opacity-50"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- Active Farm Preview -->
      <div class="card-custom mb-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="fw-bold mb-0"><i class="bi bi-house-door me-2 text-primary"></i>Active Farms Snapshot</h5>
          <a routerLink="/farms" class="btn btn-sm btn-outline-primary rounded-pill">Manage All Farms</a>
        </div>
        <div class="table-responsive">
          <table class="table table-custom align-middle mb-0">
            <thead>
              <tr>
                <th>Farm Name</th>
                <th>Location</th>
                <th>Owner</th>
                <th>Sheds</th>
                <th>Capacity</th>
                <th>Running Flocks</th>
                <th>Live Birds</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let f of activeFarms">
                <td class="fw-bold text-dark">{{ f.farmName }}</td>
                <td>{{ f.location }}</td>
                <td>{{ f.ownerName }}</td>
                <td>{{ f.shedCount }} Sheds</td>
                <td>{{ f.totalCapacity | number }}</td>
                <td><span class="badge bg-info text-dark px-2 py-1">{{ f.runningFlocksCount }} Active</span></td>
                <td class="fw-bold text-primary">{{ f.totalLiveBirds | number }}</td>
                <td><span class="badge badge-active">ACTIVE</span></td>
              </tr>
              <tr *ngIf="activeFarms.length === 0">
                <td colspan="8" class="text-center text-muted py-4">No active farms found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit, OnDestroy {
  stats: DashboardReport | null = null;
  activeFarms: ActiveFarmReport[] = [];
  currentRate: EggRate | null = null;
  weather: WeatherInfo | null = null;
  advisories: AdvisoryDto[] = [];

  defaultMedicineAdvice = [
    'HEAT STRESS WARNING: Ambient temp is 31.5°C. Administer Vitamin C + Electrolytes in drinking water.',
    'Flock health parameters normal. Maintain routine water sanitation.'
  ];
  defaultFeedAdvice = [
    'Layer Phase 1 Feed Stock Sufficient: 5.2 days remaining (5,000 kg available).',
    'Reorder alert threshold set at 3 days buffer.'
  ];
  defaultMarketAdvice = [
    'PEAK EGG MARKET RATE: Daily NECC rate is ₹5.75/egg. Recommend selling current egg inventory today for peak profit.',
    'Spent Hen Cull Advisory: Monitor flock production %.'
  ];

  newRateInput: number = 5.75;
  savingRate = false;
  lastSyncTime: Date = new Date();
  private syncTimer: any;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.fetchDashboardData();
    // Auto sync every 10 seconds
    this.syncTimer = setInterval(() => {
      this.fetchDashboardData();
    }, 10000);
  }

  ngOnDestroy() {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
    }
  }

  fetchDashboardData() {
    this.api.getDashboardReport().subscribe({
      next: (res) => {
        this.stats = res;
        if (res.todayEggRate) {
          this.currentRate = res.todayEggRate;
          if (!this.savingRate) {
            this.newRateInput = res.todayEggRate.ratePerEgg;
          }
        }
        if (res.todayWeather) {
          this.weather = res.todayWeather;
        }
        this.lastSyncTime = new Date();
      },
      error: (err) => console.error(err)
    });
    this.api.getActiveFarmReport().subscribe({
      next: (res) => {
        this.activeFarms = res;
        if (res.length > 0 && res[0].farmId) {
          this.api.getFarmAdvisory(res[0].farmId).subscribe(adv => this.advisories = adv);
        }
      },
      error: (err) => console.error(err)
    });
  }

  publishEggRate() {
    if (!this.newRateInput || this.newRateInput <= 0) return;
    this.savingRate = true;
    const rateObj: EggRate = {
      ratePerEgg: this.newRateInput,
      ratePer100Eggs: this.newRateInput * 100,
      ratePerTray: this.newRateInput * 30,
      region: 'Anand (Gujarat)',
      notes: 'Updated via Admin Control Panel Dashboard'
    };
    this.api.saveEggRate(rateObj).subscribe({
      next: (res) => {
        this.currentRate = res;
        this.savingRate = false;
        this.fetchDashboardData();
      },
      error: (err) => {
        console.error(err);
        this.savingRate = false;
      }
    });
  }
}
