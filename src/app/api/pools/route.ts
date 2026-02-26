// API Route - Pool operations
import { NextRequest, NextResponse } from 'next/server';
import { PoolingServiceImpl } from '@/application/services/PoolingServiceImpl';
import { PoolRepositoryImpl } from '@/infrastructure/repositories/PoolRepositoryImpl';
import { ComplianceRepositoryImpl } from '@/infrastructure/repositories/ComplianceRepositoryImpl';

const poolRepo = new PoolRepositoryImpl();
const complianceRepo = new ComplianceRepositoryImpl();
const poolingService = new PoolingServiceImpl(poolRepo, complianceRepo);

export async function GET() {
  try {
    const pools = await poolRepo.findAll();
    return NextResponse.json(pools);
  } catch (error) {
    console.error('Error fetching pools:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pools' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { poolName, year, vesselNames } = body;

    if (!poolName || !year || !vesselNames || !Array.isArray(vesselNames)) {
      return NextResponse.json(
        { error: 'poolName, year, and vesselNames (array) are required' },
        { status: 400 }
      );
    }

    const poolId = await poolingService.createPool(poolName, year, vesselNames);
    return NextResponse.json({ poolId, success: true }, { status: 201 });
  } catch (error) {
    console.error('Error creating pool:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create pool' },
      { status: 500 }
    );
  }
}
