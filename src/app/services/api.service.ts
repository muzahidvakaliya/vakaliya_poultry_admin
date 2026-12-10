import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  User, Owner, Partner, Farm, Flock, DailyLog, FeedInventory,
  VaccinationHealth, Expense, Sale, DashboardReport,
  DailyProductionReport, DailyMortalityReport, ActiveFarmReport, FinancialReport,
  EggRate, WeatherInfo, AdvisoryDto, AdPost, UserOverview
} from '../models/models';

export const API_BASE_URL = 'http://localhost:8080/api';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = API_BASE_URL;

  constructor(private http: HttpClient) {}

  // Users
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/users`);
  }
  getMe(): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/users/me`);
  }
  getUserOverview(id: string): Observable<UserOverview> {
    return this.http.get<UserOverview>(`${this.baseUrl}/users/${id}/overview`);
  }
  getUserById(id: string): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/users/${id}`);
  }
  createUser(user: User): Observable<User> {
    return this.http.post<User>(`${this.baseUrl}/users`, user);
  }
  updateUser(id: string, user: User): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/users/${id}`, user);
  }
  activateUser(id: string): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/users/${id}/activate`, {});
  }
  deactivateUser(id: string): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/users/${id}/deactivate`, {});
  }
  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/users/${id}`);
  }

  // Owners
  getOwners(): Observable<Owner[]> {
    return this.http.get<Owner[]>(`${this.baseUrl}/owners`);
  }
  createOwner(owner: Owner): Observable<Owner> {
    return this.http.post<Owner>(`${this.baseUrl}/owners`, owner);
  }
  updateOwner(id: string, owner: Owner): Observable<Owner> {
    return this.http.put<Owner>(`${this.baseUrl}/owners/${id}`, owner);
  }
  deleteOwner(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/owners/${id}`);
  }

  // Partners
  getPartners(): Observable<Partner[]> {
    return this.http.get<Partner[]>(`${this.baseUrl}/partners`);
  }
  createPartner(partner: Partner): Observable<Partner> {
    return this.http.post<Partner>(`${this.baseUrl}/partners`, partner);
  }
  updatePartner(id: string, partner: Partner): Observable<Partner> {
    return this.http.put<Partner>(`${this.baseUrl}/partners/${id}`, partner);
  }
  deletePartner(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/partners/${id}`);
  }

  // Farms
  getFarms(): Observable<Farm[]> {
    return this.http.get<Farm[]>(`${this.baseUrl}/farms`);
  }
  createFarm(farm: Farm): Observable<Farm> {
    return this.http.post<Farm>(`${this.baseUrl}/farms`, farm);
  }
  updateFarm(id: string, farm: Farm): Observable<Farm> {
    return this.http.put<Farm>(`${this.baseUrl}/farms/${id}`, farm);
  }
  activateFarm(id: string): Observable<Farm> {
    return this.http.put<Farm>(`${this.baseUrl}/farms/${id}/activate`, {});
  }
  deactivateFarm(id: string): Observable<Farm> {
    return this.http.put<Farm>(`${this.baseUrl}/farms/${id}/deactivate`, {});
  }
  deleteFarm(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/farms/${id}`);
  }

  // Flocks
  getFlocks(farmId?: string): Observable<Flock[]> {
    let params = new HttpParams();
    if (farmId) params = params.set('farmId', farmId);
    return this.http.get<Flock[]>(`${this.baseUrl}/flocks`, { params });
  }
  createFlock(flock: Flock): Observable<Flock> {
    return this.http.post<Flock>(`${this.baseUrl}/flocks`, flock);
  }
  updateFlock(id: string, flock: Flock): Observable<Flock> {
    return this.http.put<Flock>(`${this.baseUrl}/flocks/${id}`, flock);
  }
  deleteFlock(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/flocks/${id}`);
  }

  // Daily Logs
  getDailyLogs(flockId?: string, startDate?: string, endDate?: string): Observable<DailyLog[]> {
    let params = new HttpParams();
    if (flockId) params = params.set('flockId', flockId);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    return this.http.get<DailyLog[]>(`${this.baseUrl}/daily-logs`, { params });
  }
  createDailyLog(log: DailyLog): Observable<DailyLog> {
    return this.http.post<DailyLog>(`${this.baseUrl}/daily-logs`, log);
  }
  updateDailyLog(id: string, log: DailyLog): Observable<DailyLog> {
    return this.http.put<DailyLog>(`${this.baseUrl}/daily-logs/${id}`, log);
  }
  deleteDailyLog(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/daily-logs/${id}`);
  }

  // Feed Inventory
  getFeedInventory(farmId?: string): Observable<FeedInventory[]> {
    let params = new HttpParams();
    if (farmId) params = params.set('farmId', farmId);
    return this.http.get<FeedInventory[]>(`${this.baseUrl}/feed-inventory`, { params });
  }
  createFeedInventory(feed: FeedInventory): Observable<FeedInventory> {
    return this.http.post<FeedInventory>(`${this.baseUrl}/feed-inventory`, feed);
  }

  // Vaccination Health
  getVaccinationHealth(flockId?: string): Observable<VaccinationHealth[]> {
    let params = new HttpParams();
    if (flockId) params = params.set('flockId', flockId);
    return this.http.get<VaccinationHealth[]>(`${this.baseUrl}/vaccination-health`, { params });
  }
  createVaccinationHealth(vax: VaccinationHealth): Observable<VaccinationHealth> {
    return this.http.post<VaccinationHealth>(`${this.baseUrl}/vaccination-health`, vax);
  }

  // Expenses
  getExpenses(): Observable<Expense[]> {
    return this.http.get<Expense[]>(`${this.baseUrl}/expenses`);
  }
  createExpense(expense: Expense): Observable<Expense> {
    return this.http.post<Expense>(`${this.baseUrl}/expenses`, expense);
  }

  // Sales
  getSales(): Observable<Sale[]> {
    return this.http.get<Sale[]>(`${this.baseUrl}/sales`);
  }
  createSale(sale: Sale): Observable<Sale> {
    return this.http.post<Sale>(`${this.baseUrl}/sales`, sale);
  }

  // Egg Rates & Weather
  getTodayEggRate(): Observable<EggRate> {
    return this.http.get<EggRate>(`${this.baseUrl}/egg-rates/today`);
  }
  getEggRates(): Observable<EggRate[]> {
    return this.http.get<EggRate[]>(`${this.baseUrl}/egg-rates`);
  }
  saveEggRate(eggRate: EggRate): Observable<EggRate> {
    return this.http.post<EggRate>(`${this.baseUrl}/egg-rates`, eggRate);
  }
  getTodayWeather(): Observable<WeatherInfo> {
    return this.http.get<WeatherInfo>(`${this.baseUrl}/weather/today`);
  }

  // Reports
  getDashboardReport(): Observable<DashboardReport> {
    return this.http.get<DashboardReport>(`${this.baseUrl}/reports/dashboard`);
  }
  getDailyProductionReport(startDate?: string, endDate?: string): Observable<DailyProductionReport[]> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    return this.http.get<DailyProductionReport[]>(`${this.baseUrl}/reports/daily-production`, { params });
  }
  getDailyMortalityReport(startDate?: string, endDate?: string): Observable<DailyMortalityReport[]> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    return this.http.get<DailyMortalityReport[]>(`${this.baseUrl}/reports/daily-mortality`, { params });
  }
  getActiveFarmReport(): Observable<ActiveFarmReport[]> {
    return this.http.get<ActiveFarmReport[]>(`${this.baseUrl}/reports/active-farms`);
  }
  getFinancialReport(): Observable<FinancialReport[]> {
    return this.http.get<FinancialReport[]>(`${this.baseUrl}/reports/financial`);
  }

  // Advisory
  getFarmAdvisory(farmId: string): Observable<AdvisoryDto[]> {
    return this.http.get<AdvisoryDto[]>(`${this.baseUrl}/advisory/farm/${farmId}`);
  }

  // Ad Posts / Market Announcements
  getAdPosts(userId?: string): Observable<AdPost[]> {
    let params = new HttpParams();
    if (userId) params = params.set('userId', userId);
    return this.http.get<AdPost[]>(`${this.baseUrl}/ad-posts`, { params });
  }
  createAdPost(adPost: AdPost): Observable<AdPost> {
    return this.http.post<AdPost>(`${this.baseUrl}/ad-posts`, adPost);
  }
  updateAdPost(id: string, adPost: AdPost): Observable<AdPost> {
    return this.http.put<AdPost>(`${this.baseUrl}/ad-posts/${id}`, adPost);
  }
  deleteAdPost(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/ad-posts/${id}`);
  }
}
