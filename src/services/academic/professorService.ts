import type { Professor } from '../../types/professor'
import { mockProfessors, mockProfessorsByCourseId } from '../../mock/professors'
import { runtimeConfig } from '../../config/runtimeConfig'
import { calificacionesService } from '../reviews/calificacionesService'
import { usuariosService } from '../users/usuariosService'
import { profesorCursoService } from './profesorCursoService'

const getAvatarUrl = (seed: string) => `https://api.dicebear.com/9.x/identicon/svg?seed=${encodeURIComponent(seed)}`

const buildProfessor = (input: {
  id: string
  fullName: string
  department: string
  averageRating: number
  coursesTaught: string[]
}): Professor => ({
  id: input.id,
  name: input.fullName,
  photo: getAvatarUrl(input.fullName),
  department: input.department,
  yearsExperience: 0,
  didacticScore: input.averageRating,
  averageRating: input.averageRating,
  coursesTaught: input.coursesTaught,
  bio: `Profesor de ${input.department} en UTEC.`,
})

const getProfessorsByCourseId = async (courseId: number): Promise<Professor[]> => {
  if (runtimeConfig.mockEnabled) {
    const ids = mockProfessorsByCourseId[courseId] ?? []
    return ids
      .map((id) => mockProfessors.find((professor) => professor.id === id))
      .filter((professor): professor is Professor => Boolean(professor))
  }

  const profesores = await profesorCursoService.getProfesoresDeCurso(courseId)

  return profesores.map((item) => {
    const fullName = `${item.nombre} ${item.apellido}`.trim()
    return buildProfessor({
      id: item.profesorId,
      fullName,
      department: 'Academic',
      averageRating: 0,
      coursesTaught: [],
    })
  })
}

const getProfessorById = async (id: string): Promise<Professor | undefined> => {
  if (runtimeConfig.mockEnabled) {
    const parsedId = Number(id)
    if (Number.isNaN(parsedId)) return undefined
    return mockProfessors.find((professor) => professor.id === parsedId)
  }

  try {
    const [user, courses] = await Promise.all([
      usuariosService.getUsuarioById(id),
      profesorCursoService.getCursosDeProfesor(id),
    ])

    let averageRating = 0
    try {
      const resumen = await calificacionesService.resumenProfesor(id)
      averageRating = resumen.promedio ?? 0
    } catch {
      averageRating = 0
    }

    const fullName = `${user.nombre} ${user.apellido}`.trim()
    return buildProfessor({
      id: user.id,
      fullName,
      department: 'Academic',
      averageRating,
      coursesTaught: courses.map((course) => course.nombre),
    })
  } catch {
    return undefined
  }
}

export const professorService = {
  getProfessorById,
  getProfessorsByCourseId,
}
