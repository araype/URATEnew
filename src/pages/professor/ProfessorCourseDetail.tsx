import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Users, Star } from 'lucide-react'
import ErrorAlert from '../../components/common/ErrorAlert'
import { cursosService, type Curso } from '../../services/academic/cursosService'
import { profesorCursoService, type ProfesorDeCurso } from '../../services/academic/profesorCursoService'
import { getErrorMessage } from '../../utils/getErrorMessage'

export default function ProfessorCourseDetail() {
  const { courseId } = useParams()
  const parsedId = Number(courseId)
  const [curso, setCurso] = useState<Curso | null>(null)
  const [profesores, setProfesores] = useState<ProfesorDeCurso[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (Number.isNaN(parsedId)) return
    const load = async () => {
      try {
        setError(null)
        const [cursoData, profesData] = await Promise.all([
          cursosService.getCursoById(parsedId),
          profesorCursoService.getProfesoresDeCurso(parsedId),
        ])
        setCurso(cursoData)
        setProfesores(profesData)
      } catch (err) {
        setError(getErrorMessage(err, 'No se pudo cargar el detalle del curso.'))
      }
    }
    load()
  }, [parsedId])

  return (
    <div className="space-y-6 animate-review-enter">
      <Link to="/professor/courses" className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-secondary hover:text-primary">
        <ArrowLeft className="h-3 w-3" /> Volver a cursos
      </Link>

      {error && <ErrorAlert title="No se pudo cargar el curso" detail={error} />}

      <section className="rounded-2xl border border-card-border bg-card p-6">
        <p className="text-[10px] font-bold uppercase tracking-widest text-primary">{curso?.codigo ?? 'CURSO'}</p>
        <h1 className="mt-2 text-2xl font-extrabold text-foreground font-display">{curso?.nombre ?? 'Detalle del curso'}</h1>
        <p className="mt-2 text-sm text-secondary">{curso?.creditos ?? 0} créditos</p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link to={`/professor/courses/${parsedId}/repository`} className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-primary-hover">
            Abrir repositorio
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border border-card-border overflow-hidden">
        <div className="flex items-center justify-between bg-foreground/5 border-b border-card-border px-5 py-4">
          <p className="text-sm font-bold text-foreground">Profesores del curso</p>
          <span className="text-xs text-secondary">{profesores.length}</span>
        </div>
        <div className="divide-y divide-card-border">
          {profesores.map((item) => (
            <div key={`${item.profesorCursoId}-${item.profesorId}`} className="px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">{item.nombre} {item.apellido}</p>
                <p className="text-xs text-secondary">{item.semestre} · Sec. {item.seccion}</p>
              </div>
              <div className="flex items-center gap-2 text-secondary">
                <Users size={14} />
                <Star size={14} />
              </div>
            </div>
          ))}
          {profesores.length === 0 && (
            <p className="px-5 py-10 text-center text-secondary text-sm">No hay profesores asignados en este curso.</p>
          )}
        </div>
      </section>
    </div>
  )
}
