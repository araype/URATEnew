import { ms3 } from '../http/axiosConfig'

export interface Calificacion {
  id: string
  profesor_curso_id: number
  estudiante_id: string | null
  puntaje: number
  comentario: string | null
  anonimo: boolean
  creado_en: string
  actualizado_en: string | null
}

export interface CalificacionPayload {
  profesor_curso_id: number
  puntaje: number      // 1.0 – 5.0, el backend lo redondea al 0.5 más cercano
  comentario?: string  // máx 500 caracteres
  anonimo?: boolean    // default true
  semestre?: string
}

export interface ResumenProfesor {
  profesor_id: string
  total: number
  promedio: number
  distribucion: Record<number, number>
}

export interface Ms3Health {
  status?: string
  [key: string]: unknown
}

const health = async (): Promise<Ms3Health> => {
  const { data } = await ms3.get<Ms3Health>('/health')
  return data
}

const crear = async (payload: CalificacionPayload): Promise<Calificacion> => {
  const { data } = await ms3.post<Calificacion>('/calificaciones/', payload)
  return data
}

const eliminar = async (id: string): Promise<void> => {
  await ms3.delete(`/calificaciones/${id}`)
}

const listarPorProfesorCurso = async (profesorCursoId: number): Promise<Calificacion[]> => {
  const { data } = await ms3.get<Calificacion[]>(`/calificaciones/profesor-curso/${profesorCursoId}`)
  return data
}

const listarPorEstudiante = async (estudianteId: string): Promise<Calificacion[]> => {
  const { data } = await ms3.get<Calificacion[]>(`/calificaciones/estudiante/${estudianteId}`)
  return data
}

const resumenProfesor = async (profesorId: string): Promise<ResumenProfesor> => {
  const { data } = await ms3.get<ResumenProfesor>(`/calificaciones/resumen/profesor/${profesorId}`)
  return data
}

export const calificacionesService = {
  health,
  crear,
  eliminar,
  listarPorProfesorCurso,
  listarPorEstudiante,
  resumenProfesor,
}
