// API Route - Set baseline route
import { NextRequest, NextResponse } from 'next/server';
import { RouteRepositoryImpl } from '@/infrastructure/repositories/RouteRepositoryImpl';

const routeRepo = new RouteRepositoryImpl();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { vesselName, routeId } = body;

    if (!vesselName || !routeId) {
      return NextResponse.json(
        { error: 'vesselName and routeId are required' },
        { status: 400 }
      );
    }

    await routeRepo.setBaseline(vesselName, routeId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error setting baseline:', error);
    return NextResponse.json(
      { error: 'Failed to set baseline' },
      { status: 500 }
    );
  }
}
