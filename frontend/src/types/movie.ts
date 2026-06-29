export interface Movie {
  id: string;
  title: string;
  description: string;
  posterUrl: string;
  trailerUrl?: string;
  releaseDate: string;
  duration: number;
  isShowing: boolean;
  director?: string;
  author?: string;
  genre?: string;
  language?: string;
  ratingRestriction?: string;
  detailedInfo?: string;
  createdAt: string;
  updatedAt: string;
  averageRating?: number;
  totalReviews?: number;
}

export interface CreateMoviePayload {
  title: string;
  description: string;
  trailerUrl?: string;
  releaseDate: string;
  duration: number;
  isShowing?: boolean;
  poster: File;
  director?: string;
  author?: string;
  genre?: string;
  language?: string;
  ratingRestriction?: string;
  detailedInfo?: string;
}

export interface UpdateMoviePayload {
  title?: string;
  description?: string;
  trailerUrl?: string;
  releaseDate?: string;
  duration?: number;
  isShowing?: boolean;
  poster?: File;
  director?: string;
  author?: string;
  genre?: string;
  language?: string;
  ratingRestriction?: string;
  detailedInfo?: string;
}

export interface MovieReview {
  id: string;
  rating: number;
  comment: string;
  user: {
    id: string;
    email: string;
    avatar_url?: string;
  };
  createdAt: string;
  updatedAt: string;
}
