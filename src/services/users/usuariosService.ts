import { ms1 } from '../http/axiosConfig'
import axios from 'axios'
import { runtimeConfig } from '../../config/runtimeConfig'

export type BackendRol = 'ADMIN' | 'PROFESOR' | 'ESTUDIANTE'

export interface Usuario {
  id: string
  nombre: string
  apellido: string
  correo: string
  rol: BackendRol
}

export interface CreateUsuarioPayload {
  nombre: string
  apellido: string
  correo: string
  password: string
  rol: BackendRol
}

export interface UpdateUsuarioPayload {
  nombre?: string
  apellido?: string
  correo?: string
  password?: string
  rol?: BackendRol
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

interface UsuariosListResponse {
  data?: Usuario[]
  usuarios?: Usuario[]
  items?: Usuario[]
}

const normalizeUsuariosList = (payload: Usuario[] | UsuariosListResponse): Usuario[] => {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload.data)) return payload.data
  if (Array.isArray(payload.usuarios)) return payload.usuarios
  if (Array.isArray(payload.items)) return payload.items
  return []
}

const getUsuarios = async (): Promise<Usuario[]> => {
  const { data } = await ms1.get<Usuario[] | UsuariosListResponse>('/usuarios', {
    params: { pagina: 1, limite: 200 },
  })
  return normalizeUsuariosList(data)
}

const getUsuarioById = async (id: string): Promise<Usuario> => {
  const { data } = await ms1.get<Usuario>(`/usuarios/${id}`)
  return data
}

const getUsuarioByIdWithProfessorToken = async (id: string): Promise<Usuario> => {
  const token = await getElevatedToken()

  try {
    const { data } = await ms1.get<Usuario>(`/usuarios/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    return data
  } catch {
    const refreshedToken = await getElevatedToken(true)
    const { data } = await ms1.get<Usuario>(`/usuarios/${id}`, {
      headers: { Authorization: `Bearer ${refreshedToken}` },
    })
    return data
  }
}

const createUsuario = async (payload: CreateUsuarioPayload): Promise<Usuario> => {
  const { data } = await ms1.post<Usuario>('/usuarios', payload)
  return data
}

const updateUsuario = async (id: string, payload: UpdateUsuarioPayload): Promise<Usuario> => {
  const { data } = await ms1.put<Usuario>(`/usuarios/${id}`, payload)
  return data
}

const deleteUsuario = async (id: string): Promise<void> => {
  await ms1.delete(`/usuarios/${id}`)
}

const changeRol = async (id: string, rol: BackendRol): Promise<Usuario> => {
  const { data } = await ms1.put<Usuario>(`/usuarios/${id}`, { rol })
  return data
}

export const usuariosService = {
  getUsuarios,
  getUsuarioById,
  getUsuarioByIdWithProfessorToken,
  createUsuario,
  updateUsuario,
  deleteUsuario,
  changeRol,
}
