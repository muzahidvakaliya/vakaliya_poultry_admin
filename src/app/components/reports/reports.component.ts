import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import {
  DailyProductionReport,
  DailyMortalityReport,
  ActiveFarmReport,
  FinancialReport
} from '../../models/models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card-custom mb-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 class="fw-bold mb-1"><i class="bi bi-bar-chart-line text-primary me-2"></i>Reports & Operational Analytics</h5>
          <p class="text-muted small mb-0">Detailed breakdown of production, mortality rates, active farm status, and financials</p>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <ul class="nav nav-pills mb-4 gap-2 border-bottom pb-3">
        <li class="nav-item">
          <button class="nav-link rounded-pill px-4" [class.active]="activeTab === 'production'" (click)="setTab('production')">
            <i class="bi bi-egg-fill me-2"></i>Daily Production Report
          </button>
        </li>
        <li class="nav-item">
          <button class="nav-link rounded-pill px-4" [class.active]="activeTab === 'mortality'" (click)="setTab('mortality')">
            <i class="bi bi-heart-pulse-fill me-2"></i>Daily Mortality Report
          </button>
        </li>
        <li class="nav-item">
          <button class="nav-link rounded-pill px-4" [class.active]="activeTab === 'activeFarms'" (click)="setTab('activeFarms')">
            <i class="bi bi-house-check-fill me-2"></i>Active Farms Report
          </button>
        </li>
        <li class="nav-item">
          <button class="nav-link rounded-pill px-4" [class.active]="activeTab === 'financial'" (click)="setTab('financial')">
            <i class="bi bi-cash-stack me-2"></i>Financial Summary
          </button>
        </li>
      </ul>

      <!-- 1. Daily Production Report Tab -->
      <div *ngIf="activeTab === 'production'">
        <div class="table-responsive">
          <table class="table table-custom align-middle">
            <thead>
              <tr>
                <th>Date</th>
                <th>Farm</th>
                <th>Batch Name</th>
                <th>Feed Intake (Kg)</th>
                <th>Water Intake (L)</th>
                <th>Eggs Collected</th>
                <th>Avg Weight (g)</th>
                <th>Shed Temp (°C)</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of productionData">
                <td class="fw-bold text-dark">{{ p.logDate }}</td>
                <td>{{ p.farmName }}</td>
                <td class="fw-semibold text-primary">{{ p.batchName }}</td>
                <td class="fw-bold">{{ p.feedConsumedKg }} kg</td>
                <td>{{ p.waterConsumedL }} L</td>
                <td class="fw-bold text-success">{{ p.eggsCollected | number }}</td>
                <td>{{ p.avgWeightGrams }} g</td>
                <td>{{ p.temperatureC }} °C</td>
              </tr>
              <tr *ngIf="productionData.length === 0">
                <td colspan="8" class="text-center text-muted py-4">No production data available for this range.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 2. Daily Mortality Report Tab -->
      <div *ngIf="activeTab === 'mortality'">
        <div class="table-responsive">
          <table class="table table-custom align-middle">
            <thead>
              <tr>
                <th>Date</th>
                <th>Farm</th>
                <th>Batch Name</th>
                <th>Live Bird Population</th>
                <th>Mortality Count</th>
                <th>Daily Mortality Rate (%)</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let m of mortalityData">
                <td class="fw-bold text-dark">{{ m.logDate }}</td>
                <td>{{ m.farmName }}</td>
                <td class="fw-semibold">{{ m.batchName }}</td>
                <td class="fw-bold text-primary">{{ m.currentBirds | number }}</td>
                <td class="fw-bold text-danger">{{ m.mortalityCount }}</td>
                <td>
                  <span class="badge" [ngClass]="m.mortalityRatePercent > 0.5 ? 'bg-danger text-white' : 'bg-success-subtle text-success'">
                    {{ m.mortalityRatePercent }} %
                  </span>
                </td>
              </tr>
              <tr *ngIf="mortalityData.length === 0">
                <td colspan="6" class="text-center text-muted py-4">No mortality records found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 3. Active Farms Report Tab -->
      <div *ngIf="activeTab === 'activeFarms'">
        <div class="table-responsive">
          <table class="table table-custom align-middle">
            <thead>
              <tr>
                <th>Farm ID</th>
                <th>Farm Name</th>
                <th>Location</th>
                <th>Owner Name</th>
                <th>Partner Name</th>
                <th>Sheds</th>
                <th>Total Capacity</th>
                <th>Running Flocks</th>
                <th>Total Live Birds</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let f of activeFarmsData">
                <td class="fw-bold">{{ f.farmId }}</td>
                <td class="fw-bold text-dark">{{ f.farmName }}</td>
                <td>{{ f.location }}</td>
                <td>{{ f.ownerName }}</td>
                <td>{{ f.partnerName }}</td>
                <td>{{ f.shedCount }} Sheds</td>
                <td>{{ f.totalCapacity | number }}</td>
                <td><span class="badge bg-primary text-white">{{ f.runningFlocksCount }} Active</span></td>
                <td class="fw-bold text-success">{{ f.totalLiveBirds | number }}</td>
                <td><span class="badge badge-active">ACTIVE</span></td>
              </tr>
              <tr *ngIf="activeFarmsData.length === 0">
                <td colspan="10" class="text-center text-muted py-4">No active farms reported.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 4. Financial Summary Tab -->
      <div *ngIf="activeTab === 'financial'">
        <div class="table-responsive">
          <table class="table table-custom align-middle">
            <thead>
              <tr>
                <th>Farm ID</th>
                <th>Farm Name</th>
                <th>Total Expenses</th>
                <th>Total Sales Revenue</th>
                <th>Net Profit / Loss</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let fin of financialData">
                <td class="fw-bold">{{ fin.farmId }}</td>
                <td class="fw-bold text-dark">{{ fin.farmName }}</td>
                <td class="text-danger fw-semibold">₹ {{ fin.totalExpenses | number }}</td>
                <td class="text-success fw-semibold">₹ {{ fin.totalSales | number }}</td>
                <td>
                  <span class="fw-bold" [ngClass]="fin.netProfitLoss >= 0 ? 'text-success' : 'text-danger'">
                    ₹ {{ fin.netProfitLoss | number }}
                  </span>
                </td>
              </tr>
              <tr *ngIf="financialData.length === 0">
                <td colspan="5" class="text-center text-muted py-4">No financial records found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ReportsComponent implements OnInit {
  activeTab: 'production' | 'mortality' | 'activeFarms' | 'financial' = 'production';

  productionData: DailyProductionReport[] = [];
  mortalityData: DailyMortalityReport[] = [];
  activeFarmsData: ActiveFarmReport[] = [];
  financialData: FinancialReport[] = [];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadReports();
  }

  setTab(tab: 'production' | 'mortality' | 'activeFarms' | 'financial') {
    this.activeTab = tab;
  }

  loadReports() {
    this.api.getDailyProductionReport().subscribe(res => this.productionData = res);
    this.api.getDailyMortalityReport().subscribe(res => this.mortalityData = res);
    this.api.getActiveFarmReport().subscribe(res => this.activeFarmsData = res);
    this.api.getFinancialReport().subscribe(res => this.financialData = res);
  }
}
