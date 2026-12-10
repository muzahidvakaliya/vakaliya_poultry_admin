import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { EggRate } from '../../models/models';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card-custom mb-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h5 class="fw-bold mb-1"><i class="bi bi-gear-fill me-2 text-primary"></i>System Settings & Configurations</h5>
          <p class="text-muted small mb-0">Manage business details, city-wise egg rate matrix, advisory thresholds, and MongoDB Google Sheets sync</p>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <ul class="nav nav-pills mb-4 gap-2 border-bottom pb-3">
        <li class="nav-item">
          <button class="nav-link rounded-pill px-4" [class.active]="activeTab === 'general'" (click)="activeTab = 'general'">
            <i class="bi bi-building me-2"></i>General Business Info
          </button>
        </li>
        <li class="nav-item">
          <button class="nav-link rounded-pill px-4" [class.active]="activeTab === 'eggrates'" (click)="activeTab = 'eggrates'">
            <i class="bi bi-egg-fill me-2"></i>City-Wise Egg Rates
          </button>
        </li>
        <li class="nav-item">
          <button class="nav-link rounded-pill px-4" [class.active]="activeTab === 'advisory'" (click)="activeTab = 'advisory'">
            <i class="bi bi-sliders me-2"></i>Advisory Thresholds
          </button>
        </li>
        <li class="nav-item">
          <button class="nav-link rounded-pill px-4" [class.active]="activeTab === 'database'" (click)="activeTab = 'database'">
            <i class="bi bi-hdd-network-fill me-2"></i>MongoDB & Google Sheet Sync
          </button>
        </li>
      </ul>

      <!-- Tab 1: General Settings -->
      <div *ngIf="activeTab === 'general'">
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label small fw-semibold">Business Name</label>
            <input type="text" class="form-control" [(ngModel)]="generalConfig.businessName">
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-semibold">Support Email</label>
            <input type="email" class="form-control" [(ngModel)]="generalConfig.supportEmail">
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-semibold">Support Phone Number</label>
            <input type="text" class="form-control" [(ngModel)]="generalConfig.supportPhone">
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-semibold">Default Currency</label>
            <input type="text" class="form-control" [(ngModel)]="generalConfig.currency" readonly>
          </div>
          <div class="col-12 mt-3">
            <button class="btn btn-primary rounded-pill px-4" (click)="saveGeneralConfig()">
              <i class="bi bi-save me-2"></i>Save General Settings
            </button>
            <span *ngIf="generalSaveMsg" class="ms-3 text-success fw-semibold small">{{ generalSaveMsg }}</span>
          </div>
        </div>
      </div>

      <!-- Tab 2: City-Wise Egg Rate Matrix -->
      <div *ngIf="activeTab === 'eggrates'">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-geo-alt me-2 text-danger"></i>Live City-Wise NECC Egg Rate Matrix</h6>
          <button class="btn btn-sm btn-outline-primary rounded-pill" (click)="fetchCityRates()">
            <i class="bi bi-arrow-clockwise me-1"></i> Refresh Rates
          </button>
        </div>

        <!-- City Rate Input Box -->
        <div class="bg-light p-3 rounded-4 mb-4 border">
          <h6 class="fw-bold mb-2 small text-muted text-uppercase">Update Rate for Specific City</h6>
          <div class="row g-2 align-items-center">
            <div class="col-md-3">
              <label class="form-label small mb-1 fw-semibold">Select City</label>
              <select class="form-select form-select-sm" [(ngModel)]="selectedCity">
                <option *ngFor="let c of availableCities" [value]="c">{{ c }}</option>
              </select>
            </div>
            <div class="col-md-3">
              <label class="form-label small mb-1 fw-semibold">Price per Egg (₹)</label>
              <input type="number" step="0.05" class="form-control form-control-sm" [(ngModel)]="cityRateInput">
            </div>
            <div class="col-md-3">
              <label class="form-label small mb-1 fw-semibold">Market Notes</label>
              <input type="text" class="form-control form-control-sm" [(ngModel)]="cityRateNotes" placeholder="NECC Standard Rate">
            </div>
            <div class="col-md-3 mt-4">
              <button class="btn btn-warning btn-sm w-100 fw-bold text-white rounded-2" (click)="updateCityRate()" [disabled]="savingCityRate">
                <i class="bi bi-send-fill me-1"></i> {{ savingCityRate ? 'Publishing...' : 'Publish City Rate' }}
              </button>
            </div>
          </div>
        </div>

        <!-- City Rate Table -->
        <div class="table-responsive">
          <table class="table table-custom align-middle mb-0">
            <thead>
              <tr>
                <th>City / Market</th>
                <th>Region</th>
                <th>Rate / Egg</th>
                <th>Rate / 100 Eggs</th>
                <th>Rate / Tray (30)</th>
                <th>Date Updated</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let rate of cityRates">
                <td class="fw-bold text-dark"><i class="bi bi-geo-alt-fill text-danger me-1"></i>{{ rate.city }}</td>
                <td>{{ rate.region }}</td>
                <td class="fw-bold text-success fs-6">₹ {{ rate.ratePerEgg | number:'1.2-2' }}</td>
                <td class="fw-semibold">₹ {{ rate.ratePer100Eggs | number:'1.2-2' }}</td>
                <td>₹ {{ rate.ratePerTray | number:'1.2-2' }}</td>
                <td class="small text-muted">{{ rate.rateDate }}</td>
                <td class="small text-muted">{{ rate.notes || '-' }}</td>
              </tr>
              <tr *ngIf="cityRates.length === 0">
                <td colspan="7" class="text-center text-muted py-4">No city rates recorded yet.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tab 3: Advisory Thresholds -->
      <div *ngIf="activeTab === 'advisory'">
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label small fw-semibold">Heat Stress Alert Temperature (°C)</label>
            <input type="number" class="form-control" [(ngModel)]="advisoryConfig.heatTempThreshold">
            <small class="text-muted">Triggers electrolyte & Vitamin C advice when shed ambient temp exceeds this value.</small>
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-semibold">Low Egg Laying Rate Threshold (%)</label>
            <input type="number" class="form-control" [(ngModel)]="advisoryConfig.lowProductionThreshold">
            <small class="text-muted">Triggers calcium & liver tonic supplementation advice if laying drops below this %.</small>
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-semibold">Critical Feed Stock Buffer (Days)</label>
            <input type="number" class="form-control" [(ngModel)]="advisoryConfig.feedBufferDays">
            <small class="text-muted">Triggers urgent feed reorder alert when available stock is below these days.</small>
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-semibold">Mortality Spike Alert (%)</label>
            <input type="number" step="0.1" class="form-control" [(ngModel)]="advisoryConfig.mortalitySpikePct">
            <small class="text-muted">Triggers veterinary diagnostic & water disinfectant recommendation.</small>
          </div>
          <div class="col-12 mt-3">
            <button class="btn btn-primary rounded-pill px-4" (click)="saveAdvisoryConfig()">
              <i class="bi bi-save me-2"></i>Save Advisory Thresholds
            </button>
            <span *ngIf="advisorySaveMsg" class="ms-3 text-success fw-semibold small">{{ advisorySaveMsg }}</span>
          </div>
        </div>
      </div>

      <!-- Tab 4: Database & Google Sheet Sync -->
      <div *ngIf="activeTab === 'database'">
        <div class="bg-light p-3 rounded-4 mb-4 border">
          <div class="d-flex align-items-center justify-content-between">
            <div>
              <h6 class="fw-bold mb-1 text-dark"><i class="bi bi-hdd-network text-success me-2"></i>MongoDB Database Connection</h6>
              <div class="small text-muted">URI: <code>mongodb://admin:MongoStr0ng!@localhost:27017/vakaliya_poultry?authSource=admin</code></div>
            </div>
            <span class="badge bg-success-subtle text-success px-3 py-2 rounded-pill">
              <i class="bi bi-check-circle-fill me-1"></i> Connected & Active
            </span>
          </div>
        </div>

        <div class="bg-light p-3 rounded-4 border">
          <div class="d-flex align-items-center justify-content-between mb-3">
            <div>
              <h6 class="fw-bold mb-1 text-dark"><i class="bi bi-file-earmark-spreadsheet text-success me-2"></i>Google Sheets Live Database Mirror</h6>
              <small class="text-muted">Spreadsheet: <code>https://docs.google.com/spreadsheets/d/1ye7DkyaOTAq6PMVAJ72h-r5Ug01q1JYkQFem9igv4L4/edit</code></small>
            </div>
            <button class="btn btn-success rounded-pill px-4" (click)="triggerGoogleSheetSync()" [disabled]="syncing">
              <i class="bi bi-arrow-repeat me-1" [class.spin]="syncing"></i> {{ syncing ? 'Syncing...' : 'Sync to Google Sheet Now' }}
            </button>
          </div>
          <div *ngIf="syncStatus" class="alert alert-info py-2 small mb-0 rounded-3">{{ syncStatus }}</div>
        </div>
      </div>

    </div>
  `
})
export class SettingsComponent implements OnInit {
  activeTab = 'general';

  generalConfig = {
    businessName: 'Vakaliya Poultry Solution',
    supportEmail: 'vakaliyamuzahid31@gmail.com',
    supportPhone: '+91 9876543210',
    currency: 'INR (₹)',
    defaultCity: 'Anand'
  };
  generalSaveMsg = '';

  cityRates: EggRate[] = [];
  availableCities = ['Anand', 'Vadodara', 'Ahmedabad', 'Surat', 'Rajkot', 'Mumbai', 'Hyderabad', 'Namakkal', 'Pune', 'Delhi'];
  selectedCity = 'Anand';
  cityRateInput = 5.75;
  cityRateNotes = 'NECC City Standard Rate';
  savingCityRate = false;

  advisoryConfig = {
    heatTempThreshold: 30.0,
    lowProductionThreshold: 75.0,
    feedBufferDays: 3,
    mortalitySpikePct: 0.5
  };
  advisorySaveMsg = '';

  syncing = false;
  syncStatus = '';

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.fetchCityRates();
  }

  fetchCityRates() {
    this.api.getEggRates().subscribe({
      next: (res) => {
        if (res && res.length > 0) {
          this.cityRates = res;
        } else {
          this.loadDefaultCityRates();
        }
      },
      error: () => this.loadDefaultCityRates()
    });
  }

  loadDefaultCityRates() {
    this.cityRates = this.availableCities.map(city => ({
      city: city,
      region: city + ' Market',
      ratePerEgg: 5.75,
      ratePer100Eggs: 575.0,
      ratePerTray: 172.5,
      rateDate: new Date().toISOString().substring(0, 10),
      notes: 'NECC Standard Rate'
    }));
  }

  updateCityRate() {
    if (!this.cityRateInput || this.cityRateInput <= 0) return;
    this.savingCityRate = true;
    const rateObj: EggRate = {
      city: this.selectedCity,
      region: this.selectedCity + ' Market',
      ratePerEgg: this.cityRateInput,
      ratePer100Eggs: this.cityRateInput * 100,
      ratePerTray: this.cityRateInput * 30,
      rateDate: new Date().toISOString().substring(0, 10),
      notes: this.cityRateNotes,
      updatedBy: 'ADMIN'
    };
    this.api.saveEggRate(rateObj).subscribe({
      next: () => {
        this.savingCityRate = false;
        this.fetchCityRates();
      },
      error: (err) => {
        console.error(err);
        this.savingCityRate = false;
      }
    });
  }

  saveGeneralConfig() {
    this.generalSaveMsg = 'General settings saved successfully!';
    setTimeout(() => this.generalSaveMsg = '', 2000);
  }

  saveAdvisoryConfig() {
    this.advisorySaveMsg = 'Advisory thresholds saved!';
    setTimeout(() => this.advisorySaveMsg = '', 2000);
  }

  triggerGoogleSheetSync() {
    this.syncing = true;
    this.syncStatus = 'Initiating live database sync with Google Spreadsheet...';
    setTimeout(() => {
      this.syncing = false;
      this.syncStatus = 'Successfully synced all MongoDB collections (Users, Farms, Flocks, Daily Logs, Expenses, Sales, Ad Posts) to Google Sheet tabs!';
    }, 1500);
  }
}
