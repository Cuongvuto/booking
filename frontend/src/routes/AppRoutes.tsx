import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import AdminLayout from '../layouts/AdminLayout';
import DashboardPage from '../pages/admin/DashboardPage';
import MoviesPage from '../pages/admin/movies/MoviesPage';
import TheatersPage from '../pages/admin/theaters/TheatersPage';
import ShowtimesPage from '../pages/admin/showtimes/ShowtimesPage';
import AdminBookingsPage from '../pages/admin/bookings/AdminBookingsPage';
import UsersPage from '../pages/admin/users/UsersPage';
import ChatPage from '../pages/admin/chat/ChatPage';
import AdminCouponsPage from '../pages/admin/bookings/AdminCouponsPage';
import AdminFoodBeveragesPage from '../pages/admin/bookings/AdminFoodBeveragesPage';

import ClientLayout from '../layouts/ClientLayout';
import HomePage from '../pages/client/HomePage';
import MovieDetailPage from '../pages/client/MovieDetailPage';
import BookingPage from '../pages/client/BookingPage';
import MyBookingsPage from '../pages/client/MyBookingsPage';
import TheatersListPage from '../pages/client/TheatersListPage';
import SchedulePage from '../pages/client/SchedulePage';
import TicketPricesPage from '../pages/client/TicketPricesPage';
import ProfilePage from '../pages/client/ProfilePage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Auth routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Admin routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="movies" element={<MoviesPage />} />
        <Route path="theaters" element={<TheatersPage />} />
        <Route path="showtimes" element={<ShowtimesPage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="support" element={<ChatPage />} />
        <Route path="coupons" element={<AdminCouponsPage />} />
        <Route path="food-beverages" element={<AdminFoodBeveragesPage />} />
      </Route>

      {/* Client routes */}
      <Route path="/" element={<ClientLayout />}>
        <Route index element={<HomePage />} />
        <Route path="movies/:id" element={<MovieDetailPage />} />
        <Route path="booking/:showtimeId" element={<BookingPage />} />
        <Route path="my-bookings" element={<MyBookingsPage />} />
        <Route path="theaters" element={<TheatersListPage />} />
        <Route path="schedule" element={<SchedulePage />} />
        <Route path="prices" element={<TicketPricesPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
    </Routes>
  );
}