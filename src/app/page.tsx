"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RoutesTab } from '@/components/RoutesTab';
import { CompareTab } from '@/components/CompareTab';
import { BankingTab } from '@/components/BankingTab';
import { PoolingTab } from '@/components/PoolingTab';
import { Ship, GitCompare, PiggyBank, Users } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">FuelEU Maritime Compliance</h1>
            <p className="text-muted-foreground text-lg">
              Manage vessel routes, compliance balance, banking, and pooling operations
            </p>
          </div>

          <Tabs defaultValue="routes" className="w-full">
            <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
              <TabsTrigger value="routes" className="gap-2">
                <Ship className="w-4 h-4" />
                Routes
              </TabsTrigger>
              <TabsTrigger value="compare" className="gap-2">
                <GitCompare className="w-4 h-4" />
                Compare
              </TabsTrigger>
              <TabsTrigger value="banking" className="gap-2">
                <PiggyBank className="w-4 h-4" />
                Banking
              </TabsTrigger>
              <TabsTrigger value="pooling" className="gap-2">
                <Users className="w-4 h-4" />
                Pooling
              </TabsTrigger>
            </TabsList>

            <TabsContent value="routes" className="mt-6">
              <RoutesTab />
            </TabsContent>

            <TabsContent value="compare" className="mt-6">
              <CompareTab />
            </TabsContent>

            <TabsContent value="banking" className="mt-6">
              <BankingTab />
            </TabsContent>

            <TabsContent value="pooling" className="mt-6">
              <PoolingTab />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}