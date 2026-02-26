// API Route - Validate pool before creation
import { NextRequest, NextResponse } from 'next/server';
import { PoolingServiceImpl } from '@/application/services/PoolingServiceImpl';
import { PoolRepositoryImpl } from '@/infrastructure/repositories/PoolRepositoryImpl';
import { ComplianceRepositoryImpl } from '@/infrastructure/repositories/ComplianceRepositoryImpl';

const poolRepo = new PoolRepositoryImpl();
const complianceRepo = new ComplianceRepositoryImpl();
const poolingService = new PoolingServiceImpl(poolRepo, complianceRepo);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { vesselNames } = body;

    if (!vesselNames || !Array.isArray(vesselNames)) {
      return NextResponse.json(
        { error: 'vesselNames (array) is required' },
        { status: 400 }
      );
    }

    const validation = await poolingService.validatePool(vesselNames);
    return NextResponse.json(validation);
  } catch (error) {
    console.error('Error validating pool:', error);
    return NextResponse.json(
      { error: 'Failed to validate pool' },
      { status: 500 }
    );
  }
}
