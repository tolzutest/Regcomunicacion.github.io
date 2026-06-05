import { useState } from "react";
import { 
  useListVisitantes, 
  useDeleteVisitante, 
  getListVisitantesQueryKey,
  useGetVisitante,
  useUpdateVisitante
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Download, Search, User, Trash2, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { CalendarIcon, CheckCircle2 } from "lucide-react";

const formSchema = z.object({
  nombre: z.string().min(1, "Este campo es obligatorio"),
  apellido: z.string().min(1, "Este campo es obligatorio"),
  celular: z.string().optional(),
  mail: z.string().email("Correo electrónico inválido").optional().or(z.literal("")),
  empresa: z.string().optional(),
  fechaAutorizacion: z.string().optional(),
  evento: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function Visitantes() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [eventoFilter, setEventoFilter] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editId, setEditId] = useState<number | null>(null);

  const { data, isLoading } = useListVisitantes(
    { search: debouncedSearch || undefined, evento: eventoFilter || undefined, limit: 100 },
    { query: { queryKey: getListVisitantesQueryKey({ search: debouncedSearch || undefined, evento: eventoFilter || undefined, limit: 100 }) } }
  );

  const deleteVisitante = useDeleteVisitante();
  const updateVisitante = useUpdateVisitante();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(e.target.value);
    }, 500);
    return () => clearTimeout(timeoutId);
  };

  const handleExport = () => {
    try {
      const url = new URL('/api/visitantes/export', window.location.origin);
      if (eventoFilter) {
        url.searchParams.append('evento', eventoFilter);
      }
      
      const a = document.createElement('a');
      a.href = url.toString();
      a.download = 'visitantes.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      toast({
        title: "Exportación iniciada",
        description: "El archivo CSV se descargará en breve.",
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Error al exportar",
        description: "No se pudo generar el archivo.",
      });
    }
  };

  const confirmDelete = () => {
    if (deleteId) {
      deleteVisitante.mutate({ id: deleteId }, {
        onSuccess: () => {
          toast({ title: "Visitante eliminado" });
          queryClient.invalidateQueries({ queryKey: getListVisitantesQueryKey() });
          setDeleteId(null);
        },
        onError: () => {
          toast({ variant: "destructive", title: "Error al eliminar" });
          setDeleteId(null);
        }
      });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Directorio de Visitantes</h1>
          <p className="text-muted-foreground mt-1">Lista completa de registros históricos</p>
        </div>
        <Button onClick={handleExport} variant="outline" className="tablet-button gap-2">
          <Download className="w-5 h-5" />
          Exportar CSV
        </Button>
      </div>

      <Card className="shadow-sm border-none bg-muted/30">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
            <Input 
              placeholder="Buscar por nombre o correo..." 
              value={search}
              onChange={handleSearchChange}
              className="tablet-input pl-12 bg-background border-none shadow-sm"
            />
          </div>
          <div className="md:w-1/3">
            <Input 
              placeholder="Filtrar por evento..." 
              value={eventoFilter}
              onChange={(e) => setEventoFilter(e.target.value)}
              className="tablet-input bg-background border-none shadow-sm"
            />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6 h-24" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {data?.data?.map((visitor) => (
            <Card key={visitor.id} className="shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col md:flex-row gap-6 md:items-center relative">
                <div className="flex items-center gap-4 md:w-1/4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg leading-tight">{visitor.nombre} {visitor.apellido}</h3>
                    <p className="text-sm text-muted-foreground">{new Date(visitor.creadoEn).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1 text-sm">
                  <div>
                    <p className="text-muted-foreground mb-1">Empresa / Update</p>
                    <p className="font-medium">{visitor.empresa || "—"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Contacto</p>
                    <p className="font-medium truncate" title={visitor.mail || visitor.celular || "—"}>
                      {visitor.mail || visitor.celular || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Evento</p>
                    <p className="font-medium truncate" title={visitor.evento || "—"}>{visitor.evento || "—"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Autorización</p>
                    <p className="font-medium">{visitor.fechaAutorizacion || "—"}</p>
                  </div>
                </div>

                <div className="absolute top-4 right-4 flex gap-2 md:static">
                  <Button variant="ghost" size="icon" onClick={() => setEditId(visitor.id)} className="h-10 w-10 text-muted-foreground hover:text-primary">
                    <Edit className="w-5 h-5" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteId(visitor.id)} className="h-10 w-10 text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-5 h-5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {(!data?.data || data.data.length === 0) && (
            <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed">
              <div className="w-16 h-16 bg-muted mx-auto rounded-full flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No se encontraron resultados</h3>
              <p className="text-muted-foreground">No hay visitantes que coincidan con tu búsqueda.</p>
            </div>
          )}
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar visitante?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará permanentemente el registro del visitante.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="tablet-button px-6 font-normal">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="tablet-button px-6 bg-destructive hover:bg-destructive/90 text-destructive-foreground">Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {editId && <EditDialog id={editId} onClose={() => setEditId(null)} />}
    </div>
  );
}

function EditDialog({ id, onClose }: { id: number, onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updateVisitante = useUpdateVisitante();
  
  const { data: visitor, isLoading } = useGetVisitante(id, {
    query: {
      queryKey: ["visitante", id]
    }
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    values: visitor ? {
      nombre: visitor.nombre,
      apellido: visitor.apellido,
      celular: visitor.celular || "",
      mail: visitor.mail || "",
      empresa: visitor.empresa || "",
      fechaAutorizacion: visitor.fechaAutorizacion || "",
      evento: visitor.evento || "",
    } : undefined
  });

  const onSubmit = (data: FormValues) => {
    updateVisitante.mutate({
      id,
      data: {
        ...data,
        celular: data.celular || undefined,
        mail: data.mail || undefined,
        empresa: data.empresa || undefined,
        fechaAutorizacion: data.fechaAutorizacion || undefined,
        evento: data.evento || undefined,
      }
    }, {
      onSuccess: () => {
        toast({ title: "Visitante actualizado" });
        queryClient.invalidateQueries({ queryKey: getListVisitantesQueryKey() });
        onClose();
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error al actualizar" });
      }
    });
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Editar Visitante</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="h-64 flex items-center justify-center">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="nombre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre *</FormLabel>
                      <FormControl>
                        <Input className="tablet-input" placeholder="Nombre(s)" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="apellido"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Apellido *</FormLabel>
                      <FormControl>
                        <Input className="tablet-input" placeholder="Apellidos" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="celular"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Celular</FormLabel>
                      <FormControl>
                        <Input className="tablet-input" placeholder="Número de celular" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="mail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Correo Electrónico</FormLabel>
                      <FormControl>
                        <Input className="tablet-input" type="email" placeholder="correo@ejemplo.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="empresa"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Empresa / Update</FormLabel>
                      <FormControl>
                        <Input className="tablet-input" placeholder="Organización" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="evento"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Evento</FormLabel>
                      <FormControl>
                        <Input className="tablet-input" placeholder="Nombre del evento" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="fechaAutorizacion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha de Autorización</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input type="date" className="tablet-input pl-12" {...field} />
                        <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-4 flex justify-end gap-4">
                <Button type="button" variant="outline" onClick={onClose} className="tablet-button">
                  Cancelar
                </Button>
                <Button type="submit" disabled={updateVisitante.isPending} className="tablet-button">
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  Guardar Cambios
                </Button>
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
