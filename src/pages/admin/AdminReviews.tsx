import { Rocket, Shield } from 'lucide-react'

export default function AdminReviews() {
  return (
    <div className="space-y-6 animate-review-enter">
      <header className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary/20 via-primary/5 to-transparent p-8 border border-card-border">
        <div className="relative z-10 flex items-center gap-3">
          <Shield className="h-3.5 w-3.5 text-primary" />
          <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Panel Admin</p>
        </div>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground font-display">
          Moderación de Reseñas
        </h1>
        <p className="mt-2 text-sm text-secondary font-medium">
          Visualiza y elimina reseñas inapropiadas de la plataforma.
        </p>
      </header>

      <section className="glass-panel rounded-[2rem] border border-card-border p-16 text-center shadow-2xl relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-primary/5 blur-[80px] rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-foreground/5 border border-card-border mb-8">
            <Rocket className="h-10 w-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground font-display mb-3">
            Próximamente
          </h2>
          <p className="text-secondary max-w-md font-medium leading-relaxed">
            Esta función estará disponible cuando el backend exponga{' '}
            <code className="rounded bg-foreground/10 px-1.5 py-0.5 text-xs font-mono text-foreground/70">
              GET /calificaciones/
            </code>
          </p>
        </div>
      </section>
    </div>
  )
}
