import { useEffect, useMemo, useState } from 'react'
import { BookOpen, Clock, Mail, Pencil, Shield, User, X } from 'lucide-react'
import ErrorAlert from '../../components/common/ErrorAlert'
import Pagination from '../../components/common/Pagination'
import { authService } from '../../services/auth/authService'
import { activityService } from '../../services/profile/activityService'
import { usuariosService } from '../../services/users/usuariosService'
import type { User as AuthUser } from '../../types/auth'
import { getErrorMessage } from '../../utils/getErrorMessage'

const ITEMS_PER_PAGE = 3

const ROLE_LABEL: Record<string, string> = {
  ADMIN: 'Administrador',
  PROFESSOR: 'Profesor',
  STUDENT: 'Estudiante Verificado',
}

const splitName = (fullName: string): { nombre: string; apellido: string } => {
  const parts = fullName.trim().split(' ')
  return { nombre: parts[0] ?? '', apellido: parts.slice(1).join(' ') }
}

function Profile() {
  const activity = activityService.getActivity()
  const [page, setPage] = useState(1)

  const [user, setUser] = useState<AuthUser | null>(authService.getUser())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [editOpen, setEditOpen] = useState(false)
  const [editNombre, setEditNombre] = useState('')
  const [editApellido, setEditApellido] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const fresh = await authService.getMe()
        setUser(fresh)
        localStorage.setItem('user', JSON.stringify(fresh))
      } catch (err) {
        if (!user) setError(getErrorMessage(err, 'No se pudo cargar tu perfil.'))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const openEdit = () => {
    if (!user) return
    const { nombre, apellido } = splitName(user.name)
    setEditNombre(nombre)
    setEditApellido(apellido)
    setSaveError(null)
    setEditOpen(true)
  }

  const handleSave = async () => {
    if (!user) return
    if (!editNombre.trim()) {
      setSaveError('El nombre es obligatorio.')
      return
    }
    setSaving(true)
    setSaveError(null)
    try {
      await usuariosService.updateUsuario(String(user.id), {
        nombre: editNombre.trim(),
        apellido: editApellido.trim(),
      })
      const updated: AuthUser = {
        ...user,
        name: `${editNombre.trim()} ${editApellido.trim()}`.trim(),
      }
      setUser(updated)
      localStorage.setItem('user', JSON.stringify(updated))
      setEditOpen(false)
    } catch (err) {
      setSaveError(getErrorMessage(err, 'No se pudo actualizar el perfil.'))
    } finally {
      setSaving(false)
    }
  }

  const totalPages = Math.ceil(activity.length / ITEMS_PER_PAGE)
  const pagedActivity = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE
    return activity.slice(start, start + ITEMS_PER_PAGE)
  }, [activity, page])

  const initial = user?.name?.charAt(0).toUpperCase() ?? 'U'
  const roleLabel = user ? (ROLE_LABEL[user.role] ?? user.role) : 'Estudiante'

  return (
    <div className="max-w-4xl space-y-8 animate-review-enter">
      <header>
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 border border-primary/20 mb-3">
          <User className="h-3 w-3 text-primary" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
            Area Personal
          </span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white font-display">Tu Perfil</h1>
        <p className="mt-2 text-secondary font-medium">
          Gestiona tu cuenta y revisa tu actividad academica.
        </p>
      </header>

      {error && <ErrorAlert title="Error al cargar perfil" detail={error} />}

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        <div className="md:col-span-1 space-y-6">
          <article className="glass-panel p-8 rounded-[2.5rem] border border-white/5 text-center shadow-xl">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-slate-700 to-slate-900 border border-white/10 text-3xl font-bold text-white shadow-lg mb-6">
              {loading ? '…' : initial}
            </div>
            <h2 className="text-xl font-bold text-white font-display">
              {loading ? 'Cargando...' : (user?.name || 'Usuario URATE')}
            </h2>
            <p className="text-sm text-secondary font-medium">{loading ? '' : roleLabel}</p>

            <div className="mt-8 space-y-3">
              <button
                onClick={openEdit}
                disabled={loading || !user}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white transition hover:bg-primary-hover shadow-lg shadow-primary/20 disabled:opacity-50"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar Perfil
              </button>
              <button className="w-full rounded-xl bg-white/5 border border-white/10 py-3 text-sm font-bold text-white transition hover:bg-white/10">
                Seguridad
              </button>
            </div>
          </article>
        </div>

        <div className="md:col-span-2 space-y-6">
          <section className="glass-panel p-8 rounded-[2.5rem] border border-white/5 shadow-xl">
            <h3 className="text-lg font-bold text-white font-display mb-6">Informacion General</h3>
            <div className="space-y-6">
              {[
                { icon: <Mail className="h-4 w-4" />, label: 'Correo', value: loading ? '...' : (user?.email ?? '—') },
                { icon: <Shield className="h-4 w-4" />, label: 'Rol', value: loading ? '...' : roleLabel },
                { icon: <BookOpen className="h-4 w-4" />, label: 'Carrera', value: 'Ciencias de la Computacion' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between pb-4 border-b border-white/5 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-secondary">
                      {item.icon}
                    </div>
                    <span className="text-sm font-medium text-secondary">{item.label}</span>
                  </div>
                  <span className="text-sm font-bold text-white">{item.value}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="glass-panel p-8 rounded-[2.5rem] border border-white/5 shadow-xl">
            <h3 className="text-lg font-bold text-white font-display mb-6">Actividad Reciente</h3>
            <div className="space-y-3">
              {pagedActivity.map((item) => (
                <article
                  key={item.id}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{item.title}</p>
                    <p className="text-xs text-secondary font-medium">{item.description}</p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-secondary/60">
                      {item.time}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <Pagination
              currentPage={page}
              onPageChange={setPage}
              totalItems={activity.length}
              totalPages={totalPages}
            />
          </section>
        </div>
      </div>

      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-card-border bg-background p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-foreground">Editar Perfil</h2>
              <button
                onClick={() => setEditOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-secondary hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {saveError && <ErrorAlert title="Error al guardar" detail={saveError} />}

            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-secondary/70">
                  Nombre
                </label>
                <input
                  value={editNombre}
                  onChange={(e) => setEditNombre(e.target.value)}
                  placeholder="Tu nombre"
                  className="w-full rounded-xl border border-card-border bg-foreground/5 px-4 py-3 text-sm text-foreground outline-none focus:border-primary/50 placeholder:text-foreground/30"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-secondary/70">
                  Apellido
                </label>
                <input
                  value={editApellido}
                  onChange={(e) => setEditApellido(e.target.value)}
                  placeholder="Tu apellido"
                  className="w-full rounded-xl border border-card-border bg-foreground/5 px-4 py-3 text-sm text-foreground outline-none focus:border-primary/50 placeholder:text-foreground/30"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setEditOpen(false)}
                className="flex-1 rounded-xl border border-card-border bg-foreground/5 py-3 text-sm font-semibold text-secondary hover:bg-foreground/10 transition-all"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 rounded-xl bg-primary py-3 text-sm font-bold text-white hover:bg-primary-hover disabled:opacity-50 transition-all"
              >
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Profile
