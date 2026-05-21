import { authService } from '../auth/authService'
import { calificacionesService } from './calificacionesService'
import { profesorCursoService } from '../academic/profesorCursoService'
import { cursosService } from '../academic/cursosService'
import type { MyReview } from '../../types/myReview'

const getMyReviews = async (): Promise<MyReview[]> => {
  const user = authService.getUser()
  if (!user) return []

  let calificaciones
  try {
    calificaciones = await calificacionesService.listarPorEstudiante(String(user.id))
  } catch {
    return []
  }

  if (!calificaciones.length) return []

  const enriched = await Promise.all(
    calificaciones.map(async (cal) => {
      let courseName = 'Curso'
      let professorName = 'Profesor'

      try {
        const pc = await profesorCursoService.getProfesorCursoById(cal.profesor_curso_id)
        try {
          const curso = await cursosService.getCursoById(pc.cursoId)
          courseName = curso.nombre
        } catch {
          /* keep default */
        }
        professorName = `Prof. ${pc.profesorId.slice(0, 8)}`
      } catch {
        /* keep defaults */
      }

      return {
        id: Number(cal.id) || cal.id,
        courseName,
        professor: professorName,
        rating: cal.puntaje,
        comment: cal.comentario ?? '',
        createdAt: cal.creado_en,
      } as MyReview
    }),
  )

  return enriched.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export const myReviewService = {
  getMyReviews,
}
