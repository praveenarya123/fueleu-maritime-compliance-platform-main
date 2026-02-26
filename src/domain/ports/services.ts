// Ports - Service interfaces

import type { ComplianceCalculation } from '../models';

export interface ComplianceService {
  calculateCompliance(vesselName: string, baselineRouteId: number, comparisonRouteId: number): Promise<ComplianceCalculation>;
}

export interface BankingService {
  bankSurplus(vesselName: string, amount: number, year: number): Promise<void>;
  applySurplus(vesselName: string, amount: number, year: number): Promise<void>;
}

export interface PoolingService {
  createPool(poolName: string, year: number, vesselNames: string[]): Promise<number>;
  validatePool(vesselNames: string[]): Promise<{ valid: boolean; error?: string }>;
}
