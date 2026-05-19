import type { Career } from '../../types/career'
import { mockCareers } from '../../mock/careers'
import { runtimeConfig } from '../../config/runtimeConfig'
import { carrerasService } from './carrerasService'
import { cursosService } from './cursosService'

const toCareer = (input: { id: number; codigo: string; nombre: string }, coursesCount: number): Career => ({
  id: input.id,
  code: input.codigo,
  name: input.nombre,
  description: `Ruta academica de ${input.nombre}.`,
  coursesCount,
})

const getCareers = async (): Promise<Career[]> => {
  if (runtimeConfig.mockEnabled) {
    return mockCareers
  }

  const carreras = await carrerasService.getCarreras()
  const counts = await Promise.all(
    carreras.map(async (career) => {
      const cursos = await cursosService.getCursosByCarrera(career.id)
      return { careerId: career.id, count: cursos.length }
    }),
  )

  const countMap = new Map(counts.map((item) => [item.careerId, item.count]))
  return carreras.map((career) => toCareer(career, countMap.get(career.id) ?? 0))
}

const getCareerById = async (id: number): Promise<Career | undefined> => {
  if (runtimeConfig.mockEnabled) {
    return mockCareers.find((career) => career.id === id)
  }

  try {
    const [career, courses] = await Promise.all([
      carrerasService.getCarreraById(id),
      cursosService.getCursosByCarrera(id),
    ])

    return toCareer(career, courses.length)
  } catch {
    return undefined
  }
}

export const careerService = {
  getCareerById,
  getCareers,
}
