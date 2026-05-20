import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Star, MessageSquare, AlertCircle } from 'lucide-react'
import ErrorAlert from '../../components/common/ErrorAlert'
import { useAuth } from '../../hooks/auth/useAuth'
import { professorDashboardService, type ProfessorDashboardStats } from '../../services/professor/professorDashboardService'
import { getErrorMessage } from '../../utils/getErrorMessage'

const emptyStats: ProfessorDashboardStats = {
  totalCursos: 0,
  totalResenas: 0,
  promedioGeneral: 0,
  cursosSinResenas: 0,
}

export default function ProfessorDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<ProfessorDashboardStats>(emptyStats)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user?.id) return
    const load = async () => {
      try {
        setLoading(true)
        setError(null)
        setStats(await professorDashboardService.getStats(String(user.id)))
      } catch (err) {
        setError(getErrorMessage(err, 'No se pudo cargar el panel del profesor.'))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user?.id])

  return (
    <div className="space-y-6 animate-review-enter">
      <header className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary/20 via-primary/5 to-transparent p-8 border border-card-border">
        <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Panel Profesor</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground font-display">Resumen</h1>
        <p className="mt-2 text-sm text-secondary font-medium">Monitorea tus cursos y el feedback de estudiantes.</p>
      </header>

      {error && <ErrorAlert title="No se pudo cargar el panel" detail={error} />}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Cursos activos', value: stats.totalCursos, icon: BookOpen },
          { label: 'Reseñas totales', value: stats.totalResenas, icon: MessageSquare },
          { label: 'Promedio general', value: stats.promedioGeneral.toFixed(1), icon: Star },
          { label: 'Cursos sin reseñas', value: stats.cursosSinResenas, icon: AlertCircle },
        ].map(({ label, value, icon: Icon }) => (
          <article key={label} className="rounded-2xl border border-card-border bg-foreground/[0.03] p-5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-widest text-secondary/60">{label}</p>
              <Icon size={16} className="text-primary" />
            </div>
            <p className="mt-3 text-2xl font-black text-foreground">{loading ? '...' : value}</p>
          </article>
        ))}
      </section>

      <div className="flex gap-3">
        <Link to="/professor/courses" className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-primary-hover transition-all">
          Ver mis cursos
        </Link>
      </div>
    </div>
  )
}
