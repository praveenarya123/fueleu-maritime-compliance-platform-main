// Ports - Repository interfaces (hexagonal architecture)

import type { Route, ShipCompliance, BankEntry, Pool, PoolMember } from '../models';

export interface RouteRepository {
  findAll(filters?: { vesselType?: string; fuelType?: string; year?: number }): Promise<Route[]>;
  findById(id: number): Promise<Route | null>;
  create(route: Omit<Route, 'id' | 'createdAt'>): Promise<Route>;
  update(id: number, route: Partial<Route>): Promise<Route>;
  delete(id: number): Promise<void>;
  setBaseline(vesselName: string, routeId: number): Promise<void>;
  findBaseline(vesselName: string): Promise<Route | null>;
}

export interface ComplianceRepository {
  findByVessel(vesselName: string): Promise<ShipCompliance | null>;
  create(compliance: Omit<ShipCompliance, 'id' | 'createdAt' | 'updatedAt'>): Promise<ShipCompliance>;
  update(vesselName: string, data: Partial<ShipCompliance>): Promise<ShipCompliance>;
}

export interface BankingRepository {
  createEntry(entry: Omit<BankEntry, 'id' | 'createdAt'>): Promise<BankEntry>;
  findByVessel(vesselName: string): Promise<BankEntry[]>;
}

export interface PoolRepository {
  create(pool: Omit<Pool, 'id' | 'createdAt'>, members: Omit<PoolMember, 'id' | 'poolId' | 'createdAt'>[]): Promise<Pool>;
  findById(id: number): Promise<Pool | null>;
  findMembers(poolId: number): Promise<PoolMember[]>;
  findAll(): Promise<Pool[]>;
}
