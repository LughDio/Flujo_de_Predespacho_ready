import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { useAppStore } from '../store/useAppStore';
import { Plus, Trash2, FileText, ChevronRight } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

// Nombres inventados para la demo
const DISTRIBUIDORES = [
  'EXPRESO PUMA',
  'CÓNDOR CARGAS',
  'VIZCACHA TRANSPORTES',
  'ZORRO GRIS LOGÍSTICA',
  'MULITA FLETES',
  'GUANACO EXPRESS',
  'CHAJÁ DISTRIBUCIÓN'
];

export function PlanillaManager() {
  const { planillas, addPlanilla, deletePlanilla, updatePlanillaEstado } = useAppStore();
  const [openTroncal, setOpenTroncal] = useState(false);
  const [openHija, setOpenHija] = useState(false);
  const [nombreTroncal, setNombreTroncal] = useState('');
  const [selectedTroncal, setSelectedTroncal] = useState('');
  const [selectedDistribuidor, setSelectedDistribuidor] = useState('');

  const planillasTroncales = planillas.filter(p => p.tipo === 'troncal');

  const handleCreateTroncal = () => {
    if (!nombreTroncal.trim()) {
      toast.error('Por favor ingrese un nombre para la planilla troncal');
      return;
    }

    addPlanilla({
      nombre: nombreTroncal,
      tipo: 'troncal',
      estado: 'activa'
    });

    toast.success(`Planilla troncal "${nombreTroncal}" creada exitosamente`);
    setNombreTroncal('');
    setOpenTroncal(false);
  };

  const handleCreateHija = () => {
    if (!selectedTroncal || !selectedDistribuidor) {
      toast.error('Por favor seleccione la planilla troncal y el distribuidor');
      return;
    }

    const troncal = planillas.find(p => p.id === selectedTroncal);
    
    addPlanilla({
      nombre: selectedDistribuidor,
      tipo: 'hija',
      estado: 'activa',
      troncalId: selectedTroncal,
      distribuidor: selectedDistribuidor
    });

    toast.success(`Planilla hija "${selectedDistribuidor}" creada bajo ${troncal?.nombre}`);
    setSelectedTroncal('');
    setSelectedDistribuidor('');
    setOpenHija(false);
  };

  const handleDeletePlanilla = (id: string, nombre: string) => {
    const planillasHijas = planillas.filter(p => p.troncalId === id);
    
    if (planillasHijas.length > 0) {
      toast.error('No se puede eliminar una planilla troncal con planillas hijas');
      return;
    }

    deletePlanilla(id);
    toast.success(`Planilla "${nombre}" eliminada`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-gray-900 mb-2">Gestión de Planillas</h2>
          <p className="text-gray-600">Administre planillas troncales e hijas por distribuidor</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={openTroncal} onOpenChange={setOpenTroncal}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Planilla Troncal
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Crear Planilla Troncal</DialogTitle>
                <DialogDescription>
                  Ingrese el nombre del Expreso Troncal (ej: EXPRESO PUMA)
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="nombre-troncal">Nombre de la Planilla Troncal</Label>
                  <Input
                    id="nombre-troncal"
                    placeholder="Ej: EXPRESO PUMA"
                    value={nombreTroncal}
                    onChange={(e) => setNombreTroncal(e.target.value)}
                  />
                </div>
                <Button onClick={handleCreateTroncal} className="w-full">
                  Crear Planilla Troncal
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={openHija} onOpenChange={setOpenHija}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Planilla Hija
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Crear Planilla Hija</DialogTitle>
                <DialogDescription>
                  Seleccione la planilla troncal y el distribuidor
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="troncal">Planilla Troncal</Label>
                  <Select value={selectedTroncal} onValueChange={setSelectedTroncal}>
                    <SelectTrigger id="troncal">
                      <SelectValue placeholder="Seleccione planilla troncal" />
                    </SelectTrigger>
                    <SelectContent>
                      {planillasTroncales.map(planilla => (
                        <SelectItem key={planilla.id} value={planilla.id}>
                          {planilla.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="distribuidor">Distribuidor</Label>
                  <Select value={selectedDistribuidor} onValueChange={setSelectedDistribuidor}>
                    <SelectTrigger id="distribuidor">
                      <SelectValue placeholder="Seleccione distribuidor" />
                    </SelectTrigger>
                    <SelectContent>
                      {DISTRIBUIDORES.map(dist => (
                        <SelectItem key={dist} value={dist}>
                          {dist}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button onClick={handleCreateHija} className="w-full">
                  Crear Planilla Hija
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-6">
        {planillasTroncales.map(troncal => {
          const hijas = planillas.filter(p => p.troncalId === troncal.id);
          
          return (
            <Card key={troncal.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <div>
                      <CardTitle>{troncal.nombre}</CardTitle>
                      <CardDescription>
                        {hijas.length} planilla{hijas.length !== 1 ? 's' : ''} hija{hijas.length !== 1 ? 's' : ''}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={
                      troncal.estado === 'activa' ? 'default' :
                      troncal.estado === 'en-espera' ? 'secondary' : 'outline'
                    }>
                      {troncal.estado}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeletePlanilla(troncal.id, troncal.nombre)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {hijas.length > 0 ? (
                  <div className="grid gap-2">
                    {hijas.map(hija => (
                      <div
                        key={hija.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                          <div>
                            <div className="text-gray-900">{hija.nombre}</div>
                            <div className="text-sm text-gray-600">
                              Código: {hija.codigo}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={
                            hija.estado === 'activa' ? 'default' :
                            hija.estado === 'en-espera' ? 'secondary' : 'outline'
                          }>
                            {hija.estado}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeletePlanilla(hija.id, hija.nombre)}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center py-4 text-gray-500">
                    No hay planillas hijas. Cree una usando el botón "Planilla Hija".
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}

        {planillasTroncales.length === 0 && (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-gray-900 mb-2">No hay planillas troncales</h3>
                <p className="text-gray-600 mb-4">
                  Comience creando una planilla troncal para el Expreso Troncal
                </p>
                <Button onClick={() => setOpenTroncal(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Crear Primera Planilla Troncal
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
