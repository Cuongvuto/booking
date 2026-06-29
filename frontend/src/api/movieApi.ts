import axiosClient from './axiosClient';
import type { Movie, CreateMoviePayload, UpdateMoviePayload, MovieReview } from '../types/movie';

/** GET /movies — fetch all movies */
export const getMovies = async (): Promise<Movie[]> => {
  const res = await axiosClient.get<Movie[]>('/movies');
  return res.data;
};

/** GET /movies/:id */
export const getMovieById = async (id: string): Promise<Movie> => {
  const res = await axiosClient.get<Movie>(`/movies/${id}`);
  return res.data;
};

/** POST /movies — multipart/form-data with poster file */
export const createMovie = async (payload: CreateMoviePayload): Promise<Movie> => {
  const formData = new FormData();
  formData.append('title', payload.title);
  formData.append('description', payload.description);
  formData.append('releaseDate', payload.releaseDate);
  formData.append('duration', String(payload.duration));
  if (payload.trailerUrl) formData.append('trailerUrl', payload.trailerUrl);
  if (payload.isShowing !== undefined) formData.append('isShowing', String(payload.isShowing));
  formData.append('poster', payload.poster);
  if (payload.director) formData.append('director', payload.director);
  if (payload.author) formData.append('author', payload.author);
  if (payload.genre) formData.append('genre', payload.genre);
  if (payload.language) formData.append('language', payload.language);
  if (payload.ratingRestriction) formData.append('ratingRestriction', payload.ratingRestriction);
  if (payload.detailedInfo) formData.append('detailedInfo', payload.detailedInfo);

  const res = await axiosClient.post<Movie>('/movies', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

/** PATCH /movies/:id — multipart/form-data with optional poster file */
export const updateMovie = async (id: string, payload: UpdateMoviePayload): Promise<Movie> => {
  const formData = new FormData();
  if (payload.title !== undefined) formData.append('title', payload.title);
  if (payload.description !== undefined) formData.append('description', payload.description);
  if (payload.releaseDate !== undefined) formData.append('releaseDate', payload.releaseDate);
  if (payload.duration !== undefined) formData.append('duration', String(payload.duration));
  if (payload.trailerUrl !== undefined) formData.append('trailerUrl', payload.trailerUrl);
  if (payload.isShowing !== undefined) formData.append('isShowing', String(payload.isShowing));
  if (payload.poster) formData.append('poster', payload.poster);
  if (payload.director !== undefined) formData.append('director', payload.director);
  if (payload.author !== undefined) formData.append('author', payload.author);
  if (payload.genre !== undefined) formData.append('genre', payload.genre);
  if (payload.language !== undefined) formData.append('language', payload.language);
  if (payload.ratingRestriction !== undefined) formData.append('ratingRestriction', payload.ratingRestriction);
  if (payload.detailedInfo !== undefined) formData.append('detailedInfo', payload.detailedInfo);

  const res = await axiosClient.patch<Movie>(`/movies/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

/** DELETE /movies/:id */
export const deleteMovie = async (id: string): Promise<void> => {
  await axiosClient.delete(`/movies/${id}`);
};

/** GET /movies/:movieId/reviews */
export const getMovieReviews = async (movieId: string): Promise<MovieReview[]> => {
  const res = await axiosClient.get<MovieReview[]>(`/movies/${movieId}/reviews`);
  return res.data;
};

/** POST /movies/:movieId/reviews */
export const createMovieReview = async (
  movieId: string,
  payload: { rating: number; comment: string },
): Promise<MovieReview> => {
  const res = await axiosClient.post<MovieReview>(`/movies/${movieId}/reviews`, payload);
  return res.data;
};

/** DELETE /movies/reviews/:reviewId */
export const deleteMovieReview = async (reviewId: string): Promise<void> => {
  await axiosClient.delete(`/movies/reviews/${reviewId}`);
};
