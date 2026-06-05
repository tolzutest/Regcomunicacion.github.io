import { useGetVisitantesStats, useListVisitantes, getGetVisitantesStatsQueryKey, getListVisitantesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { UserPlus, Users, Calendar, TrendingUp } from "lucide-react";

export default function Home() {
  const { data: stats, isLoading: isLoadingStats } = useGetVisitantesStats({
    query: { queryKey: getGetVisitantesStatsQueryKey() }
  });

  const { data: recent, isLoading: isLoadingRecent } = useListVisitantes(
    { limit: 5, page: 1 },
    { query: { queryKey: getListVisitantesQueryKey({ limit: 5, page: 1 }) } }
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Panel de Control</h1>
          <p className="text-xl text-muted-foreground mt-2">Resumen de actividad de visitantes</p>
        </div>
        <Link href="/registrar">
          <Button size="lg" className="tablet-button text-xl gap-3">
            <UserPlus className="w-6 h-6" />
            Registrar Visitante
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xl font-medium">Total Histórico</CardTitle>
            <Users className="w-6 h-6 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">
              {isLoadingStats ? "-" : stats?.totalVisitantes || 0}
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-md bg-primary text-primary-foreground">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xl font-medium">Visitantes Hoy</CardTitle>
            <Calendar className="w-6 h-6 text-primary-foreground/80" />
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-bold">
              {isLoadingStats ? "-" : stats?.visitantesHoy || 0}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xl font-medium">Esta Semana</CardTitle>
            <TrendingUp className="w-6 h-6 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">
              {isLoadingStats ? "-" : stats?.visitantesSemana || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-2xl">Visitantes Recientes</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingRecent ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {recent?.data?.map((visitor) => (
                  <div key={visitor.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                    <div>
                      <p className="font-semibold text-lg">{visitor.nombre} {visitor.apellido}</p>
                      <p className="text-muted-foreground">{visitor.empresa || "Sin empresa"}</p>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      {new Date(visitor.creadoEn).toLocaleDateString('es-MX')}
                    </div>
                  </div>
                ))}
                {!recent?.data?.length && (
                  <div className="p-8 text-center text-muted-foreground">
                    No hay visitantes recientes
                  </div>
                )}
              </div>
            )}
            <div className="mt-6">
              <Link href="/visitantes">
                <Button variant="outline" className="w-full tablet-button font-normal">
                  Ver todos los visitantes
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-2xl">Eventos más activos</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
               <div className="space-y-4">
                 <div className="h-16 bg-muted animate-pulse rounded-lg" />
               </div>
            ) : (
              <div className="space-y-4">
                {stats?.eventosMasActivos?.map((evt, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                    <span className="font-semibold text-lg">{evt.evento}</span>
                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-full font-medium">
                      {evt.cantidad} visitantes
                    </span>
                  </div>
                ))}
                {!stats?.eventosMasActivos?.length && (
                  <div className="p-8 text-center text-muted-foreground">
                    No hay datos de eventos
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
