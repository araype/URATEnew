import { ms2 } from '../http/axiosConfig'
import { normalizeText } from '../../utils/normalizeText'

export interface Curso {
  id: number
  carreraId: number
  carreraNombre?: string
  nombre: string
  codigo: string
  colorHex: string
  imgUrl?: string
  creditos: number
  activo?: boolean
}

export interface CursoPayload {
  carreraId: number
  nombre: string
  codigo: string
  colorHex: string
  creditos: number
}

export interface PaginatedCursos {
  data: Curso[]
  meta: {
    pagina: number
    limite: number
    total: number
    paginas?: number
  }
}

interface Ms2CursoResponse {
  id: number
  carreraId: number
  carreraNombre?: string
  nombre: string
  codigo: string
  colorHex?: string
  imgUrl?: string
  creditos: number
  activo?: boolean
}

interface Ms2PagedCursosResponse {
  data: Ms2CursoResponse[]
  total: number
  pagina: number
  limite: number
  paginas: number
}

const normalizeCurso = (curso: Ms2CursoResponse): Curso => ({
  id: curso.id,
  carreraId: curso.carreraId,
  carreraNombre: normalizeText(curso.carreraNombre ?? ''),
  nombre: normalizeText(curso.nombre),
  codigo: normalizeText(curso.codigo),
  colorHex: curso.colorHex ?? '#64748B',
  imgUrl: curso.imgUrl,
  creditos: curso.creditos,
  activo: curso.activo,
})

export interface CursosQuery {
  pagina?: number
  limite?: number
  q?: string
}

const getCursos = async (query: CursosQuery = {}): Promise<PaginatedCursos> => {
  const { pagina = 1, limite = 10, q } = query
  const params: Record<string, unknown> = { pagina, limite }
  if (q) params.q = q

  const { data } = await ms2.get<Ms2PagedCursosResponse | PaginatedCursos>('/cursos', { params })

  if ('meta' in data) {
    return {
      data: data.data,
      meta: data.meta,
    }
  }

  return {
    data: data.data.map(normalizeCurso),
    meta: {
      total: data.total,
      pagina: data.pagina,
      limite: data.limite,
      paginas: data.paginas,
    },
  }
}

const getCursosByCarrera = async (carreraId: number): Promise<Curso[]> => {
  const { data } = await ms2.get<Ms2CursoResponse[]>(`/carreras/${carreraId}/cursos`)
  return data.map(normalizeCurso)
}

const getCursoById = async (id: number): Promise<Curso> => {
  const { data } = await ms2.get<Ms2CursoResponse>(`/cursos/${id}`)
  return normalizeCurso(data)
}

const createCurso = async (payload: CursoPayload): Promise<Curso> => {
  const { data } = await ms2.post<Curso>('/cursos', payload)
  return data
}

const updateCurso = async (id: number, payload: CursoPayload): Promise<Curso> => {
  const { data } = await ms2.put<Curso>(`/cursos/${id}`, payload)
  return data
}

const deleteCurso = async (id: number): Promise<void> => {
  await ms2.delete(`/cursos/${id}`)
}

export const cursosService = {
  getCursos,
  getCursosByCarrera,
  getCursoById,
  createCurso,
  updateCurso,
  deleteCurso,
}
