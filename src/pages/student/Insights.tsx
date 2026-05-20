import { BrainCircuit, Rocket, Sparkles } from 'lucide-react'

function Insights() {
  return (
    <div className="space-y-10 animate-review-enter">
      <header className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-purple-900/20 via-blue-900/10 to-transparent p-10 border border-white/5">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <BrainCircuit className="h-40 w-40 text-purple-400" />
        </div>
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-purple-500/10 px-3 py-1 border border-purple-500/20 mb-4">
            <Sparkles className="h-3 w-3 text-purple-400" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-purple-400">
              Powered by AI
            </span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white md:text-5xl font-display">
            Inteligencia <span className="text-purple-400">Academica</span>
          </h1>
          <p className="mt-4 text-lg text-secondary font-medium leading-relaxed">
            Proyecta tu mejor ruta academica con datos reales de la comunidad UTEC.
          </p>
        </div>
      </header>

      <section className="glass-panel rounded-[2.5rem] p-16 border border-white/5 text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-primary/5 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/5 border border-white/10 mb-8">
            <Rocket className="h-10 w-10 text-primary" />
          </div>
          <h2 className="text-3xl font-bold text-white font-display mb-4">
            Próximamente
          </h2>
          <p className="text-secondary max-w-lg mx-auto font-medium leading-relaxed">
            Estamos construyendo el motor de insights académicos. Pronto tendrás
            acceso a tendencias de elección, predicciones de demanda, análisis de
            sentimiento y alertas de riesgo académico personalizadas.
          </p>
        </div>
      </section>
    </div>
  )
}

export default Insights
