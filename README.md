# FuelEU Maritime Compliance Platform

A comprehensive Next.js application for managing vessel compliance with FuelEU Maritime regulations, featuring route management, compliance balance calculations, banking operations, and pooling functionality.

![FuelEU Maritime Compliance](https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=1200&h=400&fit=crop)

## 🚀 Features

### ✅ Routes Management
- View all vessel routes with filtering by vessel type, fuel type, and year
- Set baseline routes for compliance calculations
- CRUD operations for route data
- Real-time updates and validation

### 📊 Compliance Comparison
- Calculate compliance balance between baseline and comparison routes
- Visual GHG intensity comparison with charts
- Percentage change calculations
- Compliance status indicators (Compliant/Non-Compliant)

### 💰 Banking Operations
- Bank positive compliance balance for future use
- Apply banked surplus to improve current compliance
- Real-time balance tracking
- Comprehensive validation rules

### 👥 Pooling System
- Create pools with multiple vessels
- Automatic validation (sum ≥ 0, deficit/surplus mix required)
- Real-time pool summary and status
- Member selection with visual indicators

---

## 🏗️ Architecture

### Hexagonal Architecture (Ports & Adapters)

```
┌─────────────────────────────────────────────────────────┐
│                     API Layer (Next.js)                  │
│  /api/routes  /api/compliance  /api/banking  /api/pools │
└────────────────────────┬────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│              Application Services Layer                  │
│  ComplianceServiceImpl  BankingServiceImpl               │
│  PoolingServiceImpl                                      │
└────────────────────────┬────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│                   Domain Layer                           │
│  Models: Route, ShipCompliance, BankEntry, Pool         │
│  Ports: Repository & Service Interfaces                 │
└────────────────────────┬────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│              Infrastructure Layer                        │
│  RouteRepositoryImpl  ComplianceRepositoryImpl           │
│  BankingRepositoryImpl  PoolRepositoryImpl               │
└────────────────────────┬────────────────────────────────┘
                         │
                   ┌─────▼──────┐
                   │  Database  │
                   │ (Turso DB) │
                   └────────────┘
```

### Technology Stack

**Frontend:**
- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- Shadcn/UI components
- Recharts for visualization
- Sonner for notifications

**Backend:**
- Next.js API Routes
- Drizzle ORM
- Turso Database (libsql/SQLite)

**Architecture:**
- Hexagonal (Ports & Adapters)
- Repository Pattern
- Service Layer Pattern
- Dependency Injection

---

## 📦 Installation

### Prerequisites
- Node.js 18+ or Bun
- Git

### Setup Steps

1. **Clone the repository:**
```bash
git clone <repository-url>
cd fueleu-maritime-compliance
```

2. **Install dependencies:**
```bash
npm install
# or
bun install
```

3. **Environment variables are already configured:**
The `.env` file is already set up with Turso database credentials.

4. **Run database migrations and seed:**
```bash
npx drizzle-kit push
bun run src/db/seeds/routes.ts
bun run src/db/seeds/shipCompliance.ts
```

5. **Start the development server:**
```bash
npm run dev
# or
bun dev
```

6. **Open your browser:**
Navigate to [http://localhost:3000](http://localhost:3000)

---

## 🗄️ Database Schema

### Tables

#### **routes**
| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| vessel_name | text | Vessel identifier |
| vessel_type | text | Container Ship, Bulk Carrier, Tanker |
| route_name | text | Route description |
| fuel_type | text | VLSFO, LNG, MGO |
| distance_nm | real | Distance in nautical miles |
| fuel_consumption_mt | real | Fuel consumed in metric tons |
| year | integer | Year of operation |
| ghg_intensity | real | GHG intensity (gCO₂eq/MJ) |
| is_baseline | boolean | Baseline flag |
| created_at | text | Timestamp |

#### **ship_compliance**
| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| vessel_name | text | Vessel identifier (unique) |
| year | integer | Compliance year |
| compliance_balance | real | CB value |
| banked_surplus | real | Stored surplus |
| adjusted_cb | real | CB after adjustments |
| created_at | text | Timestamp |
| updated_at | text | Last update timestamp |

#### **bank_entries**
| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| vessel_name | text | Vessel identifier |
| year | integer | Year of operation |
| amount | real | Banking amount |
| operation_type | text | BANK or APPLY |
| created_at | text | Timestamp |

#### **pools**
| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| pool_name | text | Pool identifier |
| year | integer | Pool year |
| created_at | text | Timestamp |

#### **pool_members**
| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| pool_id | integer | Foreign key to pools |
| vessel_name | text | Vessel identifier |
| adjusted_cb | real | Vessel's adjusted CB |
| created_at | text | Timestamp |

---

## 🔌 API Documentation

### Routes API

#### GET `/api/routes`
Fetch all routes with optional filters.

**Query Parameters:**
- `vesselType` (optional): Filter by vessel type
- `fuelType` (optional): Filter by fuel type
- `year` (optional): Filter by year

**Response:**
```json
[
  {
    "id": 1,
    "vesselName": "Nordic Star",
    "vesselType": "Container Ship",
    "routeName": "Rotterdam-Singapore",
    "fuelType": "VLSFO",
    "distanceNm": 8500,
    "fuelConsumptionMt": 450,
    "year": 2025,
    "ghgIntensity": 92.5,
    "isBaseline": true,
    "createdAt": "2024-01-01T00:00:00Z"
  }
]
```

#### POST `/api/routes/set-baseline`
Set a route as baseline for a vessel.

**Request Body:**
```json
{
  "vesselName": "Nordic Star",
  "routeId": 1
}
```

---

### Compliance API

#### GET `/api/compliance?vesselName={name}`
Get compliance data for a vessel.

#### POST `/api/compliance/calculate`
Calculate compliance balance between baseline and comparison routes.

**Request Body:**
```json
{
  "vesselName": "Nordic Star",
  "baselineRouteId": 1,
  "comparisonRouteId": 2
}
```

---

### Banking API

#### POST `/api/banking/bank`
Bank positive compliance balance.

**Validation Rules:**
- Amount must be positive
- Current CB must be positive
- Amount cannot exceed current CB

#### POST `/api/banking/apply`
Apply banked surplus to current compliance.

---

### Pooling API

#### POST `/api/pools/validate`
Validate pool configuration before creation.

**Validation Rules:**
1. Minimum 2 vessels
2. All vessels must have compliance records
3. Sum of adjusted CBs ≥ 0
4. At least one vessel with surplus (CB > 0)
5. At least one vessel with deficit (CB < 0)

#### POST `/api/pools`
Create a new pool.

#### GET `/api/pools`
List all pools.

---

## 🧪 Testing

### Run Tests
```bash
bun test
```

### Unit Tests
Located in `src/__tests__/unit/`
- Business logic tests
- Service layer tests
- Validation tests

### Integration Tests
Located in `src/__tests__/integration/`
- API endpoint tests
- Database operation tests

---

## 📁 Project Structure

```
fueleu-maritime-compliance/
├── src/
│   ├── app/
│   │   ├── api/              # REST API endpoints
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/               # Shadcn/UI components
│   │   ├── RoutesTab.tsx
│   │   ├── CompareTab.tsx
│   │   ├── BankingTab.tsx
│   │   └── PoolingTab.tsx
│   ├── domain/
│   │   ├── models.ts
│   │   └── ports/
│   ├── application/
│   │   └── services/
│   ├── infrastructure/
│   │   └── repositories/
│   ├── db/
│   │   ├── schema.ts
│   │   └── seeds/
│   └── __tests__/
├── AGENT_WORKFLOW.md
├── REFLECTION.md
└── README.md
```

---

## 🚢 Usage Guide

### 1. Routes Tab
1. View all routes in the table
2. Use filters to narrow down results
3. Click "Set Baseline" on any route to mark it as baseline

### 2. Compare Tab
1. Select a vessel from the dropdown
2. The baseline route is auto-populated
3. Choose a comparison route
4. Click "Calculate Compliance"

### 3. Banking Tab
1. Select a vessel
2. Bank positive CB or apply banked surplus
3. View updated balances in real-time

### 4. Pooling Tab
1. Enter pool name and year
2. Select vessels using checkboxes
3. Click "Validate Pool" to check rules
4. If valid, click "Create Pool"

---

## 📄 License

This project is licensed under the MIT License.

---

**Built with ❤️ using Next.js, TypeScript, and Clean Architecture**