// Application - Compliance Service Implementation

import type { ComplianceService } from '@/domain/ports/services';
import type { RouteRepository, ComplianceRepository } from '@/domain/ports/repositories';
import type { ComplianceCalculation } from '@/domain/models';

export class ComplianceServiceImpl implements ComplianceService {
  constructor(
    private routeRepo: RouteRepository,
    private complianceRepo: ComplianceRepository
  ) {}

  async calculateCompliance(
    vesselName: string,
    baselineRouteId: number,
    comparisonRouteId: number
  ): Promise<ComplianceCalculation> {
    const baselineRoute = await this.routeRepo.findById(baselineRouteId);
    const comparisonRoute = await this.routeRepo.findById(comparisonRouteId);

    if (!baselineRoute || !comparisonRoute) {
      throw new Error('Route not found');
    }

    if (baselineRoute.vesselName !== vesselName || comparisonRoute.vesselName !== vesselName) {
      throw new Error('Routes must belong to the specified vessel');
    }

    const baselineGhg = baselineRoute.ghgIntensity;
    const comparisonGhg = comparisonRoute.ghgIntensity;
    const complianceBalance = baselineGhg - comparisonGhg;
    const percentageChange = ((comparisonGhg - baselineGhg) / baselineGhg) * 100;
    const isCompliant = complianceBalance >= 0;

    // Update or create compliance record
    const existingCompliance = await this.complianceRepo.findByVessel(vesselName);
    
    if (existingCompliance) {
      await this.complianceRepo.update(vesselName, {
        complianceBalance,
        adjustedCb: complianceBalance,
        year: comparisonRoute.year,
      });
    } else {
      await this.complianceRepo.create({
        vesselName,
        year: comparisonRoute.year,
        complianceBalance,
        bankedSurplus: 0,
        adjustedCb: complianceBalance,
      });
    }

    return {
      vesselName,
      baselineGhg,
      comparisonGhg,
      complianceBalance,
      percentageChange,
      isCompliant,
    };
  }
}
