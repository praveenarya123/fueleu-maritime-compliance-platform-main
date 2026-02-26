"use client"

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';

interface ShipCompliance {
  vesselName: string;
  year: number;
  complianceBalance: number;
  bankedSurplus: number;
  adjustedCb: number;
}

interface VesselWithCompliance extends ShipCompliance {
  selected: boolean;
}

export function PoolingTab() {
  const [vessels, setVessels] = useState<VesselWithCompliance[]>([]);
  const [loading, setLoading] = useState(true);
  const [poolName, setPoolName] = useState('');
  const [year, setYear] = useState<number>(2026);
  const [processing, setProcessing] = useState(false);
  const [validation, setValidation] = useState<{ valid: boolean; error?: string } | null>(null);

  useEffect(() => {
    fetchVesselsWithCompliance();
  }, []);

  const fetchVesselsWithCompliance = async () => {
    setLoading(true);
    try {
      const routesResponse = await fetch('/api/routes');
      if (!routesResponse.ok) throw new Error('Failed to fetch routes');
      const routes = await routesResponse.json();
      const uniqueVessels = Array.from(new Set(routes.map((r: any) => r.vesselName))) as string[];

      const vesselsWithCompliance = await Promise.all(
        uniqueVessels.map(async (vesselName) => {
          try {
            const complianceResponse = await fetch(`/api/compliance?vesselName=${vesselName}`);
            if (complianceResponse.ok) {
              const compliance = await complianceResponse.json();
              return { ...compliance, selected: false };
            }
          } catch (error) {
            console.error(`Error fetching compliance for ${vesselName}:`, error);
          }
          return null;
        })
      );

      setVessels(vesselsWithCompliance.filter(Boolean) as VesselWithCompliance[]);
    } catch (error) {
      console.error('Error fetching vessels:', error);
      toast.error('Failed to fetch vessel data');
    } finally {
      setLoading(false);
    }
  };

  const toggleVesselSelection = (vesselName: string) => {
    setVessels(vessels.map(v => 
      v.vesselName === vesselName ? { ...v, selected: !v.selected } : v
    ));
    setValidation(null);
  };

  const selectedVessels = vessels.filter(v => v.selected);
  const totalAdjustedCb = selectedVessels.reduce((sum, v) => sum + v.adjustedCb, 0);

  const handleValidate = async () => {
    const vesselNames = selectedVessels.map(v => v.vesselName);
    
    if (vesselNames.length === 0) {
      toast.error('Please select at least 2 vessels');
      return;
    }

    try {
      const response = await fetch('/api/pools/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vesselNames }),
      });

      if (!response.ok) throw new Error('Failed to validate pool');
      const result = await response.json();
      setValidation(result);

      if (result.valid) {
        toast.success('Pool configuration is valid');
      } else {
        toast.error(result.error || 'Pool validation failed');
      }
    } catch (error) {
      console.error('Error validating pool:', error);
      toast.error('Failed to validate pool');
    }
  };

  const handleCreatePool = async () => {
    if (!poolName.trim()) {
      toast.error('Please enter a pool name');
      return;
    }

    if (!validation || !validation.valid) {
      toast.error('Please validate the pool configuration first');
      return;
    }

    setProcessing(true);
    try {
      const vesselNames = selectedVessels.map(v => v.vesselName);
      const response = await fetch('/api/pools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ poolName, year, vesselNames }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create pool');
      }

      toast.success('Pool created successfully');
      setPoolName('');
      setValidation(null);
      setVessels(vessels.map(v => ({ ...v, selected: false })));
    } catch (error) {
      console.error('Error creating pool:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create pool');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create Pool</CardTitle>
          <CardDescription>
            Combine vessels into a pool to share compliance balance. Pool must have at least one vessel with surplus and one with deficit, and total adjusted CB ≥ 0.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="pool-name">Pool Name</Label>
              <Input
                id="pool-name"
                placeholder="e.g., North Atlantic Pool"
                value={poolName}
                onChange={(e) => setPoolName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Year</Label>
              <Input
                id="year"
                type="number"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Select Vessels</CardTitle>
          <CardDescription>Choose vessels to include in the pool</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {vessels.map((vessel) => (
              <div
                key={vessel.vesselName}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={vessel.selected}
                    onCheckedChange={() => toggleVesselSelection(vessel.vesselName)}
                  />
                  <div>
                    <p className="font-medium">{vessel.vesselName}</p>
                    <p className="text-sm text-muted-foreground">Year: {vessel.year}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-medium">Adjusted CB</p>
                    <p className={`text-lg font-bold ${vessel.adjustedCb >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {vessel.adjustedCb.toFixed(2)}
                    </p>
                  </div>
                  <Badge variant={vessel.adjustedCb >= 0 ? "default" : "destructive"}>
                    {vessel.adjustedCb >= 0 ? "Surplus" : "Deficit"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {selectedVessels.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Pool Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">Vessels Selected</p>
                <p className="text-2xl font-bold">{selectedVessels.length}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Adjusted CB</p>
                <p className={`text-2xl font-bold ${totalAdjustedCb >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {totalAdjustedCb.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                {validation ? (
                  <Badge variant={validation.valid ? "default" : "destructive"} className="text-sm">
                    {validation.valid ? "Valid" : "Invalid"}
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-sm">Not Validated</Badge>
                )}
              </div>
            </div>

            {validation && !validation.valid && (
              <div className="p-3 border border-destructive/50 bg-destructive/10 rounded-lg">
                <p className="text-sm text-destructive font-medium">{validation.error}</p>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                onClick={handleValidate}
                variant="outline"
                disabled={selectedVessels.length < 2}
              >
                Validate Pool
              </Button>
              <Button
                onClick={handleCreatePool}
                disabled={processing || !validation || !validation.valid || !poolName.trim()}
              >
                {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Pool
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
