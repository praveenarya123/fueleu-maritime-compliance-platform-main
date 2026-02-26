// Unit Tests - Banking Service

import { describe, it, expect, beforeEach, mock } from 'bun:test';
import { BankingServiceImpl } from '@/application/services/BankingServiceImpl';
import type { BankingRepository, ComplianceRepository } from '@/domain/ports/repositories';

describe('BankingServiceImpl', () => {
  let bankingService: BankingServiceImpl;
  let mockBankingRepo: BankingRepository;
  let mockComplianceRepo: ComplianceRepository;

  beforeEach(() => {
    mockBankingRepo = {
      createEntry: mock(async (entry: any) => ({
        id: 1,
        ...entry,
        createdAt: '2024-01-01T00:00:00Z',
      })),
      findByVessel: mock(async () => []),
    } as any;

    mockComplianceRepo = {
      findByVessel: mock(async (vesselName: string) => ({
        id: 1,
        vesselName,
        year: 2026,
        complianceBalance: 1.5,
        bankedSurplus: 0.5,
        adjustedCb: 1.5,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      })),
      update: mock(async (vesselName: string, data: any) => ({
        id: 1,
        vesselName,
        year: 2026,
        complianceBalance: 1.5,
        bankedSurplus: 0,
        adjustedCb: 0,
        ...data,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      })),
    } as any;

    bankingService = new BankingServiceImpl(mockBankingRepo, mockComplianceRepo);
  });

  describe('bankSurplus', () => {
    it('should bank positive CB successfully', async () => {
      await bankingService.bankSurplus('Test Vessel', 0.5, 2026);

      expect(mockBankingRepo.createEntry).toHaveBeenCalledWith({
        vesselName: 'Test Vessel',
        year: 2026,
        amount: 0.5,
        operationType: 'BANK',
      });

      expect(mockComplianceRepo.update).toHaveBeenCalledWith('Test Vessel', {
        bankedSurplus: 1.0, // 0.5 + 0.5
        adjustedCb: 1.0, // 1.5 - 0.5
      });
    });

    it('should throw error when amount is not positive', async () => {
      try {
        await bankingService.bankSurplus('Test Vessel', 0, 2026);
        expect(true).toBe(false);
      } catch (error) {
        expect((error as Error).message).toBe('Amount must be positive');
      }

      try {
        await bankingService.bankSurplus('Test Vessel', -0.5, 2026);
        expect(true).toBe(false);
      } catch (error) {
        expect((error as Error).message).toBe('Amount must be positive');
      }
    });

    it('should throw error when compliance record not found', async () => {
      mockComplianceRepo.findByVessel = mock(async () => null) as any;

      try {
        await bankingService.bankSurplus('Unknown Vessel', 0.5, 2026);
        expect(true).toBe(false);
      } catch (error) {
        expect((error as Error).message).toBe('Vessel compliance record not found');
      }
    });

    it('should throw error when CB is not positive', async () => {
      mockComplianceRepo.findByVessel = mock(async (vesselName: string) => ({
        id: 1,
        vesselName,
        year: 2026,
        complianceBalance: -0.5, // Negative CB
        bankedSurplus: 0,
        adjustedCb: -0.5,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      })) as any;

      try {
        await bankingService.bankSurplus('Test Vessel', 0.5, 2026);
        expect(true).toBe(false);
      } catch (error) {
        expect((error as Error).message).toContain('Cannot bank a deficit');
      }
    });

    it('should throw error when amount exceeds CB', async () => {
      try {
        await bankingService.bankSurplus('Test Vessel', 2.0, 2026); // CB is 1.5
        expect(true).toBe(false);
      } catch (error) {
        expect((error as Error).message).toContain('Cannot bank more than');
      }
    });
  });

  describe('applySurplus', () => {
    it('should apply banked surplus successfully', async () => {
      await bankingService.applySurplus('Test Vessel', 0.3, 2026);

      expect(mockBankingRepo.createEntry).toHaveBeenCalledWith({
        vesselName: 'Test Vessel',
        year: 2026,
        amount: -0.3,
        operationType: 'APPLY',
      });

      expect(mockComplianceRepo.update).toHaveBeenCalledWith('Test Vessel', {
        bankedSurplus: 0.2, // 0.5 - 0.3
        adjustedCb: 1.8, // 1.5 + 0.3
      });
    });

    it('should throw error when insufficient banked surplus', async () => {
      try {
        await bankingService.applySurplus('Test Vessel', 1.0, 2026); // Only 0.5 available
        expect(true).toBe(false);
      } catch (error) {
        expect((error as Error).message).toContain('Insufficient banked surplus');
      }
    });

    it('should throw error when amount is not positive', async () => {
      try {
        await bankingService.applySurplus('Test Vessel', 0, 2026);
        expect(true).toBe(false);
      } catch (error) {
        expect((error as Error).message).toBe('Amount must be positive');
      }
    });
  });
});
