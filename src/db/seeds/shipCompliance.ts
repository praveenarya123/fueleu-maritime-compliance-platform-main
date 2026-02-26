import { db } from '@/db';
import { shipCompliance } from '@/db/schema';

async function main() {
    const sampleShipCompliance = [
        {
            vesselName: 'Nordic Star',
            year: 2026,
            complianceBalance: -0.7,
            bankedSurplus: 0,
            adjustedCb: -0.7,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            vesselName: 'Baltic Carrier',
            year: 2026,
            complianceBalance: 1.8,
            bankedSurplus: 0,
            adjustedCb: 1.8,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            vesselName: 'Pacific Tanker',
            year: 2026,
            complianceBalance: -2.3,
            bankedSurplus: 0,
            adjustedCb: -2.3,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        }
    ];

    await db.insert(shipCompliance).values(sampleShipCompliance);
    
    console.log('✅ Ship compliance seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});