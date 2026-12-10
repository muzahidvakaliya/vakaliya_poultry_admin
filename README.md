# Vakaliya Poultry - Angular Admin Control Panel

This is the Angular Admin Web Panel for Vakaliya Poultry Solution, communicating with the Spring Boot MongoDB REST API backend.

## Features
- **System Overview & Dashboard**: Total user counts, active farm stats, live bird populations, daily production & mortality metrics, quick financial snapshot.
- **User Control & Activation**: List system users, filter by role (ADMIN, FARM_MANAGER, OWNER, PARTNER), toggle **Activate/Deactivate User** status, create new users.
- **Farm Management**: List all poultry farms, view shed counts and total bird capacities, assign owners/partners, toggle **Activate/Deactivate Farm** status, add new farms.
- **Owners & Partners**: Manage farm owners, company info, tax IDs, and business partners (feed suppliers, distributors, commission rates).
- **Flock Batch Management**: Track active, upcoming, and completed batches, initial chicks vs current live birds.
- **Daily Logging**: Track mortality count, feed consumed (kg), water (L), eggs collected, avg body weight (g), and ambient temperature (°C).
- **Reports & Analytics**:
  - **Daily Production Report**
  - **Daily Mortality Report**
  - **Active Farms Report**
  - **Financial Summary Report (Expenses vs Revenue)**

## Prerequisites
- Node.js (v18+)
- Angular CLI (`npm install -g @angular/cli`)

## Quick Start
```bash
# Navigate to admin panel directory
cd /Users/onlymec/MYPROJECT/vakaliya_poultry_admin

# Install dependencies
npm install

# Start local dev server
npm start
```

The admin panel will open at `http://localhost:4200/`. Make sure the Spring Boot backend (`vakaliya_poultry_backend`) is running on `http://localhost:8080`.

Sign in with a backend user (email, phone or user ID + password). The login is kept for the browser tab session;
**Settings** (left sidebar, or your name in the top bar) opens a side panel with your profile picture, profile, password and **Sign out**. Farm photos are uploaded from the Farm Management table. What you see depends on your role: ADMIN sees every customer, an OWNER only their own farms.
