import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { useAppStore } from '../store/useAppStore';
import { Box, Package, CheckCircle2, AlertCircle, Lock, FileText } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function PalletControl() {
  const { planillas, paquetes, pallets, addPallet, closePallet } = useAppStore();
  const [planillaSeleccionada, setPlanillaSeleccionada] = useState('');
  const [palletActivo, setPalletActivo] = useState<string | null>(null);

  const planillasHijas = planillas.filter(p => p.tipo === 'hija');
  const planillaActual = planillas.find(p => p.id === planillaSeleccionada);
  const paquetesPlanilla = paquetes.filter(
    p => p.planillaId === planillaSeleccionada && p.escaneado && !p.palletId
  );
  const palletsPlanilla = pallets.filter(p => p.planillaId === planillaSeleccionada);
  const palletActivoData = pallets.find(p => p.id === palletActivo);

  const handleCrearPallet = () => {
    if (!planillaSeleccionada) {
      toast.error('Seleccione una planilla primero');
      return;
    }

    if (paquetesPlanilla.length === 0) {
      toast.error('No hay paquetes disponibles para agregar al pallet');
      return;
    }

    const nuevoPallet = addPallet(planillaSeleccionada);
    setPalletActivo(nuevoPallet.id);
    toast.success(`Pallet ${nuevoPallet.subGuia} creado`, {
      description: 'Comience a agregar paquetes al pallet'
    });
  };

  const handleAgregarPaquete = (paqueteId: string) => {
    if (!palletActivo) {
      toast.error('No hay un pallet activo');
      return;
    }

    const pallet = pallets.find(p => p.id === palletActivo);
    if (!pallet) return;

    if (pallet.cerrado) {
      toast.error('El pallet ya está cerrado');
      return;
    }

    const paquete = paquetes.find(p => p.codigo === paqueteId);
    if (!paquete) return;

    paquete.palletId = palletActivo;
    pallet.paquetesIds.push(paqueteId);

    toast.success('Paquete agregado al pallet', {
      description: `Total: ${pallet.paquetesIds.length} paquetes`
    });
  };

  const handleCerrarPallet = () => {
    if (!palletActivo) {
      toast.error('No hay un pallet activo');
      return;
    }

    const pallet = pallets.find(p => p.id === palletActivo);
    if (!pallet) return;

    if (pallet.paquetesIds.length === 0) {
      toast.error('El pallet debe tener al menos un paquete');
      return;
    }

    closePallet(palletActivo);
    toast.success(`Pallet ${pallet.subGuia} cerrado exitosamente`, {
      description: `${pallet.paquetesIds.length} paquetes consolidados`
    });
    setPalletActivo(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900 mb-2">Control de Pallets</h2>
        <p className="text-gray-600">Cree y gestione pallets con sus sub-guías internas</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Seleccionar Planilla</CardTitle>
            <CardDescription>Elija la planilla para crear pallets</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select value={planillaSeleccionada} onValueChange={setPlanillaSeleccionada}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccione una planilla" />
              </SelectTrigger>
              <SelectContent>
                {planillasHijas.map(planilla => {
                  const troncal = planillas.find(p => p.id === planilla.troncalId);
                  return (
                    <SelectItem key={planilla.id} value={planilla.id}>
                      {planilla.nombre} ({troncal?.nombre})
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>

            {planillaActual && (
              <Alert>
                <FileText className="h-4 w-4" />
                <AlertDescription>
                  <div className="text-gray-900">Planilla: {planillaActual.nombre}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    {paquetesPlanilla.length} paquetes disponibles • {palletsPlanilla.length} pallets creados
                  </div>
                </AlertDescription>
              </Alert>
            )}

            <Button
              onClick={handleCrearPallet}
              disabled={!planillaSeleccionada || paquetesPlanilla.length === 0}
              className="w-full"
            >
              <Box className="w-4 h-4 mr-2" />
              Crear Nuevo Pallet
            </Button>
          </CardContent>
        </Card>

        {palletActivoData && (
          <Card className="border-2 border-blue-500">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Pallet Activo</CardTitle>
                  <CardDescription>{palletActivoData.subGuia}</CardDescription>
                </div>
                <Badge variant={palletActivoData.cerrado ? 'secondary' : 'default'}>
                  {palletActivoData.cerrado ? 'Cerrado' : 'Abierto'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <div className="text-sm text-gray-600">Paquetes</div>
                  <div className="text-gray-900">{palletActivoData.paquetesIds.length}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Estado</div>
                  <div className="text-gray-900">
                    {palletActivoData.cerrado ? 'Cerrado' : 'En proceso'}
                  </div>
                </div>
              </div>

              {!palletActivoData.cerrado && (
                <Button
                  onClick={handleCerrarPallet}
                  variant="secondary"
                  className="w-full"
                  disabled={palletActivoData.paquetesIds.length === 0}
                >
                  <Lock className="w-4 h-4 mr-2" />
                  Cerrar Pallet con Film Stretch
                </Button>
              )}

              {palletActivoData.cerrado && (
                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>
                    Pallet cerrado y listo para despacho
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {planillaSeleccionada && (
        <>
          {paquetesPlanilla.length > 0 && palletActivo && !palletActivoData?.cerrado && (
            <Card>
              <CardHeader>
                <CardTitle>Paquetes Disponibles</CardTitle>
                <CardDescription>
                  Click para agregar al pallet activo ({palletActivoData?.subGuia})
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2 max-h-96 overflow-y-auto">
                  {paquetesPlanilla.map(paquete => (
                    <button
                      key={paquete.codigo}
                      onClick={() => handleAgregarPaquete(paquete.codigo)}
                      className="flex items-center justify-between p-3 bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 rounded-lg transition-colors text-left"
                    >
                      <div className="flex items-center gap-3">
                        <Package className="w-4 h-4 text-gray-600" />
                        <div>
                          <div className="text-gray-900">{paquete.codigo}</div>
                          <div className="text-sm text-gray-600">{paquete.fechaEscaneo}</div>
                        </div>
                      </div>
                      <div className="text-sm text-blue-600">Agregar →</div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {palletsPlanilla.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Pallets de la Planilla</CardTitle>
                <CardDescription>
                  {palletsPlanilla.length} pallet{palletsPlanilla.length !== 1 ? 's' : ''} creado{palletsPlanilla.length !== 1 ? 's' : ''}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {palletsPlanilla.map(pallet => (
                    <div
                      key={pallet.id}
                      className={`p-4 rounded-lg border-2 ${
                        pallet.id === palletActivo
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Box className="w-5 h-5 text-purple-600" />
                          <div>
                            <div className="text-gray-900">{pallet.subGuia}</div>
                            <div className="text-sm text-gray-600">
                              {pallet.paquetesIds.length} paquete{pallet.paquetesIds.length !== 1 ? 's' : ''}
                            </div>
                          </div>
                        </div>
                        <Badge variant={pallet.cerrado ? 'secondary' : 'default'}>
                          {pallet.cerrado ? 'Cerrado' : 'Abierto'}
                        </Badge>
                      </div>

                      <div className="text-xs text-gray-500">
                        Creado: {pallet.fechaCreacion}
                        {pallet.fechaCierre && ` • Cerrado: ${pallet.fechaCierre}`}
                      </div>

                      {pallet.id === palletActivo && !pallet.cerrado && (
                        <Button
                          onClick={handleCerrarPallet}
                          size="sm"
                          variant="secondary"
                          className="mt-3 w-full"
                        >
                          <Lock className="w-3 h-3 mr-2" />
                          Cerrar este Pallet
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {paquetesPlanilla.length === 0 && palletsPlanilla.length === 0 && (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <AlertCircle className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-gray-900 mb-2">No hay paquetes escaneados</h3>
                  <p className="text-gray-600">
                    Escanee paquetes en la pestaña "Escaneo" antes de crear pallets
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
