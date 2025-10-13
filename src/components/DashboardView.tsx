import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { useAppStore } from '../store/useAppStore';
import { TrendingUp, Package, ClipboardList, Box, AlertCircle } from 'lucide-react';

export function DashboardView() {
  const { planillas, paquetes, pallets } = useAppStore();

  const planillasActivas = planillas.filter(p => p.estado === 'activa').length;
  const planillasEnEspera = planillas.filter(p => p.estado === 'en-espera').length;
  const planillasCerradas = planillas.filter(p => p.estado === 'cerrada').length;
  
  const paquetesTotales = paquetes.length;
  const paquetesEscaneados = paquetes.filter(p => p.escaneado).length;
  const progresoEscaneo = paquetesTotales > 0 ? (paquetesEscaneados / paquetesTotales) * 100 : 0;

  const palletsTotales = pallets.length;
  const palletsCerrados = pallets.filter(p => p.cerrado).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900 mb-2">Dashboard de Operaciones</h2>
        <p className="text-gray-600">Vista general del sistema de predespacho</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Planillas Activas</CardTitle>
            <ClipboardList className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">{planillasActivas}</div>
            <p className="text-xs text-gray-600 mt-1">
              En proceso de escaneo
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Paquetes Escaneados</CardTitle>
            <Package className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">{paquetesEscaneados} / {paquetesTotales}</div>
            <Progress value={progresoEscaneo} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Pallets Generados</CardTitle>
            <Box className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">{palletsTotales}</div>
            <p className="text-xs text-gray-600 mt-1">
              {palletsCerrados} cerrados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">En Espera Despacho</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">{planillasEnEspera}</div>
            <p className="text-xs text-gray-600 mt-1">
              {planillasCerradas} despachadas
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Planillas Troncales Activas</CardTitle>
            <CardDescription>Estado de las planillas principales</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {planillas.filter(p => p.tipo === 'troncal').map(planilla => (
                <div key={planilla.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="text-gray-900">{planilla.nombre}</div>
                    <div className="text-sm text-gray-600">
                      {planillas.filter(p => p.troncalId === planilla.id).length} planillas hijas
                    </div>
                  </div>
                  <Badge variant={
                    planilla.estado === 'activa' ? 'default' :
                    planilla.estado === 'en-espera' ? 'secondary' : 'outline'
                  }>
                    {planilla.estado}
                  </Badge>
                </div>
              ))}
              {planillas.filter(p => p.tipo === 'troncal').length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No hay planillas troncales creadas</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Actividad Reciente</CardTitle>
            <CardDescription>Últimas operaciones del sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pallets.slice(-5).reverse().map(pallet => (
                <div key={pallet.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <Box className="w-4 h-4 text-purple-600 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-900">{pallet.subGuia}</div>
                    <div className="text-xs text-gray-600">
                      {pallet.paquetesIds.length} paquetes • {pallet.cerrado ? 'Cerrado' : 'Abierto'}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">{pallet.fechaCreacion}</div>
                  </div>
                  <Badge variant={pallet.cerrado ? 'secondary' : 'default'} className="shrink-0">
                    {pallet.cerrado ? 'Cerrado' : 'Abierto'}
                  </Badge>
                </div>
              ))}
              {pallets.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No hay actividad reciente</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
