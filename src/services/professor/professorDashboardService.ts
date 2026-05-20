import { calificacionesService } from '../reviews/calificacionesService'
import { profesorCursoService } from '../academic/profesorCursoService'

export interface ProfessorDashboardStats {
  totalCursos: number
  totalResenas: number
  promedioGeneral: number
  cursosSinResenas: number
}

const getStats = async (profesorId: string): Promise<ProfessorDashboardStats> => {
  const cursos = await profesorCursoService.getCursosDeProfesor(profesorId)

  if (!cursos.length) {
    return { totalCursos: 0, totalResenas: 0, promedioGeneral: 0, cursosSinResenas: 0 }
  }

  const reviewsByCourse = await Promise.all(
    cursos.map((curso) => calificacionesService.listarPorProfesorCurso(curso.profesorCursoId).catch(() => [])),
  )

  const totalResenas = reviewsByCourse.reduce((acc, items) => acc + items.length, 0)
  const cursosSinResenas = reviewsByCourse.filter((items) => items.length === 0).length
  const scores = reviewsByCourse.flat().map((item) => item.puntaje)
  const promedioGeneral = scores.length
    ? scores.reduce((acc, score) => acc + score, 0) / scores.length
    : 0

  return {
    totalCursos: cursos.length,
    totalResenas,
    promedioGeneral,
    cursosSinResenas,
  }
}

export const professorDashboardService = {
  getStats,
}
