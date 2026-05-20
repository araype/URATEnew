export interface Course {
  id: number
  careerId: number
  careerName?: string
  code: string
  name: string
  description: string
  colorHex?: string
  imgUrl?: string
  credits?: number
  active?: boolean
  averageRating: number
  reviewsCount: number
  professorsCount: number
}
