import { ms4 } from '../http/axiosConfig'
import type { Career } from '../../types/career'
import type { Course } from '../../types/course'
import type { Professor } from '../../types/professor'
import type { Review } from '../../types/review'
import { normalizeText } from '../../utils/normalizeText'
import { profesorCursoService } from '../academic/profesorCursoService'

type AnyRecord = Record<string, unknown>

const asArray = <T = AnyRecord>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : [])
const asNumber = (value: unknown, fallback = 0): number => (typeof value === 'number' ? value : Number(value) || fallback)
const asString = (value: unknown, fallback = ''): string => (typeof value === 'string' ? value : fallback)

const pickArray = <T = AnyRecord>(payload: AnyRecord, keys: string[]): T[] => {
  for (const key of keys) {
    const candidate = payload[key]
    if (Array.isArray(candidate)) return candidate as T[]
  }
  return []
}

const mapCareer = (item: AnyRecord): Career => ({
  id: asNumber(item.id),
  nombre: normalizeText(asString(item.nombre || item.name, 'Carrera')),
  codigo: normalizeText(asString(item.codigo || item.code || item.sigla, 'N/A')),
  imgUrl: asString(item.imgUrl || item.imagen || item.imageUrl, ''),
  activa: typeof item.activa === 'boolean' ? item.activa : (typeof item.activo === 'boolean' ? item.activo : true),
  totalCursos: asNumber(item.totalCursos || item.cursos_count || item.coursesCount || item.cantidadCursos, 0),
})

const mapCourse = (item: AnyRecord): Course => ({
  id: asNumber(item.id),
  careerId: asNumber(item.carreraId || item.carrera_id || item.careerId),
  careerName: normalizeText(asString(item.carreraNombre || item.careerName, '')),
  code: normalizeText(asString(item.codigo || item.code, 'N/A')),
  name: normalizeText(asString(item.nombre || item.name, 'Curso')),
  description: normalizeText(asString(item.descripcion || item.description, '')),
  colorHex: asString(item.colorHex, ''),
  imgUrl: asString(item.imgUrl, ''),
  credits: asNumber(item.creditos, 0),
  active: typeof item.activo === 'boolean' ? item.activo : undefined,
  averageRating: asNumber(item.promedio || item.averageRating, 0),
  reviewsCount: asNumber(item.total_reviews || item.reviewsCount || item.total, 0),
  professorsCount: asNumber(item.total_profesores || item.professorsCount, 0),
})

const mapProfessor = (item: AnyRecord): Professor => {
  const nombre = normalizeText(asString(item.nombre || item.name, 'Profesor'))
  const apellido = normalizeText(asString(item.apellido))
  const fullName = `${nombre} ${apellido}`.trim()

  return {
    id: asString(item.profesor_id || item.id) || asNumber(item.profesor_id || item.id),
    name: fullName || nombre,
    photo: asString(item.foto || item.photo, `https://api.dicebear.com/9.x/identicon/svg?seed=${encodeURIComponent(fullName || nombre)}`),
    department: normalizeText(asString(item.departamento || item.department, 'Academic')),
    yearsExperience: asNumber(item.anios_experiencia || item.yearsExperience, 0),
    didacticScore: asNumber(item.didactica || item.didacticScore || item.promedio, 0),
    averageRating: asNumber(item.promedio || item.averageRating, 0),
    coursesTaught: asArray<string>(item.cursos || item.coursesTaught),
    bio: normalizeText(asString(item.bio, '')),
  }
}

const mapReview = (item: AnyRecord, professorId: string): Review => ({
  id: asString(item.id) || asNumber(item.id),
  professorId,
  rating: asNumber(item.puntaje || item.rating, 0),
  comment: normalizeText(asString(item.comentario || item.comment, '')),
  author: normalizeText(asString(item.autor || item.author, 'Alumno UTEC')),
  createdAt: normalizeText(asString(item.creado_en || item.createdAt, '')),
})

const getCarreras = async (): Promise<Career[]> => {
  const { data } = await ms4.get<AnyRecord | AnyRecord[]>('/carreras')
  const list = Array.isArray(data) ? data : pickArray(data, ['data', 'items', 'carreras'])
  return list.map(mapCareer)
}

const buscarCursos = async (params: { q?: string; carrera_id?: number; pagina?: number; limite?: number }): Promise<{ data: Course[]; total: number; pagina: number; limite: number; paginas: number }> => {
  const { data } = await ms4.get<AnyRecord>('/buscar', { params })
  const list = pickArray(data, ['data', 'items', 'cursos'])
  const pagina = asNumber(data.pagina, params.pagina ?? 1)
  const limite = asNumber(data.limite, params.limite ?? 20)
  const total = asNumber(data.total, list.length)
  const paginas = asNumber(data.paginas, Math.max(1, Math.ceil(total / Math.max(1, limite))))

  return {
    data: list.map(mapCourse),
    total,
    pagina,
    limite,
    paginas,
  }
}

const getResumenCurso = async (cursoId: number): Promise<{ course?: Course; professors: Professor[] }> => {
  const { data } = await ms4.get<AnyRecord>(`/resumen-curso/${cursoId}`)
  const courseSource = (data.curso as AnyRecord | undefined) ?? data
  const profesores = pickArray(data, ['profesores', 'docentes'])
  let mappedProfessors = profesores.map(mapProfessor)

  if (mappedProfessors.length === 0) {
    try {
      const fromMs2 = await profesorCursoService.getProfesoresDeCurso(cursoId)
      mappedProfessors = fromMs2.map((item) =>
        mapProfessor({
          id: item.profesorId,
          profesor_id: item.profesorId,
          nombre: item.nombre,
          apellido: item.apellido,
          promedio: 0,
          didactica: 0,
          cursos: [],
        }),
      )
    } catch {
      mappedProfessors = []
    }
  }

  return {
    course: courseSource ? mapCourse(courseSource) : undefined,
    professors: mappedProfessors,
  }
}

const getPerfilProfesor = async (profesorId: string): Promise<{ professor: Professor; reviews: Review[] }> => {
  const { data } = await ms4.get<AnyRecord>(`/perfil-profesor/${profesorId}`)
  const professorSource = (data.profesor as AnyRecord | undefined) ?? data
  const calificaciones = pickArray(data, ['calificaciones', 'reviews', 'resenas'])

  return {
    professor: mapProfessor(professorSource),
    reviews: calificaciones.map((item) => mapReview(item, profesorId)),
  }
}

export const contentService = {
  buscarCursos,
  getCarreras,
  getPerfilProfesor,
  getResumenCurso,
}
