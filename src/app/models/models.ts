export interface User {
  id?: string;
  tenantId?: string;
  userId?: string;
  firstName: string;
  lastName: string;
  dialCode?: string;
  phoneNumber?: string;
  email: string;
  password?: string;
  role: string;
  address?: string;
  active: boolean;
  status?: string;
  createdDate?: string;
  photoId?: string;
}

export interface Owner {
  id?: string;
  ownerId?: string;
  userId?: string;
  ownerName: string;
  companyName?: string;
  ownershipPercent?: number;
  taxId?: string;
  status?: string;
  createdDate?: string;
}

export interface Partner {
  id?: string;
  partnerId?: string;
  userId?: string;
  partnerName: string;
  partnerType?: string;
  commissionRate?: number;
  agreementDate?: string;
  status?: string;
  createdDate?: string;
}

export interface Farm {
  id?: string;
  farmId?: string;
  ownerId?: string;
  partnerId?: string;
  farmName: string;
  location?: string;
  totalCapacity?: number;
  shedCount?: number;
  status?: string;
  active: boolean;
  createdDate?: string;
  createdBy?: string;
  photoId?: string;
}

export interface Flock {
  id?: string;
  flockId?: string;
  farmId: string;
  batchName: string;
  breed?: string;
  initialBirds: number;
  currentBirds?: number;
  placementDate?: string;
  expectedEndDate?: string;
  status?: string;
  createdDate?: string;
  shedNo?: string;
  hatchDate?: string;
}

export interface DailyLog {
  id?: string;
  logId?: string;
  flockId: string;
  logDate: string;
  mortalityCount?: number;
  feedConsumedKg?: number;
  waterConsumedL?: number;
  avgWeightGrams?: number;
  temperatureC?: number;
  eggsCollected?: number;
  notes?: string;
  recordedBy?: string;
}

export interface FeedInventory {
  id?: string;
  feedId?: string;
  farmId?: string;
  partnerId?: string;
  feedType: string;
  brand?: string;
  quantityKg: number;
  unitPrice?: number;
  lastUpdated?: string;
}

export interface VaccinationHealth {
  id?: string;
  healthId?: string;
  flockId: string;
  treatmentType: string;
  medicineName: string;
  scheduledDate?: string;
  administeredDate?: string;
  dosage?: string;
  status?: string;
  notes?: string;
}

export interface Expense {
  id?: string;
  expenseId?: string;
  farmId?: string;
  flockId?: string;
  category: string;
  amount: number;
  expenseDate?: string;
  paymentStatus?: string;
  description?: string;
  recordedBy?: string;
}

export interface Sale {
  id?: string;
  saleId?: string;
  flockId: string;
  partnerId?: string;
  birdsSold: number;
  totalWeightKg?: number;
  pricePerKg?: number;
  totalAmount?: number;
  saleDate?: string;
  paymentStatus?: string;
}

export interface EggRate {
  id?: string;
  rateId?: string;
  rateDate?: string;
  ratePerEgg: number;
  ratePer100Eggs?: number;
  ratePerTray?: number;
  region?: string;
  notes?: string;
  createdDate?: string;
  updatedBy?: string;
}

export interface WeatherInfo {
  location: string;
  temperatureC: number;
  feelsLikeC: number;
  humidityPercent: number;
  condition: string;
  windSpeedKmH: number;
  weatherAdvice?: string;
  lastUpdated: string;
}

export interface DashboardReport {
  totalUsers: number;
  activeUsers: number;
  totalFarms: number;
  activeFarms: number;
  runningFlocks: number;
  totalBirds: number;
  todayMortality: number;
  todayFeedKg: number;
  todayEggs: number;
  totalExpenses: number;
  totalSales: number;
  todayEggRate?: EggRate;
  todayWeather?: WeatherInfo;
}

export interface DailyProductionReport {
  logDate: string;
  flockId: string;
  batchName: string;
  farmName: string;
  feedConsumedKg: number;
  waterConsumedL: number;
  eggsCollected: number;
  avgWeightGrams: number;
  temperatureC: number;
}

export interface DailyMortalityReport {
  logDate: string;
  flockId: string;
  batchName: string;
  farmName: string;
  mortalityCount: number;
  currentBirds: number;
  mortalityRatePercent: number;
}

export interface ActiveFarmReport {
  farmId: string;
  farmName: string;
  location: string;
  ownerName: string;
  partnerName: string;
  shedCount: number;
  totalCapacity: number;
  runningFlocksCount: number;
  totalLiveBirds: number;
  status: string;
}

export interface FinancialReport {
  farmId: string;
  farmName: string;
  totalExpenses: number;
  totalSales: number;
  netProfitLoss: number;
}

export interface AdvisoryDto {
  farmId: string;
  flockId: string;
  farmName: string;
  batchName: string;
  medicineAdvice: string[];
  feedAdvice: string[];
  marketAdvice: string[];
  vaccinationAlerts: string[];
}

export interface AdPost {
  id?: string;
  adId?: string;
  userId?: string;
  title: string;
  category: string;
  description?: string;
  price?: number;
  phoneNumber?: string;
  status: string;
  createdDate?: string;
}

/** GET /api/users/{id}/overview: the user with partners, farms and each farm's data. */
export interface UserOverview {
  user: User;
  ownerProfiles: Owner[];
  partnerProfiles: Partner[];
  partners: PartnerLink[];
  farms: FarmData[];
  totals: OverviewTotals;
}

export interface PartnerLink {
  partner: Partner;
  partnerUser?: User | null;
  farmIds: string[];
  farmNames: string[];
}

export interface FarmData {
  farm: Farm;
  /** OWNER | CREATED | PARTNER | ACCOUNT: why this farm belongs to the user */
  relation: string;
  partner?: Partner | null;
  owner?: Owner | null;
  flocks: FlockData[];
  recentLogs: LogRow[];
  liveBirds: number;
  runningFlocks: number;
  feedStockKg: number;
  eggStock: number;
  totalExpenses: number;
  totalSales: number;
  profit: number;
}

export interface FlockData {
  flock: Flock;
  ageDays: number;
  ageWeeks: number;
  lastLogDate?: string | null;
  mortalityLast7Days: number;
  lastProductionPct?: number | null;
}

export interface LogRow {
  logId: string;
  flockId: string;
  batchName: string;
  logDate: string;
  mortality: number;
  culls: number;
  eggs: number;
  feedKg: number;
  birds: number;
  productionPct: number;
}

export interface OverviewTotals {
  farms: number;
  totalCapacity: number;
  liveBirds: number;
  runningFlocks: number;
  partners: number;
  feedStockKg: number;
  eggStock: number;
  totalExpenses: number;
  totalSales: number;
  profit: number;
}
