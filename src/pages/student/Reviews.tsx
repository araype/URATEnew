import { useEffect, useState } from 'react'
import { Calendar, MessageSquare } from 'lucide-react'
import Pagination from '../../components/common/Pagination'
import StarRating from '../../components/common/StarRating'
import ErrorAlert from '../../components/common/ErrorAlert'
import { myReviewService } from '../../services/reviews/myReviewService'
import type { MyReview } from '../../types/myReview'

const ITEMS_PER_PAGE = 4

function Reviews() {
  const [reviews, setReviews] = useState<MyReview[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        setError(null)
        setReviews(await myReviewService.getMyReviews())
      } catch {
        setError('No se pudieron cargar tus reseñas.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const totalPages = Math.max(1, Math.ceil(reviews.length / ITEMS_PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * ITEMS_PER_PAGE
  const pagedReviews = reviews.slice(start, start + ITEMS_PER_PAGE)

  return (
    <div className="space-y-8 animate-review-enter">
      <header>
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 border border-primary/20 mb-3">
          <MessageSquare className="h-3 w-3 text-primary" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
            Gestion de Contenido
          </span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground font-display">
          Mis Reseñas
        </h1>
        <p className="mt-2 text-secondary font-medium">
          Historial de tus calificaciones y comentarios.
        </p>
      </header>

      {error && <ErrorAlert title="Error" detail={error} />}

      <section className="glass-panel rounded-[2rem] p-6 border border-card-border shadow-2xl">
        {loading ? (
          <p className="text-center text-secondary py-8">Cargando reseñas...</p>
        ) : reviews.length === 0 ? (
          <p className="text-center text-secondary py-8">Aún no has escrito ninguna reseña.</p>
        ) : (
          <div className="space-y-4">
            {pagedReviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-card-border bg-foreground/[0.03] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-foreground">{review.courseName}</h2>
                    <p className="text-sm text-secondary">Profesor: {review.professor}</p>
                  </div>
                  <StarRating rating={review.rating} readOnly size="sm" />
                </div>

                <p className="mt-3 text-sm text-foreground/90">"{review.comment}"</p>

                <div className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary/70">
                  <Calendar className="h-3.5 w-3.5" />
                  {review.createdAt}
                </div>
              </article>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <Pagination
            currentPage={safePage}
            onPageChange={setPage}
            totalItems={reviews.length}
            totalPages={totalPages}
          />
        )}
      </section>
    </div>
  )
}

export default Reviews
