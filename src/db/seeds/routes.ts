import { db } from '@/db';
import { routes } from '@/db/schema';

async function main() {
    const sampleRoutes = [
        {
            vesselName: 'Nordic Star',
            vesselType: 'Container Ship',
            routeName: 'Rotterdam-Singapore',
            fuelType: 'VLSFO',
            distanceNm: 8500,
            fuelConsumptionMt: 450,
            year: 2025,
            ghgIntensity: 92.5,
            isBaseline: true,
            createdAt: new Date().toISOString(),
        },
        {
            vesselName: 'Nordic Star',
            vesselType: 'Container Ship',
            routeName: 'Singapore-Los Angeles',
            fuelType: 'VLSFO',
            distanceNm: 7200,
            fuelConsumptionMt: 380,
            year: 2026,
            ghgIntensity: 91.8,
            isBaseline: false,
            createdAt: new Date().toISOString(),
        },
        {
            vesselName: 'Baltic Carrier',
            vesselType: 'Bulk Carrier',
            routeName: 'Shanghai-Hamburg',
            fuelType: 'LNG',
            distanceNm: 9800,
            fuelConsumptionMt: 520,
            year: 2025,
            ghgIntensity: 78.2,
            isBaseline: true,
            createdAt: new Date().toISOString(),
        },
        {
            vesselName: 'Baltic Carrier',
            vesselType: 'Bulk Carrier',
            routeName: 'Hamburg-New York',
            fuelType: 'LNG',
            distanceNm: 3500,
            fuelConsumptionMt: 180,
            year: 2026,
            ghgIntensity: 76.5,
            isBaseline: false,
            createdAt: new Date().toISOString(),
        },
        {
            vesselName: 'Pacific Tanker',
            vesselType: 'Tanker',
            routeName: 'Dubai-Tokyo',
            fuelType: 'MGO',
            distanceNm: 6200,
            fuelConsumptionMt: 340,
            year: 2025,
            ghgIntensity: 88.9,
            isBaseline: false,
            createdAt: new Date().toISOString(),
        },
    ];

    await db.insert(routes).values(sampleRoutes);

    console.log('✅ Routes seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});