import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMovies, getMovieById, createMovie, updateMovie, deleteMovie, getMovieReviews, createMovieReview, deleteMovieReview } from '../../../api/movieApi';
import type { CreateMoviePayload, UpdateMoviePayload } from '../../../types/movie';

export const MOVIES_QUERY_KEY = ['movies'];

/** Fetch all movies */
export function useMovies() {
  return useQuery({
    queryKey: MOVIES_QUERY_KEY,
    queryFn: getMovies,
  });
}

/** Fetch single movie detail */
export function useMovie(id: string) {
  return useQuery({
    queryKey: ['movies', id],
    queryFn: () => getMovieById(id),
    enabled: !!id,
  });
}

/** Create a new movie */
export function useCreateMovie() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMoviePayload) => createMovie(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MOVIES_QUERY_KEY });
    },
  });
}

/** Update a movie */
export function useUpdateMovie() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateMoviePayload }) => updateMovie(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: MOVIES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['movies', variables.id] });
    },
  });
}

/** Delete a movie */
export function useDeleteMovie() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteMovie(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MOVIES_QUERY_KEY });
    },
  });
}

/** Fetch movie reviews */
export function useMovieReviews(movieId: string) {
  return useQuery({
    queryKey: ['movies', movieId, 'reviews'],
    queryFn: () => getMovieReviews(movieId),
    enabled: !!movieId,
  });
}

/** Create a movie review */
export function useCreateMovieReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ movieId, payload }: { movieId: string; payload: { rating: number; comment: string } }) =>
      createMovieReview(movieId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['movies', variables.movieId, 'reviews'] });
      queryClient.invalidateQueries({ queryKey: ['movies', variables.movieId] });
      queryClient.invalidateQueries({ queryKey: MOVIES_QUERY_KEY });
    },
  });
}

/** Delete a movie review */
export function useDeleteMovieReview(movieId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reviewId: string) => deleteMovieReview(reviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movies', movieId, 'reviews'] });
      queryClient.invalidateQueries({ queryKey: ['movies', movieId] });
      queryClient.invalidateQueries({ queryKey: MOVIES_QUERY_KEY });
    },
  });
}
