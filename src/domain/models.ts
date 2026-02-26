// Domain Models - Core business entities

export interface Route {
  id: number;
  vesselName: string;
  vesselType: string;
  routeName: string;
  fuelType: string;
  distanceNm: number;
  fuelConsumptionMt: number;
  year: number;
  ghgIntensity: number;
  isBaseline: boolean;
  createdAt: string;
}

export interface ShipCompliance {
  id: number;
  vesselName: string;
  year: number;
  complianceBalance: number;
  bankedSurplus: number;
  adjustedCb: number;
  createdAt: string;
  updatedAt: string;
}

export interface BankEntry {
  id: number;
  vesselName: string;
  year: number;
  amount: number;
  operationType: 'BANK' | 'APPLY';
  createdAt: string;
}

export interface Pool {
  id: number;
  poolName: string;
  year: number;
  createdAt: string;
}

export interface PoolMember {
  id: number;
  poolId: number;
  vesselName: string;
  adjustedCb: number;
  createdAt: string;
}

export interface ComplianceCalculation {
  vesselName: string;
  baselineGhg: number;
  comparisonGhg: number;
  complianceBalance: number;
  percentageChange: number;
  isCompliant: boolean;
}
