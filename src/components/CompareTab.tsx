"use client"

import { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, TrendingDown, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

interface Route {
  id: number;
  vesselName: string;
  routeName: string;
  ghgIntensity: number;
  isBaseline: boolean;
}

interface ComparisonResult {
  vesselName: string;
  baselineGhg: number;
  comparisonGhg: number;
  complianceBalance: number;
  percentageChange: number;
  isCompliant: boolean;
}

export function CompareTab() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [vessels, setVessels] = useState<string[]>([]);
  const [selectedVessel, setSelectedVessel] = useState<string>('');
  const [baselineRoute, setBaselineRoute] = useState<Route | null>(null);
  const [comparisonRoutes, setComparisonRoutes] = useState<Route[]>([]);
  const [selectedComparison, setSelectedComparison] = useState<string>('');
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    try {
      const response = await fetch('/api/routes');
      if (!response.ok) throw new Error('Failed to fetch routes');
      const data: Route[] = await response.json();
      setRoutes(data);

      // Extract unique vessels
      const uniqueVessels = Array.from(new Set(data.map(r => r.vesselName)));
      setVessels(uniqueVessels);
    } catch (error) {
      console.error('Error fetching routes:', error);
      toast.error('Failed to fetch routes');
    }
  };

  useEffect(() => {
    if (selectedVessel) {
      const baseline = routes.find(r => r.vesselName === selectedVessel && r.isBaseline);
      const comparisons = routes.filter(r => r.vesselName === selectedVessel && !r.isBaseline);
      setBaselineRoute(baseline || null);
      setComparisonRoutes(comparisons);
      setSelectedComparison('');
      setResult(null);
    }
  }, [selectedVessel, routes]);

  const handleCompare = async () => {
    if (!baselineRoute || !selectedComparison) {
      toast.error('Please select both baseline and comparison routes');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/compliance/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vesselName: selectedVessel,
          baselineRouteId: baselineRoute.id,
          comparisonRouteId: parseInt(selectedComparison),
        }),
      });

      if (!response.ok) throw new Error('Failed to calculate compliance');
      const data = await response.json();
      setResult(data);
      toast.success('Compliance calculated successfully');
    } catch (error) {
      console.error('Error calculating compliance:', error);
      toast.error('Failed to calculate compliance');
    } finally {
      setLoading(false);
    }
  };

  const chartData = result ? [
    {
      name: 'Baseline',
      value: result.baselineGhg,
      fill: 'var(--color-chart-1)',
    },
    {
      name: 'Comparison',
      value: result.comparisonGhg,
      fill: 'var(--color-chart-2)',
    },
  ] : [];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <label className="text-sm font-medium">Select Vessel</label>
          <Select value={selectedVessel} onValueChange={setSelectedVessel}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a vessel" />
            </SelectTrigger>
            <SelectContent>
              {vessels.map((vessel) => (
                <SelectItem key={vessel} value={vessel}>
                  {vessel}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Baseline Route</label>
          <div className="h-10 px-3 py-2 border rounded-md bg-muted text-sm">
            {baselineRoute ? baselineRoute.routeName : 'No baseline set'}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Comparison Route</label>
          <Select value={selectedComparison} onValueChange={setSelectedComparison}>
            <SelectTrigger>
              <SelectValue placeholder="Choose comparison" />
            </SelectTrigger>
            <SelectContent>
              {comparisonRoutes.map((route) => (
                <SelectItem key={route.id} value={route.id.toString()}>
                  {route.routeName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button 
        onClick={handleCompare} 
        disabled={loading || !baselineRoute || !selectedComparison}
        className="w-full md:w-auto"
      >
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Calculate Compliance
      </Button>

      {result && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Baseline GHG</CardDescription>
                <CardTitle className="text-2xl">{result.baselineGhg.toFixed(2)}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">gCO₂eq/MJ</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Comparison GHG</CardDescription>
                <CardTitle className="text-2xl">{result.comparisonGhg.toFixed(2)}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">gCO₂eq/MJ</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Compliance Balance</CardDescription>
                <CardTitle className="text-2xl flex items-center gap-2">
                  {result.complianceBalance.toFixed(2)}
                  {result.complianceBalance > 0 ? (
                    <TrendingDown className="w-5 h-5 text-green-500" />
                  ) : (
                    <TrendingUp className="w-5 h-5 text-red-500" />
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Badge variant={result.isCompliant ? "default" : "destructive"}>
                  {result.isCompliant ? "Compliant" : "Non-Compliant"}
                </Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Change</CardDescription>
                <CardTitle className="text-2xl">
                  {result.percentageChange > 0 ? '+' : ''}
                  {result.percentageChange.toFixed(2)}%
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">vs Baseline</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>GHG Intensity Comparison</CardTitle>
              <CardDescription>Baseline vs Comparison Route</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  value: {
                    label: "GHG Intensity (gCO₂eq/MJ)",
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
