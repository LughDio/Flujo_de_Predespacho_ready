import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { useAppStore } from '../store/useAppStore';
import { Scan, AlertCircle, CheckCircle2, XCircle, Loader2, Lock, Box } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function ScanningStation() {
  const { planillas, paquetes, pallets, addPaquete, scanPaquete, addPallet, closePallet } = useAppStore();
  const [planillaActiva, setPlanillaActiva] = useState('');
  const [codigoBarras, setCodigoBarras] = useState('');
  const [scanning, setScanning] = useState(false);
  const [lastScanResult, setLastScanResult] = useState<{
    success: boolean;
    message: string;
    paquete?: any;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const planillasHijas = planillas.filter(p => p.tipo === 'hija' && p.estado === 'activa');
  const planillaActual = planillas.find(p => p.id === planillaActiva);
  const paquetesPlanilla = paquetes.filter(p => p.planillaId === planillaActiva);
  const paquetesEscaneados = paquetesPlanilla.filter(p => p.escaneado);
  
  // Get current active pallet for this planilla
  const palletsPlanilla = pallets.filter(p => p.planillaId === planillaActiva);
  const palletActivo = palletsPlanilla.find(p => !p.cerrado);

  const handleScanPlanilla = (planillaId: string) => {
    setPlanillaActiva(planillaId);
    const planilla = planillas.find(p => p.id === planillaId);
    toast.success(`Planilla abierta: ${planilla?.nombre}`, {
      description: 'Listo para escanear paquetes'
    });
    setLastScanResult(null);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleScanPaquete = () => {
    if (!planillaActiva) {
      toast.error('Primero escanee una planilla');
      return;
    }

    if (!codigoBarras.trim()) {
      toast.error('Ingrese un código de barras');
      return;
    }

    setScanning(true);

    // Simulate scanning delay
    setTimeout(() => {
      // Check if there's an active pallet, if not create one
      let currentPallet = pallets.find(p => p.planillaId === planillaActiva && !p.cerrado);
      
      if (!currentPallet) {
        // Auto-create a new pallet
        currentPallet = addPallet(planillaActiva);
        toast.info(`Pallet ${currentPallet.subGuia} creado automáticamente`);
      }

      // Check if package exists
      let paquete = paquetes.find(p => p.codigo === codigoBarras);
      
      if (!paquete) {
        // Create new package if doesn't exist
        const planillaActual = planillas.find(p => p.id === planillaActiva);
        paquete = {
          codigo: codigoBarras,
          cp: planillaActual?.distribuidor || '',
          planillaId: planillaActiva,
          escaneado: true,
          fechaEscaneo: new Date().toLocaleString('es-AR'),
          palletId: currentPallet.id,
        };
        addPaquete(paquete);
        
        // Add package to pallet
        currentPallet.paquetesIds.push(codigoBarras);
      } else {
        // Validate if package belongs to this planilla
        const planillaCorrecta = planillas.find(p => p.id === paquete!.planillaId);
        
        if (paquete.planillaId !== planillaActiva) {
          // Package belongs to different planilla
          setLastScanResult({
            success: false,
            message: `El envío pertenece a otra planilla. Destino: ${planillaCorrecta?.nombre}`,
            paquete
          });
          toast.error('Código postal no coincide', {
            description: `Destino correcto: ${planillaCorrecta?.nombre}`
          });
          setScanning(false);
          setCodigoBarras('');
          setTimeout(() => inputRef.current?.focus(), 100);
          return;
        }
        
        // Scan the package and add to current pallet
        scanPaquete(paquete.codigo, planillaActiva);
        paquete.palletId = currentPallet.id;
        if (!currentPallet.paquetesIds.includes(paquete.codigo)) {
          currentPallet.paquetesIds.push(paquete.codigo);
        }
      }

      setLastScanResult({
        success: true,
        message: 'Paquete escaneado correctamente',
        paquete
      });

      toast.success('Paquete agregado', {
        description: `Código: ${codigoBarras} → ${currentPallet.subGuia}`
      });

      setScanning(false);
      setCodigoBarras('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }, 500);
  };

  const handleCerrarPallet = () => {
    if (!palletActivo) {
      toast.error('No hay un pallet activo para cerrar');
      return;
    }

    if (palletActivo.paquetesIds.length === 0) {
      toast.error('El pallet debe tener al menos un paquete');
      return;
    }

    closePallet(palletActivo.id);
    toast.success(`Pallet ${palletActivo.subGuia} cerrado exitosamente`, {
      description: `${palletActivo.paquetesIds.length} bultos consolidados`
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleScanPaquete();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900 mb-2">Estación de Escaneo</h2>
        <p className="text-gray-600">Escanee planillas y paquetes para clasificación</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Seleccionar Planilla</CardTitle>
            <CardDescription>Escanee el código de barras de la planilla</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="planilla-select">Planilla Activa</Label>
              <Select value={planillaActiva} onValueChange={handleScanPlanilla}>
                <SelectTrigger id="planilla-select">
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
            </div>

            {planillaActual && (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  <div className="text-gray-900">Planilla activa: {planillaActual.nombre}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    Código: {planillaActual.codigo}
                  </div>
                </AlertDescription>
              </Alert>
            )}

            {planillasHijas.length === 0 && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  No hay planillas hijas activas. Cree planillas en la pestaña "Planillas".
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Escanear Paquetes</CardTitle>
            <CardDescription>Utilice el Hand Held para escanear cada paquete</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="codigo-barras">Código de Barras</Label>
              <div className="flex gap-2">
                <Input
                  id="codigo-barras"
                  ref={inputRef}
                  placeholder="Escanee o ingrese código"
                  value={codigoBarras}
                  onChange={(e) => setCodigoBarras(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={!planillaActiva || scanning}
                />
                <Button
                  onClick={handleScanPaquete}
                  disabled={!planillaActiva || !codigoBarras.trim() || scanning}
                >
                  {scanning ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Scan className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>

            {lastScanResult && (
              <Alert variant={lastScanResult.success ? 'default' : 'destructive'}>
                {lastScanResult.success ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                <AlertDescription>
                  <div className={lastScanResult.success ? 'text-gray-900' : ''}>
                    {lastScanResult.message}
                  </div>
                  {lastScanResult.paquete && (
                    <div className="text-sm mt-1 opacity-90">
                      Código: {lastScanResult.paquete.codigo}
                    </div>
                  )}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>

      {planillaActual && (
        <>
          {palletActivo && (
            <Card className="border-2 border-purple-500">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Box className="w-5 h-5 text-purple-600" />
                    <div>
                      <CardTitle>Pallet Activo</CardTitle>
                      <CardDescription>{palletActivo.subGuia}</CardDescription>
                    </div>
                  </div>
                  <Badge variant="default" className="text-lg px-4 py-2">
                    {palletActivo.paquetesIds.length} bultos
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={handleCerrarPallet}
                  variant="secondary"
                  className="w-full"
                  disabled={palletActivo.paquetesIds.length === 0}
                >
                  <Lock className="w-4 h-4 mr-2" />
                  Cerrar Pallet con Film Stretch
                </Button>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Paquetes Escaneados</CardTitle>
                  <CardDescription>
                    {paquetesEscaneados.length} bultos en {palletsPlanilla.length} pallet{palletsPlanilla.length !== 1 ? 's' : ''}
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="text-lg px-4 py-2">
                  {paquetesEscaneados.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {paquetesEscaneados.length > 0 ? (
                  paquetesEscaneados.map((paquete, index) => {
                    const pallet = pallets.find(p => p.id === paquete.palletId);
                    return (
                      <div
                        key={paquete.codigo}
                        className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-8 h-8 bg-green-600 text-white rounded-full">
                            {index + 1}
                          </div>
                          <div>
                            <div className="text-gray-900">{paquete.codigo}</div>
                            <div className="text-sm text-gray-600">
                              {pallet?.subGuia} • {paquete.fechaEscaneo}
                            </div>
                          </div>
                        </div>
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Scan className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No hay paquetes escaneados aún</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
