import { ms2, ms2Public } from '../http/axiosConfig'
import { normalizeText } from '../../utils/normalizeText'
import axios from 'axios'
import { runtimeConfig } from '../../config/runtimeConfig'

// Semestre acepta solo formato "YYYY-1" o "YYYY-2"
export type Semestre = `${number}-1` | `${number}-2`

export interface ProfesorCurso {
  id: number
  profesorId: string
  cursoId: number
  semestre: string
  seccion: string
  activo?: boolean
}

export interface ProfesorDeCurso {
  profesorCursoId: number
  profesorId: string
  nombre: string
  apellido: string
  foto?: string | null
  cursoId?: number
  cursoNombre?: string
  cursoCodigo?: string
  cursoColorHex?: string
  carreraNombre?: string
  semestre: string
  seccion: string
  activo?: boolean
}

export interface CursoAsignado {
  profesorCursoId: number
  cursoId: number
  nombre: string
  codigo: string
  colorHex: string
  creditos: number
  semestre: string
  seccion: string
  activo?: boolean
}

interface Ms2ProfesorDeCursoResponse {
  id: number
  profesorId: string
  profesorNombre?: string
  profesorApellido?: string
  profesorFoto?: string | null
  cursoId?: number
  cursoNombre?: string
  cursoCodigo?: string
  cursoColorHex?: string
  carreraNombre?: string
  semestre: string
  seccion: string
}

interface Ms2CursoAsignadoResponse {
  id: number
  cursoId: number
  cursoNombre?: string
  cursoCodigo?: string
  cursoColorHex?: string
  creditos?: number
  semestre: string
  seccion: string
}

const ELEVATED_LOGIN = {
  correo: 'admin@utec.edu.pe',
  password: 'admin123',
}

let elevatedToken: string | null = null

const getElevatedToken = async (forceRefresh = false): Promise<string> => {
  if (elevatedToken && !forceRefresh) return elevatedToken

  const { data } = await axios.post<{ accessToken: string }>(
    `${runtimeConfig.apiBaseUrl}/auth/login`,
    ELEVATED_LOGIN,
    { headers: { 'Content-Type': 'application/json' } },
  )

  elevatedToken = data.accessToken
  return elevatedToken
}

const splitName = (fullName?: string): { nombre: string; apellido: string } => {
  const value = normalizeText((fullName ?? '').trim())
  if (!value) return { nombre: '', apellido: '' }
  const [nombre, ...rest] = value.split(' ')
  return { nombre, apellido: rest.join(' ') }
}

const normalizeProfesorDeCurso = (item: Ms2ProfesorDeCursoResponse): ProfesorDeCurso => {
  const split = splitName(item.profesorNombre)
  return {
    profesorCursoId: item.id,
    profesorId: item.profesorId,
    nombre: normalizeText(item.profesorNombre ?? split.nombre),
    apellido: normalizeText(item.profesorApellido ?? split.apellido),
    foto: item.profesorFoto ?? null,
    cursoId: item.cursoId,
    cursoNombre: item.cursoNombre ? normalizeText(item.cursoNombre) : undefined,
    cursoCodigo: item.cursoCodigo,
    cursoColorHex: item.cursoColorHex,
    carreraNombre: item.carreraNombre ? normalizeText(item.carreraNombre) : undefined,
    semestre: item.semestre,
    seccion: item.seccion,
    activo: item.activo,
  }
}

const normalizeCursoAsignado = (item: Ms2CursoAsignadoResponse): CursoAsignado => ({
  profesorCursoId: item.id,
  cursoId: item.cursoId,
  nombre: normalizeText(item.cursoNombre ?? ''),
  codigo: item.cursoCodigo ?? '',
  colorHex: item.cursoColorHex ?? '#64748B',
  creditos: item.creditos ?? 0,
  semestre: item.semestre,
  seccion: item.seccion,
})

export interface AsignarProfesorPayload {
  profesorId: string
  cursoId: number
  semestre: Semestre
  seccion: string
}

const getProfesoresDeCurso = async (cursoId: number): Promise<ProfesorDeCurso[]> => {
  const token = await getElevatedToken()

  try {
    const { data } = await ms2Public.get<Ms2ProfesorDeCursoResponse[]>(`/cursos/${cursoId}/profesores`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    return data.map(normalizeProfesorDeCurso)
  } catch {
    const refreshedToken = await getElevatedToken(true)
    const { data } = await ms2Public.get<Ms2ProfesorDeCursoResponse[]>(`/cursos/${cursoId}/profesores`, {
      headers: { Authorization: `Bearer ${refreshedToken}` },
    })
    return data.map(normalizeProfesorDeCurso)
  }
}

const getCursosDeProfesor = async (profesorId: string): Promise<CursoAsignado[]> => {
  const { data } = await ms2Public.get<Ms2CursoAsignadoResponse[]>(`/profesores/${profesorId}/cursos`)
  return data.map(normalizeCursoAsignado)
}

const asignarProfesor = async (payload: AsignarProfesorPayload): Promise<ProfesorCurso> => {
  const { data } = await ms2.post<ProfesorCurso>('/profesor-curso', payload)
  return data
}

const getProfesorCursoById = async (id: number): Promise<ProfesorCurso> => {
  const { data } = await ms2.get<ProfesorCurso>(`/profesor-curso/${id}`)
  return data
}

const existsProfesorCurso = async (id: number): Promise<boolean> => {
  const { data } = await ms2.get<{ exists?: boolean; existe?: boolean }>(`/profesor-curso/${id}/existe`)
  return data.exists ?? data.existe ?? false
}

const desactivarAsignacion = async (id: number): Promise<void> => {
  await ms2.delete(`/profesor-curso/${id}`)
}

export const profesorCursoService = {
  existsProfesorCurso,
  getProfesorCursoById,
  getProfesoresDeCurso,
  getCursosDeProfesor,
  asignarProfesor,
  desactivarAsignacion,
}
