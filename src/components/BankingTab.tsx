"use client"

import { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, PiggyBank, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

interface ShipCompliance {
  vesselName: string;
  year: number;
  complianceBalance: number;
  bankedSurplus: number;
  adjustedCb: number;
}

export function BankingTab() {
  const [vessels, setVessels] = useState<string[]>([]);
  const [selectedVessel, setSelectedVessel] = useState<string>('');
  const [compliance, setCompliance] = useState<ShipCompliance | null>(null);
  const [loading, setLoading] = useState(false);
  const [bankAmount, setBankAmount] = useState<string>('');
  const [applyAmount, setApplyAmount] = useState<string>('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchVessels();
  }, []);

  const fetchVessels = async () => {
    try {
      const response = await fetch('/api/routes');
      if (!response.ok) throw new Error('Failed to fetch routes');
      const routes = await response.json();
      const uniqueVessels = Array.from(new Set(routes.map((r: any) => r.vesselName)));
      setVessels(uniqueVessels as string[]);
    } catch (error) {
      console.error('Error fetching vessels:', error);
      toast.error('Failed to fetch vessels');
    }
  };

  useEffect(() => {
    if (selectedVessel) {
      fetchCompliance();
    }
  }, [selectedVessel]);

  const fetchCompliance = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/compliance?vesselName=${selectedVessel}`);
      if (response.status === 404) {
        setCompliance(null);
        toast.error('No compliance record found for this vessel');
        return;
      }
      if (!response.ok) throw new Error('Failed to fetch compliance');
      const data = await response.json();
      setCompliance(data);
    } catch (error) {
      console.error('Error fetching compliance:', error);
      toast.error('Failed to fetch compliance data');
      setCompliance(null);
    } finally {
      setLoading(false);
    }
  };

  const handleBank = async () => {
    if (!compliance || !bankAmount) return;

    const amount = parseFloat(bankAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid positive amount');
      return;
    }

    setProcessing(true);
    try {
      const response = await fetch('/api/banking/bank', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vesselName: selectedVessel,
          amount,
          year: compliance.year,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to bank surplus');
      }

      toast.success('Surplus banked successfully');
      setBankAmount('');
      fetchCompliance();
    } catch (error) {
      console.error('Error banking surplus:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to bank surplus');
    } finally {
      setProcessing(false);
    }
  };

  const handleApply = async () => {
    if (!compliance || !applyAmount) return;

    const amount = parseFloat(applyAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid positive amount');
      return;
    }

    setProcessing(true);
    try {
      const response = await fetch('/api/banking/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vesselName: selectedVessel,
          amount,
          year: compliance.year,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to apply surplus');
      }

      toast.success('Surplus applied successfully');
      setApplyAmount('');
      fetchCompliance();
    } catch (error) {
      console.error('Error applying surplus:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to apply surplus');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="max-w-md">
        <Label>Select Vessel</Label>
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

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : compliance ? (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Current CB</CardDescription>
                <CardTitle className="text-3xl">{compliance.complianceBalance.toFixed(2)}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">Compliance Balance</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Banked Surplus</CardDescription>
                <CardTitle className="text-3xl flex items-center gap-2">
                  <PiggyBank className="w-6 h-6" />
                  {(compliance.bankedSurplus || 0).toFixed(2)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">Available to Apply</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Adjusted CB</CardDescription>
                <CardTitle className="text-3xl">{compliance.adjustedCb.toFixed(2)}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">After Banking</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Bank Positive CB</CardTitle>
                <CardDescription>
                  Store positive compliance balance for future use
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="bank-amount">Amount to Bank</Label>
                  <Input
                    id="bank-amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={bankAmount}
                    onChange={(e) => setBankAmount(e.target.value)}
                    disabled={compliance.complianceBalance <= 0}
                  />
                  {compliance.complianceBalance <= 0 && (
                    <p className="text-xs text-destructive">
                      Cannot bank: Current CB must be positive
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Max: {Math.max(0, compliance.complianceBalance).toFixed(2)}
                  </p>
                </div>
                <Button
                  onClick={handleBank}
                  disabled={processing || !bankAmount || compliance.complianceBalance <= 0}
                  className="w-full"
                >
                  {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Bank Surplus
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Apply Banked Surplus</CardTitle>
                <CardDescription>
                  Use previously banked surplus to improve CB
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="apply-amount">Amount to Apply</Label>
                  <Input
                    id="apply-amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={applyAmount}
                    onChange={(e) => setApplyAmount(e.target.value)}
                    disabled={(compliance.bankedSurplus || 0) <= 0}
                  />
                  {(compliance.bankedSurplus || 0) <= 0 && (
                    <p className="text-xs text-destructive">
                      No banked surplus available
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Available: {(compliance.bankedSurplus || 0).toFixed(2)}
                  </p>
                </div>
                <Button
                  onClick={handleApply}
                  disabled={processing || !applyAmount || (compliance.bankedSurplus || 0) <= 0}
                  className="w-full"
                  variant="secondary"
                >
                  {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Apply Surplus
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : selectedVessel ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              No compliance record found for this vessel. Please calculate compliance first.
            </p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
