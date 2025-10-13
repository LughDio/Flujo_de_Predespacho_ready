import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { useAppStore, Planilla, Pallet, Paquete } from '../store/useAppStore';
import { Search, Package, Box, FileText, MapPin, Clock, User, ChevronRight } from 'lucide-react';

function PlanillaHierarchy({ 
  planillas, 
  pallets, 
  paquetes,
  searchTerm 
}: { 
  planillas: Planilla[];
  pallets: Pallet[];
  paquetes: Paquete[];
  searchTerm: string;
}) {
  const planillasHijas = planillas.filter(p => p.tipo === 'hija');

  // Filter based on search term
  const filteredPlanillas = searchTerm 
    ? planillasHijas.filter(p => 
        p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.codigo.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : planillasHijas;

  return (
    <Accordion type="multiple" className="space-y-2">
      {filteredPlanillas.map(planilla => {
        const palletsPlanilla = pallets.filter(p => p.planillaId === planilla.id);
        const paquetesPlanilla = paquetes.filter(p => p.planillaId === planilla.id);
        const troncal = planilla.troncalId 
          ? planillas.find(p => p.id === planilla.troncalId)
          : null;

        return (
          <AccordionItem key={planilla.id} value={planilla.id} className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center justify-between w-full pr-4">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <div className="text-left">
                    <div className="text-gray-900">{planilla.nombre}</div>
                    <div className="text-sm text-gray-600">
                      {troncal?.nombre} • {planilla.codigo}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="text-xs">
                    {palletsPlanilla.length} pallets
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {paquetesPlanilla.length} bultos
                  </Badge>
                  <Badge variant={
                    planilla.estado === 'activa' ? 'default' :
                    planilla.estado === 'en-espera' ? 'secondary' : 'outline'
                  }>
                    {planilla.estado}
                  </Badge>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="pt-4 space-y-3">
                {palletsPlanilla.length > 0 ? (
                  <Accordion type="multiple" className="space-y-2">
                    {palletsPlanilla.map(pallet => {
                      const paquetesPallet = paquetes.filter(p => p.palletId === pallet.id);

                      return (
                        <AccordionItem 
                          key={pallet.id} 
                          value={pallet.id}
                          className="border rounded-lg px-3 bg-purple-50/50"
                        >
                          <AccordionTrigger className="hover:no-underline py-3">
                            <div className="flex items-center justify-between w-full pr-4">
                              <div className="flex items-center gap-3">
                                <Box className="w-4 h-4 text-purple-600" />
                                <div className="text-left">
                                  <div className="text-gray-900">{pallet.subGuia}</div>
                                  <div className="text-xs text-gray-600">
                                    {paquetesPallet.length} bultos • {pallet.fechaCreacion}
                                  </div>
                                </div>
                              </div>
                              <Badge variant={pallet.cerrado ? 'secondary' : 'default'} className="text-xs">
                                {pallet.cerrado ? 'Cerrado' : 'Abierto'}
                              </Badge>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="pt-3 space-y-2">
                              {paquetesPallet.length > 0 ? (
                                <div className="space-y-1">
                                  <div className="text-xs text-gray-600 mb-2">
                                    Bultos en este pallet:
                                  </div>
                                  {paquetesPallet.map(paquete => (
                                    <div 
                                      key={paquete.codigo}
                                      className="flex items-center gap-2 p-2 bg-white rounded border border-gray-200"
                                    >
                                      <Package className="w-3 h-3 text-gray-500" />
                                      <div className="flex-1">
                                        <div className="text-sm text-gray-900">{paquete.codigo}</div>
                                        <div className="text-xs text-gray-500">
                                          {paquete.fechaEscaneo}
                                        </div>
                                      </div>
                                      <Badge variant="outline" className="text-xs">
                                        Escaneado
                                      </Badge>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="text-sm text-gray-500 text-center py-2">
                                  No hay bultos en este pallet
                                </div>
                              )}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      );
                    })}
                  </Accordion>
                ) : (
                  <div className="text-sm text-gray-500 text-center py-4 bg-gray-50 rounded-lg">
                    No hay pallets creados para esta planilla
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}

export function TrazabilidadPanel() {
  const { paquetes, pallets, planillas } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');

  const paquetesFiltrados = paquetes.filter(p =>
    p.codigo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const palletsFiltrados = pallets.filter(p =>
    p.subGuia.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPlanillaInfo = (planillaId: string) => {
    const planilla = planillas.find(p => p.id === planillaId);
    if (!planilla) return null;
    
    const troncal = planilla.troncalId 
      ? planillas.find(p => p.id === planilla.troncalId)
      : null;
    
    return { planilla, troncal };
  };

  const getPalletInfo = (palletId?: string) => {
    if (!palletId) return null;
    return pallets.find(p => p.id === palletId);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900 mb-2">Trazabilidad</h2>
        <p className="text-gray-600">Seguimiento completo de paquetes, pallets y planillas</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Búsqueda</CardTitle>
          <CardDescription>Busque por código de paquete o sub-guía de pallet</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Ingrese código de barras o sub-guía..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="paquetes">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="paquetes">
            <Package className="w-4 h-4 mr-2" />
            Paquetes
          </TabsTrigger>
          <TabsTrigger value="pallets">
            <Box className="w-4 h-4 mr-2" />
            Pallets
          </TabsTrigger>
          <TabsTrigger value="planillas">
            <FileText className="w-4 h-4 mr-2" />
            Planillas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="paquetes" className="space-y-4">
          {paquetesFiltrados.length > 0 ? (
            paquetesFiltrados.map(paquete => {
              const planillaInfo = getPlanillaInfo(paquete.planillaId);
              const palletInfo = getPalletInfo(paquete.palletId);

              return (
                <Card key={paquete.codigo}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <Package className="w-5 h-5 text-blue-600" />
                        <div>
                          <CardTitle className="text-lg">{paquete.codigo}</CardTitle>
                          <CardDescription>Código de paquete</CardDescription>
                        </div>
                      </div>
                      <Badge variant={paquete.escaneado ? 'default' : 'secondary'}>
                        {paquete.escaneado ? 'Escaneado' : 'Pendiente'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <MapPin className="w-4 h-4 text-gray-600 mt-0.5" />
                        <div className="flex-1">
                          <Label className="text-sm text-gray-600">Destino</Label>
                          <div className="text-gray-900">
                            {planillaInfo?.planilla.nombre}
                          </div>
                          {planillaInfo?.troncal && (
                            <div className="text-sm text-gray-600">
                              Troncal: {planillaInfo.troncal.nombre}
                            </div>
                          )}
                        </div>
                      </div>

                      {paquete.escaneado && (
                        <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                          <Clock className="w-4 h-4 text-gray-600 mt-0.5" />
                          <div className="flex-1">
                            <Label className="text-sm text-gray-600">Fecha de Escaneo</Label>
                            <div className="text-gray-900">{paquete.fechaEscaneo}</div>
                          </div>
                        </div>
                      )}

                      {palletInfo && (
                        <div className="flex items-start gap-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                          <Box className="w-4 h-4 text-purple-600 mt-0.5" />
                          <div className="flex-1">
                            <Label className="text-sm text-purple-900">Pallet Asignado</Label>
                            <div className="text-purple-900">{palletInfo.subGuia}</div>
                            <div className="text-sm text-purple-700 mt-1">
                              Estado: {palletInfo.cerrado ? 'Cerrado' : 'Abierto'}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <Package className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-gray-900 mb-2">No se encontraron paquetes</h3>
                  <p className="text-gray-600">
                    {searchTerm ? 'Intente con otro término de búsqueda' : 'No hay paquetes registrados'}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="pallets" className="space-y-4">
          {palletsFiltrados.length > 0 ? (
            palletsFiltrados.map(pallet => {
              const planillaInfo = getPlanillaInfo(pallet.planillaId);
              const paquetesPallet = paquetes.filter(p => p.palletId === pallet.id);

              return (
                <Card key={pallet.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <Box className="w-5 h-5 text-purple-600" />
                        <div>
                          <CardTitle className="text-lg">{pallet.subGuia}</CardTitle>
                          <CardDescription>Sub-guía interna</CardDescription>
                        </div>
                      </div>
                      <Badge variant={pallet.cerrado ? 'secondary' : 'default'}>
                        {pallet.cerrado ? 'Cerrado' : 'Abierto'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-4 p-3 bg-gray-50 rounded-lg">
                        <div>
                          <Label className="text-sm text-gray-600">Paquetes</Label>
                          <div className="text-gray-900">{paquetesPallet.length}</div>
                        </div>
                        <div>
                          <Label className="text-sm text-gray-600">Estado</Label>
                          <div className="text-gray-900">
                            {pallet.cerrado ? 'Cerrado' : 'En proceso'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <FileText className="w-4 h-4 text-gray-600 mt-0.5" />
                        <div className="flex-1">
                          <Label className="text-sm text-gray-600">Planilla</Label>
                          <div className="text-gray-900">
                            {planillaInfo?.planilla.nombre}
                          </div>
                          {planillaInfo?.troncal && (
                            <div className="text-sm text-gray-600">
                              Troncal: {planillaInfo.troncal.nombre}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <Clock className="w-4 h-4 text-gray-600 mt-0.5" />
                        <div className="flex-1">
                          <Label className="text-sm text-gray-600">Fechas</Label>
                          <div className="text-sm text-gray-900">
                            Creado: {pallet.fechaCreacion}
                          </div>
                          {pallet.fechaCierre && (
                            <div className="text-sm text-gray-900">
                              Cerrado: {pallet.fechaCierre}
                            </div>
                          )}
                        </div>
                      </div>

                      {paquetesPallet.length > 0 && (
                        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                          <Label className="text-sm text-blue-900 mb-2 block">
                            Paquetes en este pallet ({paquetesPallet.length})
                          </Label>
                          <div className="space-y-1 max-h-32 overflow-y-auto">
                            {paquetesPallet.map(p => (
                              <div key={p.codigo} className="text-sm text-blue-800">
                                • {p.codigo}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <Box className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-gray-900 mb-2">No se encontraron pallets</h3>
                  <p className="text-gray-600">
                    {searchTerm ? 'Intente con otro término de búsqueda' : 'No hay pallets creados'}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="planillas" className="space-y-4">
          {planillas.filter(p => p.tipo === 'hija').length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Estructura de Planillas</CardTitle>
                <CardDescription>Distribuidor → Planilla → Pallets → Bultos</CardDescription>
              </CardHeader>
              <CardContent>
                <PlanillaHierarchy 
                  planillas={planillas} 
                  pallets={pallets} 
                  paquetes={paquetes}
                  searchTerm={searchTerm}
                />
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-gray-900 mb-2">No hay planillas</h3>
                  <p className="text-gray-600">
                    Cree planillas en la pestaña "Planillas"
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
