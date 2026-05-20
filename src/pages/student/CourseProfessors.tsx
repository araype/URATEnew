import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, BookOpen } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import ErrorAlert from '../../components/common/ErrorAlert'
import Pagination from '../../components/common/Pagination'
import { cursosService } from '../../services/academic/cursosService'
import { profesorCursoService, type ProfesorDeCurso } from '../../services/academic/profesorCursoService'
import { usuariosService } from '../../services/users/usuariosService'
import type { Course } from '../../types/course'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { normalizeText } from '../../utils/normalizeText'

const ITEMS_PER_PAGE = 8

function CourseProfessors() {
  const { courseId } = useParams()
  const parsedCourseId = Number(courseId)
  const [course, setCourse] = useState<Course | undefined>()
  const [asignaciones, setAsignaciones] = useState<ProfesorDeCurso[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)

  const isMissingProfessorName = (item: ProfesorDeCurso): boolean => {
    const nombre = normalizeText((item.nombre ?? '').trim())
    const apellido = normalizeText((item.apellido ?? '').trim())
    const missingValues = new Set(['', '-', '—', '--'])
    return missingValues.has(nombre) || missingValues.has(apellido)
  }

  const enrichProfessorNames = async (items: ProfesorDeCurso[]): Promise<ProfesorDeCurso[]> => {
    const targetIds = Array.from(
      new Set(items.filter(isMissingProfessorName).map((item) => item.profesorId)),
    )

    if (targetIds.length === 0) return items

    const details = await Promise.all(
      targetIds.map(async (id) => {
        try {
          const user = await usuariosService.getUsuarioByIdWithProfessorToken(id)
          return [id, { nombre: user.nombre, apellido: user.apellido }] as const
        } catch {
          return [id, null] as const
        }
      }),
    )

    const detailsMap = new Map(details)

    return items.map((item) => {
      if (!isMissingProfessorName(item)) return item
      const detail = detailsMap.get(item.profesorId)
      if (!detail) return item
      return {
        ...item,
        nombre: detail.nombre,
        apellido: detail.apellido,
      }
    })
  }

  useEffect(() => {
    if (Number.isNaN(parsedCourseId)) {
      setCourse(undefined)
      setAsignaciones([])
      setLoading(false)
      return
    }

    const load = async () => {
      try {
        setLoading(true)
        setError(null)
        const profesoresDataRaw = await profesorCursoService.getProfesoresDeCurso(parsedCourseId)
        const profesoresData = await enrichProfessorNames(profesoresDataRaw)

        const first = profesoresData[0]
        const courseData = await cursosService.getCursoById(parsedCourseId)

        setCourse({
          id: courseData.id,
          careerId: courseData.carreraId,
          careerName: normalizeText(first?.carreraNombre ?? courseData.carreraNombre ?? ''),
          code: normalizeText(first?.cursoCodigo ?? courseData.codigo),
          name: normalizeText(first?.cursoNombre ?? courseData.nombre),
          description: `${normalizeText(first?.carreraNombre ?? courseData.carreraNombre ?? 'Curso UTEC')} · ${courseData.creditos} creditos`,
          colorHex: first?.cursoColorHex ?? courseData.colorHex,
          imgUrl: courseData.imgUrl,
          credits: courseData.creditos,
          active: courseData.activo,
          averageRating: 0,
          reviewsCount: 0,
          professorsCount: profesoresData.length,
        })

        if (!profesoresData.length) {
          setAsignaciones([])
          return
        }
        setAsignaciones(profesoresData)
      } catch (err) {
        setError(getErrorMessage(err, 'No se pudo cargar la lista de profesores.'))
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [parsedCourseId])

  const totalPages = Math.max(1, Math.ceil(asignaciones.length / ITEMS_PER_PAGE))
  const safePage = Math.min(page, totalPages)

  const pagedAsignaciones = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE
    return asignaciones.slice(start, start + ITEMS_PER_PAGE)
  }, [asignaciones, safePage])

  if (!loading && !course) {
    return (
      <section className="glass-panel rounded-3xl p-8 border border-card-border">
        <h1 className="text-2xl font-bold text-foreground">Curso no encontrado</h1>
        <Link to="/careers" className="mt-4 inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white">
          Volver a carreras
        </Link>
      </section>
    )
  }

  return (
    <div className="space-y-6 animate-review-enter">
      {error && (
        <ErrorAlert title="Error cargando profesores" detail={error} />
      )}

      <Link
        to={`/careers/${course?.careerId ?? ''}/courses`}
        className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-secondary hover:text-primary transition-colors"
      >
        <ArrowLeft className="h-3 w-3" />
        Volver a cursos
      </Link>

      <header className="rounded-2xl border border-card-border bg-card p-5">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-primary/10 px-2.5 py-0.5 text-primary">
          <BookOpen className="h-3.5 w-3.5" />
          <span className="text-[10px] font-bold uppercase tracking-widest">{course?.code ?? 'CURSO'}</span>
        </div>
        <h1 className="text-2xl font-bold text-foreground font-display">{course?.name ?? 'Cargando...'}</h1>
        <p className="mt-1 text-xs text-secondary/70">{course?.description ?? ''}</p>
      </header>

      <section className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-5">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-card-border p-6 space-y-3">
                <div className="h-14 w-14 rounded-xl bg-foreground/10 animate-pulse" />
                <div className="h-5 w-56 rounded bg-foreground/10 animate-pulse" />
                <div className="h-4 w-40 rounded bg-foreground/10 animate-pulse" />
              </div>
            ))
          : pagedAsignaciones.map((asig) => {
              const normalizedName = normalizeText(`${asig.nombre} ${asig.apellido}`.trim())
              const safeName = ['-', '—', '--', ''].includes(normalizedName) ? 'Profesor por asignar' : normalizedName
              const photo = asig.foto || `https://api.dicebear.com/9.x/identicon/svg?seed=${encodeURIComponent(safeName || asig.profesorId)}`

              return (
              <article
                key={`${asig.profesorCursoId}-${asig.profesorId}-${asig.semestre}`}
                className="glass-panel group rounded-2xl border border-card-border p-6 hover:border-primary/30 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <img
                      src={photo}
                      alt={safeName}
                      className="h-14 w-14 rounded-xl object-cover border border-card-border transition-transform group-hover:scale-105"
                    />
                    <div className="min-w-0">
                      <h2 className="text-lg font-bold text-foreground font-display line-clamp-1">{safeName}</h2>
                      <p className="text-xs text-secondary/70">ID profesor: <span className="font-mono text-foreground/80">{asig.profesorId}</span></p>
                      <p className="mt-1 text-[10px] uppercase tracking-widest text-secondary/60">Asignación #{asig.profesorCursoId}</p>
                    </div>
                  </div>

                  <Link
                    to={`/professors/${asig.profesorId}?pcId=${asig.profesorCursoId}&courseId=${asig.cursoId ?? parsedCourseId}`}
                    className="inline-flex rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary hover:text-white transition-all whitespace-nowrap"
                  >
                    Ver reseñas
                  </Link>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 text-xs border-t border-card-border pt-4">
                  <div className="rounded-lg bg-foreground/5 px-3 py-2">
                    <p className="text-secondary/60 text-[10px] uppercase tracking-wider">Curso</p>
                    <p className="font-semibold text-foreground">{normalizeText(asig.cursoNombre || 'Curso')}</p>
                    <p className="text-secondary/70">{asig.cursoCodigo || 'N/A'}</p>
                  </div>
                  <div className="rounded-lg bg-foreground/5 px-3 py-2">
                    <p className="text-secondary/60 text-[10px] uppercase tracking-wider">Carrera</p>
                    <p className="font-semibold text-foreground">{normalizeText(asig.carreraNombre || 'N/A')}</p>
                  </div>
                  <div className="rounded-lg bg-foreground/5 px-3 py-2">
                    <p className="text-secondary/60 text-[10px] uppercase tracking-wider">Semestre</p>
                    <p className="font-semibold text-foreground">{asig.semestre}</p>
                  </div>
                  <div className="rounded-lg bg-foreground/5 px-3 py-2">
                    <p className="text-secondary/60 text-[10px] uppercase tracking-wider">Sección</p>
                    <p className="font-semibold text-foreground">{asig.seccion}</p>
                  </div>
                </div>

                <div className="mt-3 text-[11px] text-secondary/70">
                  Estado:{' '}
                  <span className={`font-semibold ${asig.activo === false ? 'text-rose-300' : 'text-emerald-300'}`}>
                    {asig.activo === false ? 'Inactivo' : 'Activo'}
                  </span>
                </div>
              </article>
            )})}
        {!loading && asignaciones.length === 0 && (
          <p className="col-span-full py-10 text-center text-secondary">
            No hay profesores asignados para este curso.
          </p>
        )}
      </section>

      <div className="mt-8 flex justify-center">
        <Pagination
          currentPage={safePage}
          onPageChange={setPage}
          totalItems={asignaciones.length}
          totalPages={totalPages}
        />
      </div>
    </div>
  )
}

export default CourseProfessors
