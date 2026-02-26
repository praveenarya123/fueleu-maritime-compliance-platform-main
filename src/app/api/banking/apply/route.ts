// API Route - Apply banked surplus
import { NextRequest, NextResponse } from 'next/server';
import { BankingServiceImpl } from '@/application/services/BankingServiceImpl';
import { BankingRepositoryImpl } from '@/infrastructure/repositories/BankingRepositoryImpl';
import { ComplianceRepositoryImpl } from '@/infrastructure/repositories/ComplianceRepositoryImpl';

const bankingRepo = new BankingRepositoryImpl();
const complianceRepo = new ComplianceRepositoryImpl();
const bankingService = new BankingServiceImpl(bankingRepo, complianceRepo);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { vesselName, amount, year } = body;

    if (!vesselName || amount === undefined || !year) {
      return NextResponse.json(
        { error: 'vesselName, amount, and year are required' },
        { status: 400 }
      );
    }

    await bankingService.applySurplus(vesselName, amount, year);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error applying surplus:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to apply surplus' },
      { status: 500 }
    );
  }
}
