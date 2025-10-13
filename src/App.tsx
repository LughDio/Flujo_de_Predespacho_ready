import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { DashboardView } from './components/DashboardView';
import { PlanillaManager } from './components/PlanillaManager';
import { ScanningStation } from './components/ScanningStation';
import { PalletControl } from './components/PalletControl';
import { TrazabilidadPanel } from './components/TrazabilidadPanel';
import { Package, ClipboardList, Scan, Box, Route } from 'lucide-react';
import { Toaster } from './components/ui/sonner';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Package className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-blue-900">Sistema de Predespacho</h1>
              <p className="text-sm text-gray-600">Gestión Integral de Planillas y Trazabilidad</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="planillas" className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4" />
              <span className="hidden sm:inline">Planillas</span>
            </TabsTrigger>
            <TabsTrigger value="scanning" className="flex items-center gap-2">
              <Scan className="w-4 h-4" />
              <span className="hidden sm:inline">Escaneo</span>
            </TabsTrigger>
            <TabsTrigger value="pallets" className="flex items-center gap-2">
              <Box className="w-4 h-4" />
              <span className="hidden sm:inline">Pallets</span>
            </TabsTrigger>
            <TabsTrigger value="trazabilidad" className="flex items-center gap-2">
              <Route className="w-4 h-4" />
              <span className="hidden sm:inline">Trazabilidad</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <DashboardView />
          </TabsContent>

          <TabsContent value="planillas">
            <PlanillaManager />
          </TabsContent>

          <TabsContent value="scanning">
            <ScanningStation />
          </TabsContent>

          <TabsContent value="pallets">
            <PalletControl />
          </TabsContent>

          <TabsContent value="trazabilidad">
            <TrazabilidadPanel />
          </TabsContent>
        </Tabs>
      </main>

      <Toaster />
    </div>
  );
}
