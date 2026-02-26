// API Route - Get compliance data
import { NextRequest, NextResponse } from 'next/server';
import { ComplianceRepositoryImpl } from '@/infrastructure/repositories/ComplianceRepositoryImpl';

const complianceRepo = new ComplianceRepositoryImpl();

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const vesselName = searchParams.get('vesselName');

    if (!vesselName) {
      return NextResponse.json(
        { error: 'vesselName is required' },
        { status: 400 }
      );
    }

    const compliance = await complianceRepo.findByVessel(vesselName);
    
    if (!compliance) {
      return NextResponse.json(
        { error: 'Compliance record not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(compliance);
  } catch (error) {
    console.error('Error fetching compliance:', error);
    return NextResponse.json(
      { error: 'Failed to fetch compliance' },
      { status: 500 }
    );
  }
}
