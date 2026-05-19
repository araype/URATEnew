import type { NewReview, Review } from '../../types/review'
import { createFallbackReviews, mockReviewsByProfessorId } from '../../mock/reviews'
import { runtimeConfig } from '../../config/runtimeConfig'
import { profesorCursoService } from '../academic/profesorCursoService'
import { calificacionesService } from './calificacionesService'

const toReview = (input: {
  id: string
  profesorId: string
  rating: number
  comment: string
  createdAt: string
}): Review => ({
  id: input.id,
  professorId: input.profesorId,
  rating: input.rating,
  comment: input.comment,
  author: 'Alumno UTEC',
  createdAt: input.createdAt,
})

const getProfessorCourseIds = async (professorId: string): Promise<number[]> => {
  const cursos = await profesorCursoService.getCursosDeProfesor(professorId)
  return cursos.map((curso) => curso.profesorCursoId)
}

const getReviewsByProfessorId = async (professorId: string): Promise<Review[]> => {
  if (runtimeConfig.mockEnabled) {
    const parsedId = Number(professorId)
    if (Number.isNaN(parsedId)) return []
    return mockReviewsByProfessorId[parsedId] ?? createFallbackReviews(parsedId)
  }

  const profesorCursoIds = await getProfessorCourseIds(professorId)
  const calificaciones = await Promise.all(
    profesorCursoIds.map((id) => calificacionesService.listarPorProfesorCurso(id).catch(() => [])),
  )

  return calificaciones
    .flat()
    .map((item) =>
      toReview({
        id: item.id,
        profesorId: professorId,
        rating: item.puntaje,
        comment: item.comentario ?? '',
        createdAt: item.creado_en,
      }),
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

const addReview = async (professorId: string, review: NewReview): Promise<Review> => {
  if (runtimeConfig.mockEnabled) {
    const parsedId = Number(professorId)
    return {
      id: Date.now(),
      professorId: Number.isNaN(parsedId) ? professorId : parsedId,
      rating: review.rating,
      comment: review.comment,
      author: 'Alumno UTEC',
      createdAt: new Date().toISOString().slice(0, 10),
    }
  }

  const profesorCursoIds = await getProfessorCourseIds(professorId)
  const profesorCursoId = profesorCursoIds[0]

  if (!profesorCursoId) {
    throw new Error('No existe asignacion de curso para este profesor.')
  }

  const currentYear = new Date().getFullYear()
  const created = await calificacionesService.crear({
    profesor_curso_id: profesorCursoId,
    puntaje: review.rating,
    comentario: review.comment,
    anonimo: true,
    semestre: `${currentYear}-1`,
  })

  return toReview({
    id: created.id,
    profesorId: professorId,
    rating: created.puntaje,
    comment: created.comentario ?? review.comment,
    createdAt: created.creado_en,
  })
}

export const reviewService = {
  addReview,
  getReviewsByProfessorId,
}
