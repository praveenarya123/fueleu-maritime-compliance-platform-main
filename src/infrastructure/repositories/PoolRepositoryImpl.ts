// Infrastructure - Pool Repository Implementation

import { db } from '@/db';
import { pools, poolMembers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import type { PoolRepository } from '@/domain/ports/repositories';
import type { Pool, PoolMember } from '@/domain/models';

export class PoolRepositoryImpl implements PoolRepository {
  async create(
    pool: Omit<Pool, 'id' | 'createdAt'>,
    members: Omit<PoolMember, 'id' | 'poolId' | 'createdAt'>[]
  ): Promise<Pool> {
    const poolResult = await db.insert(pools).values({
      ...pool,
      createdAt: new Date().toISOString(),
    }).returning();
    
    const createdPool = poolResult[0];
    
    // Insert pool members
    if (members.length > 0) {
      await db.insert(poolMembers).values(
        members.map(member => ({
          poolId: createdPool.id,
          vesselName: member.vesselName,
          adjustedCb: member.adjustedCb,
          createdAt: new Date().toISOString(),
        }))
      );
    }
    
    return createdPool;
  }

  async findById(id: number): Promise<Pool | null> {
    const result = await db.select().from(pools).where(eq(pools.id, id)).limit(1);
    if (result.length === 0) return null;
    return result[0];
  }

  async findMembers(poolId: number): Promise<PoolMember[]> {
    const result = await db.select().from(poolMembers).where(eq(poolMembers.poolId, poolId));
    return result;
  }

  async findAll(): Promise<Pool[]> {
    const result = await db.select().from(pools);
    return result;
  }
}
