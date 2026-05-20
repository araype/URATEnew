import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, FolderOpen } from 'lucide-react'

export default function ProfessorRepository() {
  const { courseId } = useParams()

  return (
    <div className="space-y-6 animate-review-enter">
      <Link to={`/professor/courses/${courseId}`} className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-secondary hover:text-primary">
        <ArrowLeft className="h-3 w-3" /> Volver al curso
      </Link>

      <header className="rounded-2xl border border-card-border bg-card p-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-primary/15 text-primary flex items-center justify-center">
            <FolderOpen size={18} />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Panel Profesor</p>
            <h1 className="text-2xl font-extrabold text-foreground font-display">Repositorio del curso {courseId}</h1>
          </div>
        </div>
        <p className="mt-3 text-sm text-secondary">Sube y administra material del curso. Pendiente de integración completa con backend de archivos.</p>
      </header>

      <section className="rounded-2xl border border-card-border bg-foreground/[0.03] p-6">
        <h2 className="text-lg font-bold text-foreground">Subir archivo</h2>
        <input
          type="file"
          className="mt-4 block w-full text-sm text-secondary file:mr-4 file:rounded-lg file:border-0 file:bg-primary/15 file:px-4 file:py-2 file:font-semibold file:text-primary hover:file:bg-primary/25"
        />
      </section>
    </div>
  )
}
