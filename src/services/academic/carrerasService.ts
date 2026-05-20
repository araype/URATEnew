import { ms2 } from '../http/axiosConfig'

export interface Carrera {
  id: number
  nombre: string
  codigo: string
  activa: boolean
}

interface Ms2CarreraResponse {
  id: number
  nombre: string
  codigo: string
  activo?: boolean
  activa?: boolean
}

export interface CarreraPayload {
  nombre: string
  codigo: string
  activa: boolean
}

const getCarreras = async (): Promise<Carrera[]> => {
  const { data } = await ms2.get<Ms2CarreraResponse[]>('/carreras')
  return data.map((item) => ({
    id: item.id,
    nombre: item.nombre,
    codigo: item.codigo,
    activa: item.activa ?? item.activo ?? true,
  }))
}

const getCarreraById = async (id: number): Promise<Carrera> => {
  const { data } = await ms2.get<Ms2CarreraResponse>(`/carreras/${id}`)
  return {
    id: data.id,
    nombre: data.nombre,
    codigo: data.codigo,
    activa: data.activa ?? data.activo ?? true,
  }
}

const createCarrera = async (payload: CarreraPayload): Promise<Carrera> => {
  const { data } = await ms2.post<Carrera>('/carreras', payload)
  return data
}

const updateCarrera = async (id: number, payload: CarreraPayload): Promise<Carrera> => {
  const { data } = await ms2.put<Carrera>(`/carreras/${id}`, payload)
  return data
}

const deleteCarrera = async (id: number): Promise<void> => {
  await ms2.delete(`/carreras/${id}`)
}

export const carrerasService = {
  getCarreras,
  getCarreraById,
  createCarrera,
  updateCarrera,
  deleteCarrera,
}
