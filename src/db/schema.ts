import { sqliteTable, integer, text, real } from 'drizzle-orm/sqlite-core';

// Routes table
export const routes = sqliteTable('routes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  vesselName: text('vessel_name').notNull(),
  vesselType: text('vessel_type').notNull(),
  routeName: text('route_name').notNull(),
  fuelType: text('fuel_type').notNull(),
  distanceNm: real('distance_nm').notNull(),
  fuelConsumptionMt: real('fuel_consumption_mt').notNull(),
  year: integer('year').notNull(),
  ghgIntensity: real('ghg_intensity').notNull(),
  isBaseline: integer('is_baseline', { mode: 'boolean' }).default(false),
  createdAt: text('created_at').notNull(),
});

// Ship compliance table
export const shipCompliance = sqliteTable('ship_compliance', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  vesselName: text('vessel_name').notNull().unique(),
  year: integer('year').notNull(),
  complianceBalance: real('compliance_balance').notNull(),
  bankedSurplus: real('banked_surplus').default(0),
  adjustedCb: real('adjusted_cb').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// Bank entries table
export const bankEntries = sqliteTable('bank_entries', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  vesselName: text('vessel_name').notNull(),
  year: integer('year').notNull(),
  amount: real('amount').notNull(),
  operationType: text('operation_type').notNull(),
  createdAt: text('created_at').notNull(),
});

// Pools table
export const pools = sqliteTable('pools', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  poolName: text('pool_name').notNull(),
  year: integer('year').notNull(),
  createdAt: text('created_at').notNull(),
});

// Pool members table
export const poolMembers = sqliteTable('pool_members', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  poolId: integer('pool_id').notNull().references(() => pools.id),
  vesselName: text('vessel_name').notNull(),
  adjustedCb: real('adjusted_cb').notNull(),
  createdAt: text('created_at').notNull(),
});