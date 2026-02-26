// Infrastructure - Route Repository Implementation

import { db } from '@/db';
import { routes } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import type { RouteRepository } from '@/domain/ports/repositories';
import type { Route } from '@/domain/models';

export class RouteRepositoryImpl implements RouteRepository {
  async findAll(filters?: { vesselType?: string; fuelType?: string; year?: number }): Promise<Route[]> {
    let query = db.select().from(routes);
    
    if (filters) {
      const conditions = [];
      if (filters.vesselType) conditions.push(eq(routes.vesselType, filters.vesselType));
      if (filters.fuelType) conditions.push(eq(routes.fuelType, filters.fuelType));
      if (filters.year) conditions.push(eq(routes.year, filters.year));
      
      if (conditions.length > 0) {
        query = query.where(and(...conditions)) as any;
      }
    }
    
    const result = await query;
    return result.map(r => ({
      ...r,
      isBaseline: Boolean(r.isBaseline)
    }));
  }

  async findById(id: number): Promise<Route | null> {
    const result = await db.select().from(routes).where(eq(routes.id, id)).limit(1);
    if (result.length === 0) return null;
    return { ...result[0], isBaseline: Boolean(result[0].isBaseline) };
  }

  async create(route: Omit<Route, 'id' | 'createdAt'>): Promise<Route> {
    const result = await db.insert(routes).values({
      ...route,
      createdAt: new Date().toISOString(),
    }).returning();
    return { ...result[0], isBaseline: Boolean(result[0].isBaseline) };
  }

  async update(id: number, route: Partial<Route>): Promise<Route> {
    const result = await db.update(routes).set(route).where(eq(routes.id, id)).returning();
    return { ...result[0], isBaseline: Boolean(result[0].isBaseline) };
  }

  async delete(id: number): Promise<void> {
    await db.delete(routes).where(eq(routes.id, id));
  }

  async setBaseline(vesselName: string, routeId: number): Promise<void> {
    // First, unset all baselines for this vessel
    await db.update(routes).set({ isBaseline: false }).where(eq(routes.vesselName, vesselName));
    
    // Then set the new baseline
    await db.update(routes).set({ isBaseline: true }).where(eq(routes.id, routeId));
  }

  async findBaseline(vesselName: string): Promise<Route | null> {
    const result = await db.select().from(routes)
      .where(and(eq(routes.vesselName, vesselName), eq(routes.isBaseline, true)))
      .limit(1);
    
    if (result.length === 0) return null;
    return { ...result[0], isBaseline: Boolean(result[0].isBaseline) };
  }
}
