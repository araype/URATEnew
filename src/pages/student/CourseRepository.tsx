import { useParams } from 'react-router-dom'
import { FolderOpen, Rocket } from 'lucide-react'

export default function CourseRepository() {
  const { courseId } = useParams()

  return (
    <div className="space-y-8 animate-review-enter">
      <header>
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 border border-primary/20 mb-3">
          <FolderOpen className="h-3 w-3 text-primary" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
            Recursos
          </span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground font-display">
          Repositorio{courseId ? ` — Curso ${courseId}` : ''}
        </h1>
        <p className="mt-2 text-secondary font-medium">
          Accede a materiales y documentos del curso.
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
            El repositorio de materiales del curso estará disponible próximamente.
            Aquí podrás subir y descargar documentos, apuntes y recursos del curso.
          </p>
        </div>
      </section>
    </div>
  )
}
