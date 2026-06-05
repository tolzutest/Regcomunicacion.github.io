import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateVisitante } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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

export default function Registrar() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createVisitante = useCreateVisitante();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: "",
      apellido: "",
      celular: "",
      mail: "",
      empresa: "",
      fechaAutorizacion: "",
      evento: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    createVisitante.mutate({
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
        toast({
          title: "Visitante registrado",
          description: "El visitante ha sido registrado exitosamente.",
        });
        setLocation("/visitantes");
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "Error al registrar",
          description: "Ocurrió un problema. Intente nuevamente.",
        });
      }
    });
  };

  return (
    <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card className="shadow-lg border-t-4 border-t-primary">
        <CardHeader className="text-center pb-8 pt-10">
          <CardTitle className="text-3xl font-bold">Registro de Visitante</CardTitle>
          <p className="text-muted-foreground mt-2 text-lg">Por favor, ingrese los datos del visitante.</p>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="nombre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base">Nombre *</FormLabel>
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
                      <FormLabel className="text-base">Apellido *</FormLabel>
                      <FormControl>
                        <Input className="tablet-input" placeholder="Apellidos" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="celular"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base">Celular</FormLabel>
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
                      <FormLabel className="text-base">Correo Electrónico</FormLabel>
                      <FormControl>
                        <Input className="tablet-input" type="email" placeholder="correo@ejemplo.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="empresa"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base">Empresa / Update</FormLabel>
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
                      <FormLabel className="text-base">Evento</FormLabel>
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
                    <FormLabel className="text-base">Fecha de Autorización</FormLabel>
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

              <div className="pt-6 border-t flex justify-end gap-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="tablet-button text-muted-foreground"
                  onClick={() => setLocation("/")}
                >
                  Cancelar
                </Button>
                <Button 
                  type="submit" 
                  className="tablet-button gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                  disabled={createVisitante.isPending}
                >
                  <CheckCircle2 className="w-5 h-5" />
                  {createVisitante.isPending ? "Registrando..." : "Completar Registro"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
