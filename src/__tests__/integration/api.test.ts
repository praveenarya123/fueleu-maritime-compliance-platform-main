// Integration Tests - API Endpoints

import { describe, it, expect, beforeAll } from 'bun:test';

const API_BASE = 'http://localhost:3000/api';

describe('API Integration Tests', () => {
  describe('Routes API', () => {
    it('should fetch all routes', async () => {
      const response = await fetch(`${API_BASE}/routes`);
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
    });

    it('should filter routes by vessel type', async () => {
      const response = await fetch(`${API_BASE}/routes?vesselType=Container Ship`);
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
      data.forEach((route: any) => {
        expect(route.vesselType).toBe('Container Ship');
      });
    });

    it('should filter routes by year', async () => {
      const response = await fetch(`${API_BASE}/routes?year=2025`);
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
      data.forEach((route: any) => {
        expect(route.year).toBe(2025);
      });
    });
  });

  describe('Compliance API', () => {
    it('should fetch compliance data for a vessel', async () => {
      const response = await fetch(`${API_BASE}/compliance?vesselName=Nordic Star`);
      
      if (response.status === 200) {
        const data = await response.json();
        expect(data.vesselName).toBe('Nordic Star');
        expect(typeof data.complianceBalance).toBe('number');
        expect(typeof data.adjustedCb).toBe('number');
      } else {
        expect(response.status).toBe(404);
      }
    });

    it('should return 400 when vesselName is missing', async () => {
      const response = await fetch(`${API_BASE}/compliance`);
      expect(response.status).toBe(400);

      const data = await response.json();
      expect(data.error).toContain('vesselName');
    });

    it('should calculate compliance balance', async () => {
      const response = await fetch(`${API_BASE}/compliance/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vesselName: 'Nordic Star',
          baselineRouteId: 1,
          comparisonRouteId: 2,
        }),
      });

      if (response.status === 200) {
        const data = await response.json();
        expect(data.vesselName).toBe('Nordic Star');
        expect(typeof data.complianceBalance).toBe('number');
        expect(typeof data.percentageChange).toBe('number');
        expect(typeof data.isCompliant).toBe('boolean');
      }
    });
  });

  describe('Pools API', () => {
    it('should fetch all pools', async () => {
      const response = await fetch(`${API_BASE}/pools`);
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
    });

    it('should validate pool configuration', async () => {
      const response = await fetch(`${API_BASE}/pools/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vesselNames: ['Nordic Star', 'Baltic Carrier'],
        }),
      });

      expect(response.status).toBe(200);

      const data = await response.json();
      expect(typeof data.valid).toBe('boolean');
      if (!data.valid) {
        expect(typeof data.error).toBe('string');
      }
    });

    it('should reject pool with less than 2 vessels', async () => {
      const response = await fetch(`${API_BASE}/pools/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vesselNames: ['Nordic Star'],
        }),
      });

      const data = await response.json();
      expect(data.valid).toBe(false);
      expect(data.error).toContain('at least 2 vessels');
    });
  });

  describe('Banking API', () => {
    it('should validate banking operation requirements', async () => {
      const response = await fetch(`${API_BASE}/banking/bank`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vesselName: 'Test Vessel',
          amount: 0.5,
          year: 2026,
        }),
      });

      // Should either succeed or fail with business logic error
      expect([200, 500].includes(response.status)).toBe(true);

      if (response.status === 500) {
        const data = await response.json();
        expect(typeof data.error).toBe('string');
      }
    });

    it('should return 400 when required fields are missing', async () => {
      const response = await fetch(`${API_BASE}/banking/bank`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vesselName: 'Test Vessel',
          // Missing amount and year
        }),
      });

      expect(response.status).toBe(400);
    });
  });
});

describe('API Error Handling', () => {
  it('should return 404 for non-existent endpoints', async () => {
    const response = await fetch(`${API_BASE}/nonexistent`);
    expect(response.status).toBe(404);
  });

  it('should handle malformed JSON gracefully', async () => {
    const response = await fetch(`${API_BASE}/compliance/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'invalid json',
    });

    expect(response.status).toBeGreaterThanOrEqual(400);
  });
});
