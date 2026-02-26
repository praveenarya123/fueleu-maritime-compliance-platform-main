// API Route - Calculate compliance balance
import { NextRequest, NextResponse } from 'next/server';
import { ComplianceServiceImpl } from '@/application/services/ComplianceServiceImpl';
import { RouteRepositoryImpl } from '@/infrastructure/repositories/RouteRepositoryImpl';
import { ComplianceRepositoryImpl } from '@/infrastructure/repositories/ComplianceRepositoryImpl';

const routeRepo = new RouteRepositoryImpl();
const complianceRepo = new ComplianceRepositoryImpl();
const complianceService = new ComplianceServiceImpl(routeRepo, complianceRepo);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { vesselName, baselineRouteId, comparisonRouteId } = body;

    if (!vesselName || !baselineRouteId || !comparisonRouteId) {
      return NextResponse.json(
        { error: 'vesselName, baselineRouteId, and comparisonRouteId are required' },
        { status: 400 }
      );
    }

    const calculation = await complianceService.calculateCompliance(
      vesselName,
      baselineRouteId,
      comparisonRouteId
    );

    return NextResponse.json(calculation);
  } catch (error) {
    console.error('Error calculating compliance:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to calculate compliance' },
      { status: 500 }
    );
  }
}
