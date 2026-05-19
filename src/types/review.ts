export interface Review {
  id: number | string
  professorId: number | string
  rating: number
  comment: string
  author: string
  createdAt: string
}

export interface NewReview {
  rating: number
  comment: string
}
