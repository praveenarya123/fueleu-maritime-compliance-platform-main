// Application - Banking Service Implementation

import type { BankingService } from '@/domain/ports/services';
import type { BankingRepository, ComplianceRepository } from '@/domain/ports/repositories';

export class BankingServiceImpl implements BankingService {
  constructor(
    private bankingRepo: BankingRepository,
    private complianceRepo: ComplianceRepository
  ) {}

  async bankSurplus(vesselName: string, amount: number, year: number): Promise<void> {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }

    const compliance = await this.complianceRepo.findByVessel(vesselName);
    if (!compliance) {
      throw new Error('Vessel compliance record not found');
    }

    if (compliance.complianceBalance <= 0) {
      throw new Error('Cannot bank a deficit. Only positive compliance balance can be banked.');
    }

    if (amount > compliance.complianceBalance) {
      throw new Error('Cannot bank more than the current compliance balance');
    }

    // Create bank entry
    await this.bankingRepo.createEntry({
      vesselName,
      year,
      amount,
      operationType: 'BANK',
    });

    // Update compliance: increase banked surplus, adjust CB
    const newBankedSurplus = (compliance.bankedSurplus || 0) + amount;
    const newAdjustedCb = compliance.complianceBalance - amount;

    await this.complianceRepo.update(vesselName, {
      bankedSurplus: newBankedSurplus,
      adjustedCb: newAdjustedCb,
    });
  }

  async applySurplus(vesselName: string, amount: number, year: number): Promise<void> {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }

    const compliance = await this.complianceRepo.findByVessel(vesselName);
    if (!compliance) {
      throw new Error('Vessel compliance record not found');
    }

    if ((compliance.bankedSurplus || 0) < amount) {
      throw new Error('Insufficient banked surplus to apply');
    }

    // Create bank entry (negative amount to indicate application)
    await this.bankingRepo.createEntry({
      vesselName,
      year,
      amount: -amount,
      operationType: 'APPLY',
    });

    // Update compliance: decrease banked surplus, adjust CB
    const newBankedSurplus = (compliance.bankedSurplus || 0) - amount;
    const newAdjustedCb = compliance.complianceBalance + amount;

    await this.complianceRepo.update(vesselName, {
      bankedSurplus: newBankedSurplus,
      adjustedCb: newAdjustedCb,
    });
  }
}
