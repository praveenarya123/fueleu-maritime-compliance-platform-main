"use client"

import { useState, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface Route {
  id: number;
  vesselName: string;
  vesselType: string;
  routeName: string;
  fuelType: string;
  distanceNm: number;
  fuelConsumptionMt: number;
  year: number;
  ghgIntensity: number;
  isBaseline: boolean;
}

export function RoutesTab() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [vesselTypeFilter, setVesselTypeFilter] = useState<string>('all');
  const [fuelTypeFilter, setFuelTypeFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');

  const fetchRoutes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (vesselTypeFilter !== 'all') params.append('vesselType', vesselTypeFilter);
      if (fuelTypeFilter !== 'all') params.append('fuelType', fuelTypeFilter);
      if (yearFilter !== 'all') params.append('year', yearFilter);

      const response = await fetch(`/api/routes?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch routes');
      const data = await response.json();
      setRoutes(data);
    } catch (error) {
      console.error('Error fetching routes:', error);
      toast.error('Failed to fetch routes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, [vesselTypeFilter, fuelTypeFilter, yearFilter]);

  const handleSetBaseline = async (vesselName: string, routeId: number) => {
    try {
      const response = await fetch('/api/routes/set-baseline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vesselName, routeId }),
      });

      if (!response.ok) throw new Error('Failed to set baseline');
      
      toast.success('Baseline set successfully');
      fetchRoutes();
    } catch (error) {
      console.error('Error setting baseline:', error);
      toast.error('Failed to set baseline');
    }
  };

  const vesselTypes = ['all', 'Container Ship', 'Bulk Carrier', 'Tanker'];
  const fuelTypes = ['all', 'VLSFO', 'LNG', 'MGO'];
  const years = ['all', '2025', '2026'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">Vessel Type:</label>
          <Select value={vesselTypeFilter} onValueChange={setVesselTypeFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {vesselTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type === 'all' ? 'All Types' : type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">Fuel Type:</label>
          <Select value={fuelTypeFilter} onValueChange={setFuelTypeFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {fuelTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type === 'all' ? 'All Fuels' : type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">Year:</label>
          <Select value={yearFilter} onValueChange={setYearFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year} value={year}>
                  {year === 'all' ? 'All Years' : year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vessel Name</TableHead>
              <TableHead>Vessel Type</TableHead>
              <TableHead>Route Name</TableHead>
              <TableHead>Fuel Type</TableHead>
              <TableHead>Distance (nm)</TableHead>
              <TableHead>Consumption (mt)</TableHead>
              <TableHead>Year</TableHead>
              <TableHead>GHG Intensity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {routes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center text-muted-foreground">
                  No routes found
                </TableCell>
              </TableRow>
            ) : (
              routes.map((route) => (
                <TableRow key={route.id}>
                  <TableCell className="font-medium">{route.vesselName}</TableCell>
                  <TableCell>{route.vesselType}</TableCell>
                  <TableCell>{route.routeName}</TableCell>
                  <TableCell>{route.fuelType}</TableCell>
                  <TableCell>{route.distanceNm.toLocaleString()}</TableCell>
                  <TableCell>{route.fuelConsumptionMt.toLocaleString()}</TableCell>
                  <TableCell>{route.year}</TableCell>
                  <TableCell>{route.ghgIntensity.toFixed(2)}</TableCell>
                  <TableCell>
                    {route.isBaseline ? (
                      <Badge variant="default">Baseline</Badge>
                    ) : (
                      <Badge variant="secondary">Route</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {!route.isBaseline && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSetBaseline(route.vesselName, route.id)}
                      >
                        Set Baseline
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
