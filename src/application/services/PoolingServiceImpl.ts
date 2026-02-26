// Application - Pooling Service Implementation

import type { PoolingService } from '@/domain/ports/services';
import type { PoolRepository, ComplianceRepository } from '@/domain/ports/repositories';

export class PoolingServiceImpl implements PoolingService {
  constructor(
    private poolRepo: PoolRepository,
    private complianceRepo: ComplianceRepository
  ) {}

  async validatePool(vesselNames: string[]): Promise<{ valid: boolean; error?: string }> {
    if (vesselNames.length < 2) {
      return { valid: false, error: 'Pool must have at least 2 vessels' };
    }

    // Get compliance data for all vessels
    const complianceData = await Promise.all(
      vesselNames.map(name => this.complianceRepo.findByVessel(name))
    );

    // Check if all vessels have compliance records
    if (complianceData.some(c => c === null)) {
      return { valid: false, error: 'All vessels must have compliance records' };
    }

    const adjustedCbs = complianceData.map(c => c!.adjustedCb);
    const totalAdjustedCb = adjustedCbs.reduce((sum, cb) => sum + cb, 0);

    // Validation rules:
    // 1. Sum of adjusted CBs must be >= 0
    if (totalAdjustedCb < 0) {
      return { valid: false, error: 'Pool total adjusted CB must be non-negative (≥ 0)' };
    }

    // 2. At least one vessel must have a surplus and one must have a deficit
    const hasSurplus = adjustedCbs.some(cb => cb > 0);
    const hasDeficit = adjustedCbs.some(cb => cb < 0);

    if (!hasSurplus || !hasDeficit) {
      return { 
        valid: false, 
        error: 'Pool must contain at least one vessel with surplus and one with deficit' 
      };
    }

    return { valid: true };
  }

  async createPool(poolName: string, year: number, vesselNames: string[]): Promise<number> {
    // Validate pool
    const validation = await this.validatePool(vesselNames);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    // Get compliance data for members
    const members = await Promise.all(
      vesselNames.map(async (name) => {
        const compliance = await this.complianceRepo.findByVessel(name);
        return {
          vesselName: name,
          adjustedCb: compliance!.adjustedCb,
        };
      })
    );

    // Create pool
    const pool = await this.poolRepo.create(
      { poolName, year },
      members
    );

    return pool.id;
  }
}
