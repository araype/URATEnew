import type { Course } from '../../types/course'
import { mockCourses } from '../../mock/courses'
import { runtimeConfig } from '../../config/runtimeConfig'
import { profesorCursoService } from './profesorCursoService'
import { cursosService, type Curso } from './cursosService'

const toCourse = (input: Curso, professorsCount: number): Course => ({
  id: input.id,
  careerId: input.carreraId,
  code: input.codigo,
  name: input.nombre,
  description: `${input.nombre} (${input.creditos} creditos).`,
  averageRating: 0,
  reviewsCount: 0,
  professorsCount,
})

const countProfessorsByCourse = async (courseId: number): Promise<number> => {
  try {
    const profesores = await profesorCursoService.getProfesoresDeCurso(courseId)
    return profesores.length
  } catch {
    return 0
  }
}

const mapCoursesWithStats = async (courses: Curso[]): Promise<Course[]> => {
  const enriched = await Promise.all(
    courses.map(async (course) => {
      const professorsCount = await countProfessorsByCourse(course.id)
      return toCourse(course, professorsCount)
    }),
  )

  return enriched
}

const getCourses = async (): Promise<Course[]> => {
  if (runtimeConfig.mockEnabled) {
    return mockCourses
  }

  const response = await cursosService.getCursos({ pagina: 1, limite: 200 })
  return mapCoursesWithStats(response.data)
}

const getCoursesByCareerId = async (careerId: number): Promise<Course[]> => {
  if (runtimeConfig.mockEnabled) {
    return mockCourses.filter((course) => course.careerId === careerId)
  }

  const courses = await cursosService.getCursosByCarrera(careerId)
  return mapCoursesWithStats(courses)
}

const getCourseById = async (id: number): Promise<Course | undefined> => {
  if (runtimeConfig.mockEnabled) {
    return mockCourses.find((course) => course.id === id)
  }

  try {
    const course = await cursosService.getCursoById(id)
    const professorsCount = await countProfessorsByCourse(course.id)
    return toCourse(course, professorsCount)
  } catch {
    return undefined
  }
}

export const courseService = {
  getCourseById,
  getCourses,
  getCoursesByCareerId,
}
