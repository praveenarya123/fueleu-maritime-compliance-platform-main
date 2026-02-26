// Unit Tests - Compliance Service

import { describe, it, expect, beforeEach, mock } from 'bun:test';
import { ComplianceServiceImpl } from '@/application/services/ComplianceServiceImpl';
import type { RouteRepository, ComplianceRepository } from '@/domain/ports/repositories';
import type { Route, ShipCompliance } from '@/domain/models';

describe('ComplianceServiceImpl', () => {
  let complianceService: ComplianceServiceImpl;
  let mockRouteRepo: RouteRepository;
  let mockComplianceRepo: ComplianceRepository;

  beforeEach(() => {
    // Mock repositories
    mockRouteRepo = {
      findById: mock(async (id: number) => {
        const routes: Record<number, Route> = {
          1: {
            id: 1,
            vesselName: 'Test Vessel',
            vesselType: 'Container Ship',
            routeName: 'Baseline Route',
            fuelType: 'VLSFO',
            distanceNm: 8500,
            fuelConsumptionMt: 450,
            year: 2025,
            ghgIntensity: 92.5,
            isBaseline: true,
            createdAt: '2024-01-01T00:00:00Z',
          },
          2: {
            id: 2,
            vesselName: 'Test Vessel',
            vesselType: 'Container Ship',
            routeName: 'Comparison Route',
            fuelType: 'VLSFO',
            distanceNm: 7200,
            fuelConsumptionMt: 380,
            year: 2026,
            ghgIntensity: 91.8,
            isBaseline: false,
            createdAt: '2024-01-01T00:00:00Z',
          },
        };
        return routes[id] || null;
      }),
    } as any;

    mockComplianceRepo = {
      findByVessel: mock(async () => null),
      create: mock(async (data: any) => ({
        id: 1,
        ...data,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      })),
      update: mock(async (vesselName: string, data: any) => ({
        id: 1,
        vesselName,
        year: 2026,
        complianceBalance: 0,
        bankedSurplus: 0,
        adjustedCb: 0,
        ...data,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      })),
    } as any;

    complianceService = new ComplianceServiceImpl(mockRouteRepo, mockComplianceRepo);
  });

  it('should calculate compliance balance correctly', async () => {
    const result = await complianceService.calculateCompliance('Test Vessel', 1, 2);

    expect(result.vesselName).toBe('Test Vessel');
    expect(result.baselineGhg).toBe(92.5);
    expect(result.comparisonGhg).toBe(91.8);
    expect(result.complianceBalance).toBe(0.7); // 92.5 - 91.8
    expect(result.isCompliant).toBe(true);
  });

  it('should calculate percentage change correctly', async () => {
    const result = await complianceService.calculateCompliance('Test Vessel', 1, 2);

    // ((91.8 - 92.5) / 92.5) * 100 = -0.756...
    expect(result.percentageChange).toBeCloseTo(-0.76, 1);
  });

  it('should mark as non-compliant when CB is negative', async () => {
    // Mock a route with higher GHG than baseline
    mockRouteRepo.findById = mock(async (id: number) => {
      if (id === 2) {
        return {
          id: 2,
          vesselName: 'Test Vessel',
          vesselType: 'Container Ship',
          routeName: 'High GHG Route',
          fuelType: 'VLSFO',
          distanceNm: 7200,
          fuelConsumptionMt: 380,
          year: 2026,
          ghgIntensity: 95.0, // Higher than baseline
          isBaseline: false,
          createdAt: '2024-01-01T00:00:00Z',
        };
      }
      return mockRouteRepo.findById(id);
    }) as any;

    const result = await complianceService.calculateCompliance('Test Vessel', 1, 2);

    expect(result.complianceBalance).toBe(-2.5); // 92.5 - 95.0
    expect(result.isCompliant).toBe(false);
  });

  it('should throw error when baseline route not found', async () => {
    mockRouteRepo.findById = mock(async () => null) as any;

    try {
      await complianceService.calculateCompliance('Test Vessel', 999, 2);
      expect(true).toBe(false); // Should not reach here
    } catch (error) {
      expect((error as Error).message).toBe('Route not found');
    }
  });

  it('should throw error when routes belong to different vessels', async () => {
    mockRouteRepo.findById = mock(async (id: number) => {
      if (id === 2) {
        return {
          id: 2,
          vesselName: 'Different Vessel', // Different vessel
          vesselType: 'Container Ship',
          routeName: 'Route',
          fuelType: 'VLSFO',
          distanceNm: 7200,
          fuelConsumptionMt: 380,
          year: 2026,
          ghgIntensity: 91.8,
          isBaseline: false,
          createdAt: '2024-01-01T00:00:00Z',
        };
      }
      return mockRouteRepo.findById(id);
    }) as any;

    try {
      await complianceService.calculateCompliance('Test Vessel', 1, 2);
      expect(true).toBe(false);
    } catch (error) {
      expect((error as Error).message).toBe('Routes must belong to the specified vessel');
    }
  });
});
