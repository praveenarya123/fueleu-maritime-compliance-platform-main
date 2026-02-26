// Infrastructure - Compliance Repository Implementation

import { db } from '@/db';
import { shipCompliance } from '@/db/schema';
import { eq } from 'drizzle-orm';
import type { ComplianceRepository } from '@/domain/ports/repositories';
import type { ShipCompliance } from '@/domain/models';

export class ComplianceRepositoryImpl implements ComplianceRepository {
  async findByVessel(vesselName: string): Promise<ShipCompliance | null> {
    const result = await db.select().from(shipCompliance)
      .where(eq(shipCompliance.vesselName, vesselName))
      .limit(1);
    
    if (result.length === 0) return null;
    return result[0];
  }

  async create(compliance: Omit<ShipCompliance, 'id' | 'createdAt' | 'updatedAt'>): Promise<ShipCompliance> {
    const now = new Date().toISOString();
    const result = await db.insert(shipCompliance).values({
      ...compliance,
      createdAt: now,
      updatedAt: now,
    }).returning();
    
    return result[0];
  }

  async update(vesselName: string, data: Partial<ShipCompliance>): Promise<ShipCompliance> {
    const result = await db.update(shipCompliance)
      .set({
        ...data,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(shipCompliance.vesselName, vesselName))
      .returning();
    
    return result[0];
  }
}
