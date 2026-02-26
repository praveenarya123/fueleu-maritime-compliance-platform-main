// Infrastructure - Banking Repository Implementation

import { db } from '@/db';
import { bankEntries } from '@/db/schema';
import { eq } from 'drizzle-orm';
import type { BankingRepository } from '@/domain/ports/repositories';
import type { BankEntry } from '@/domain/models';

export class BankingRepositoryImpl implements BankingRepository {
  async createEntry(entry: Omit<BankEntry, 'id' | 'createdAt'>): Promise<BankEntry> {
    const result = await db.insert(bankEntries).values({
      ...entry,
      createdAt: new Date().toISOString(),
    }).returning();
    
    return result[0];
  }

  async findByVessel(vesselName: string): Promise<BankEntry[]> {
    const result = await db.select().from(bankEntries)
      .where(eq(bankEntries.vesselName, vesselName));
    
    return result;
  }
}
