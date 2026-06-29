# 🎬 Movie Ticket Booking System

A modern, full-stack Movie Ticket Booking application built with a **NestJS** backend and a **React (Vite) + Tailwind CSS** frontend. The system manages movies, rooms, showtimes, user accounts, and seat bookings.

---

## 📌 Features

- **User Authentication**: Secure JWT-based registration, login, and role-based authorization (`Client`, `Staff`, `Admin`).
- **Movie Catalog & Search/Filters**: Browse active movies, search by title, filter by dynamic genres parsed from database metadata, and sort listings alphabetically or by highest audience ratings.
- **Audience Reviews & Star Ratings**: Interactive 5-star audience review submissions with aggregate rating calculations automatically displayed on movie catalog cards.
- **Showtime & Room Scheduling**: Conflict-free movie scheduling grouped by theater branch with base pricing configurations.
- **Real-Time Seating Map Sync**: Socket.IO-driven seating maps syncing seat holds, confirms, cancels, and expirations across all active booking grids.
- **Transactional Bookings**: Safe seat locking (10 minutes countdown timer), simulated checkout screens, and dotted receipt ticket cards with automated browser print systems and barcode designs.
- **Admin Analytics Dashboard**: Dynamic statistics panels and SVG-generated interactive line/area charts visualizing weekly revenue, filterable by date range, theater branch, and movie titles.
- **Support Chat**: Socket.IO messaging chat rooms connecting active clients with support agents/admins, including live session restoration and dual end-chat actions.
- **Premium Cinematic UI**: Global setup of `Plus Jakarta Sans` font family, modern frosted glass layout components, subtle violet radial gradient overlays, custom scrollbar styling, and glowing active borders.

---

## 🛠️ Tech Stack

### Backend
- **Framework**: NestJS (v11)
- **Language**: TypeScript
- **Database ORM**: TypeORM
- **Database**: PostgreSQL
- **Security**: Passport.js (JWT Strategy), bcrypt password hashing
- **File Uploads**: Cloudinary integration for movie posters and user avatars
- **Real-time**: Socket.IO + NestJS WebSockets gateway modules

### Frontend
- **Framework**: React (v19) + Vite (v8)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (v4)
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query v5) + Axios
- **Form Handling**: React Hook Form + Zod
- **Icons & SVG Rendering**: Lucide React, React Toastify, custom SVG analytical charts
- **Real-time**: Socket.IO Client integrations

---

## 🗂️ Cấu Trúc Thư Mục Dự Án (Project Directory Structure)

```text
Booking/
├── README.md                             # Tài liệu tổng quan dự án
│
├── backend/                              # 🟦 Ứng dụng Backend (NestJS)
│   ├── .env                              # Biến môi trường (DB, JWT, Cloudinary) - KHÔNG commit
│   ├── .gitignore                        # Bỏ qua node_modules, dist, .env khi git
│   ├── .prettierrc                       # Cấu hình định dạng code Prettier
│   ├── eslint.config.mjs                 # Cấu hình ESLint cho TypeScript
│   ├── nest-cli.json                     # Cấu hình NestJS CLI (entrypoint, compiler)
│   ├── package.json                      # Danh sách dependencies và npm scripts
│   ├── tsconfig.json                     # Cấu hình TypeScript chính
│   ├── tsconfig.build.json               # Cấu hình TypeScript cho bản build production
│   │
│   ├── dist/                             # Thư mục output sau khi build (tự động tạo)
│   │
│   ├── test/                             # Kiểm thử End-to-End (E2E)
│   │   ├── app.e2e-spec.ts               # Test E2E cho toàn bộ ứng dụng
│   │   └── jest-e2e.json                 # Cấu hình Jest cho bộ test E2E
│   │
│   └── src/                              # 📁 Toàn bộ source code backend
│       ├── main.ts                       # Điểm khởi động ứng dụng NestJS (bootstrap)
│       ├── app.module.ts                 # Module gốc - khai báo tất cả feature modules
│       ├── app.controller.ts             # Controller gốc (route kiểm tra health check)
│       ├── app.controller.spec.ts        # Unit test cho app.controller
│       ├── app.service.ts                # Service gốc
│       │
│       ├── config/                       # ⚙️ Cấu hình ứng dụng tập trung
│       │   └── configuration.ts          # Factory function đọc .env và export config object
│       │                                 # (database, jwt, cloudinary, port)
│       │
│       ├── database/                     # 🗄️ Cấu hình kết nối & migration database
│       │   ├── data-source.ts            # DataSource cho TypeORM CLI (dùng khi chạy migration)
│       │   └── migrations/               # Thư mục chứa các file migration (hiện đang trống)
│       │
│       ├── common/                       # 🔧 Các tiện ích dùng chung toàn ứng dụng
│       │   ├── decorators/               # Custom NestJS decorators
│       │   │   └── roles.decorator.ts    # Decorator @Roles() để đánh dấu quyền truy cập route
│       │   └── guards/                   # Guards bảo vệ route
│       │       ├── jwt-auth.guard.ts     # Guard xác thực JWT token (extend AuthGuard('jwt'))
│       │       └── roles.guard.ts        # Guard kiểm tra role của user (Client/Staff/Admin)
│       │
│       └── modules/                      # 📦 Các Feature Modules (nghiệp vụ chính)
│           │
│           ├── auth/                     # 🔐 Module Xác Thực (Authentication)
│           │   ├── auth.module.ts        # Khai báo module, import JwtModule, PassportModule
│           │   ├── auth.controller.ts    # Route: POST /auth/login, POST /auth/register
│           │   ├── auth.service.ts       # Logic: validate user, hash password, ký JWT token
│           │   ├── dto/
│           │   │   └── auth.dto.ts       # DTO: LoginDto (email, password), RegisterDto
│           │   └── strategies/
│           │       └── jwt.strategy.ts   # Passport JWT Strategy - giải mã và validate JWT payload
│           │
│           ├── users/                    # 👤 Module Người Dùng (User Management)
│           │   ├── users.module.ts       # Khai báo module, export UsersService cho AuthModule
│           │   ├── users.controller.ts   # Route: GET /users, GET /users/:id, PATCH, DELETE
│           │   ├── users.service.ts      # Logic CRUD user, tìm user theo email
│           │   ├── dto/
│           │   │   ├── create-user.dto.ts   # DTO tạo user mới
│           │   │   └── update-user.dto.ts   # DTO cập nhật thông tin user (PartialType)
│           │   └── entities/
│           │       └── user.entity.ts    # Entity User: id(uuid), email, password, role, avatar_url
│           │
│           ├── movies/                   # 🎬 Module Phim (Movie Catalog)
│           │   ├── movies.module.ts      # Khai báo module, import MediaModule
│           │   ├── movies.controller.ts  # Route: GET /movies, POST, PATCH /:id, DELETE /:id
│           │   ├── movies.service.ts     # Logic CRUD phim, tích hợp upload poster lên Cloudinary
│           │   ├── dto/
│           │   │   ├── create-movie.dto.ts  # DTO tạo phim: title, duration, releaseDate, status
│           │   │   └── update-movie.dto.ts  # DTO cập nhật phim (PartialType của CreateMovieDto)
│           │   └── entities/
│           │       ├── movie.entity.ts   # Entity Movie: id, title, duration, poster_url,
│           │       │                     # status, release_date, reviews relationships
│           │       └── movie-review.entity.ts # Entity MovieReview: lưu trữ rating 1-5 sao và bình luận
│           │
│           ├── theaters/                 # 🏛️ Module Rạp Chiếu Phim (Theater Management)
│           │   ├── theaters.module.ts    # Khai báo module
│           │   ├── theaters.controller.ts# Route quản lý rạp (đang phát triển)
│           │   ├── theaters.service.ts   # Logic nghiệp vụ rạp
│           │   └── entities/
│           │       ├── theater.entity.ts # Entity Theater: id, name, địa chỉ, danh sách phòng
│           │       └── room.entity.ts    # Entity Room (phòng chiếu): id, name, sức chứa, theater
│           │
│           ├── showtimes/                # 🕐 Module Lịch Chiếu (Showtime Scheduling)
│           │   ├── showtimes.module.ts   # Khai báo module
│           │   ├── showtimes.controller.ts # Route: GET /showtimes, POST, PATCH /:id, DELETE /:id
│           │   ├── showtimes.service.ts  # Logic tạo/cập nhật lịch chiếu
│           │   ├── dto/
│           │   │   ├── create-showtime.dto.ts  # DTO tạo lịch chiếu
│           │   │   └── update-showtime.dto.ts  # DTO cập nhật lịch chiếu
│           │   └── entities/
│           │       ├── showtime.entity.ts# Entity Showtime: id, movie, room, start_time,
│           │       │                     # end_time, base_price
│           │       └── room.entity.ts    # Entity Room dùng trong showtimes context
│           │
│           ├── bookings/                 # 🎟️ Module Đặt Vé (Booking System)
│           │   ├── bookings.module.ts    # Khai báo module, import @nestjs/schedule
│           │   ├── bookings.controller.ts# Route: POST /bookings, GET /bookings/:id
│           │   ├── bookings.service.ts   # Logic đặt ghế, giữ ghế, xác nhận/huỷ đặt vé
│           │   ├── booking.gateway.ts    # Gateway WebSocket truyền tải trạng thái ghế thời gian thực
│           │   ├── dto/
│           │   │   ├── create-booking.dto.ts   # DTO tạo booking
│           │   │   └── update-booking.dto.ts   # DTO cập nhật booking
│           │   └── entities/
│           │       ├── booking.entity.ts       # Entity Booking: id(uuid), user, showtime,
│           │       │                           # total_price, status, showtime_seats relations
│           │       ├── seat.entity.ts          # Entity Seat: id, seat_number, type, room
│           │       └── showtime-seat.entity.ts # Entity ShowtimeSeat: trạng thái ghế theo
│           │                                   # từng suất chiếu (available/holding/booked),
│           │                                   # hold_expires_at, booking relation
│           │
│           ├── chat/                     # 💬 Module Chat Hỗ Trợ (Real-time Chat)
│           │   ├── chat.module.ts        # Khai báo module, cấu hình WebSocket Gateway
│           │   ├── chat.controller.ts    # Route REST: quản lý chat rooms
│           │   ├── chat.service.ts       # Logic tạo phòng chat, lưu tin nhắn, phân công staff
│           │   ├── dto/
│           │   │   ├── create-chat.dto.ts      # DTO tạo phòng chat
│           │   │   └── update-chat.dto.ts      # DTO cập nhật chat
│           │   └── entities/
│           │       ├── chat-room.entity.ts     # Entity ChatRoom: id(uuid), status, client,
│           │       │                           # created_at, updated_at
│           │       ├── message.entity.ts       # Entity Message: id, content, chatRoom,
│           │       │                           # sender, created_at
│           │       └── chat.entity.ts          # Entity Chat base
│           │
│           └── media/                    # 📸 Module Upload Media (Cloudinary)
│               ├── media.module.ts       # Khai báo module, cấu hình Cloudinary provider
│               ├── media.service.ts      # Logic upload file lên Cloudinary, xoá ảnh cũ
│               └── cloudinary.provider.ts # Provider khởi tạo Cloudinary SDK với credentials
│
│
└── frontend/                             # 🟩 Ứng dụng Frontend (React + Vite + Tailwind)
    ├── .gitignore                        # Bỏ qua node_modules, dist khi git
    ├── index.html                        # File HTML gốc, mount React vào #root
    ├── package.json                      # Dependencies và npm scripts
    ├── eslint.config.js                  # Cấu hình ESLint cho React/TypeScript
    ├── vite.config.ts                    # Cấu hình Vite (plugins, server port, alias)
    ├── tsconfig.json                     # Cấu hình TypeScript tổng (references)
    ├── tsconfig.app.json                 # Cấu hình TypeScript cho source app
    ├── tsconfig.node.json                # Cấu hình TypeScript cho Vite config file
    │
    ├── public/                           # Assets tĩnh public (favicon, robots.txt...)
    │
    └── src/                              # 📁 Toàn bộ source code frontend
        ├── main.tsx                      # Điểm khởi động React: mount <App /> vào DOM,
        │                                 # bọc QueryClientProvider, BrowserRouter, ToastContainer
        ├── App.tsx                       # Component gốc: render <AppRoutes />
        ├── App.css                       # Styles dành riêng cho App component
        ├── index.css                     # CSS global: import Tailwind directives
        │
        ├── api/                          # 🌐 Lớp giao tiếp với Backend API
        │   ├── axiosClient.ts            # Cấu hình Axios instance: baseURL, interceptors
        │   │                             # (tự động đính kèm JWT token vào header)
        │   └── movieApi.ts               # Các hàm gọi API phim: getMovies, createMovie,
        │                                 # updateMovie, deleteMovie, uploadPoster
        │
        ├── features/                     # 🧩 Feature-based modules (tách theo tính năng)
        │   │
        │   ├── auth/                     # 🔐 Feature: Xác Thực
        │   │   └── components/
        │   │       ├── LoginForm.tsx     # Form đăng nhập (React Hook Form + Zod validation,
        │   │       │                     # gọi auth API, lưu token vào Zustand store)
        │   │       └── RegisterForm.tsx  # Form đăng ký tài khoản mới
        │   │
        │   ├── movies/                   # 🎬 Feature: Quản Lý Phim (Admin)
        │   │   ├── components/
        │   │   │   ├── MovieTable.tsx    # Bảng hiển thị danh sách phim với actions
        │   │   │   │                     # (edit, delete, xem poster)
        │   │   │   └── AddMovieModal.tsx # Modal form thêm/sửa phim (upload poster,
        │   │   │                         # chọn trạng thái, ngày khởi chiếu)
        │   │   └── hooks/
        │   │       └── useMovieQueries.ts# Custom hooks TanStack Query:
        │   │                             # useMovies (list), useCreateMovie,
        │   │                             # useUpdateMovie, useDeleteMovie
        │   │
        │   └── booking/                  # 🎟️ Feature: Đặt Vé (đang phát triển)
        │       (empty - planned)
        │
        ├── pages/                        # 📄 Các trang (route entrypoints)
        │   │
        │   ├── auth/                     # Trang xác thực
        │   │   ├── LoginPage.tsx         # Trang đăng nhập - render LoginForm trong AuthLayout
        │   │   └── RegisterPage.tsx      # Trang đăng ký - render RegisterForm trong AuthLayout
        │   │
        │   └── admin/                    # Trang quản trị (yêu cầu role Admin)
        │       ├── DashboardPage.tsx     # Trang Dashboard tổng quan (thống kê, charts)
        │       └── movies/
        │           └── MoviesPage.tsx    # Trang quản lý phim: kết hợp MovieTable
        │                                 # + AddMovieModal + useMovieQueries
        │
        ├── layouts/                      # 🏗️ Layout wrappers cho từng nhóm trang
        │   ├── AdminLayout.tsx           # Layout Admin: sidebar navigation, header,
        │   │                             # bảo vệ route (redirect nếu chưa login)
        │   └── AuthLayout.tsx            # Layout Auth: căn giữa form, background đẹp
        │
        ├── routes/                       # 🗺️ Cấu hình điều hướng (React Router)
        │   └── AppRoutes.tsx             # Định nghĩa tất cả routes:
        │                                 # /login, /register, /admin/*, /admin/dashboard,
        │                                 # /admin/movies, /
        │
        ├── store/                        # 🗃️ Global State Management (Zustand)
        │   └── useAuthStore.ts           # Store xác thực: lưu user info, token,
        │                                 # actions: setUser, logout, isAuthenticated
        │
        ├── types/                        # 📐 TypeScript type & interface definitions
        │   └── movie.ts                  # Interface Movie: id, title, duration, poster_url,
        │                                 # status, release_date, cloudinary_id
        │
        ├── hooks/                        # 🪝 Custom React hooks dùng chung (đang mở rộng)
        │   (empty - global hooks planned)
        │
        ├── config/                       # ⚙️ Cấu hình & hằng số toàn app (đang mở rộng)
        │   (empty - constants planned)
        │
        ├── utils/                        # 🔧 Hàm tiện ích dùng chung (đang mở rộng)
        │   (empty - helpers planned)
        │
        └── assets/                       # 🖼️ Static assets (hình ảnh, fonts nội bộ)
```

---

## 📊 Database Schema & Relationships

The database schema is managed via TypeORM and PostgreSQL. The entities and their relations are illustrated below:

```mermaid
erDiagram
    users {
        uuid id PK
        string email UK
        string password
        enum role
        string avatar_url
        timestamp created_at
        timestamp updated_at
    }

    movies {
        int id PK
        string title
        int duration
        string poster_url
        string cloudinary_id
        enum status
        timestamp release_date
        timestamp created_at
        timestamp updated_at
    }

    movie_reviews {
        uuid id PK
        int rating
        text comment
        int movie_id FK
        uuid user_id FK
        timestamp created_at
        timestamp updated_at
    }

    rooms {
        int id PK
        string name
    }

    seats {
        int id PK
        string seat_number
        enum type
        int room_id FK
    }

    showtimes {
        int id PK
        int movie_id FK
        int room_id FK
        timestamp start_time
        timestamp end_time
        int base_price
    }

    showtime_seats {
        uuid id PK
        int showtime_id FK
        int seat_id FK
        enum status
        timestamp hold_expires_at
        uuid booking_id FK
    }

    bookings {
        uuid id PK
        uuid user_id FK
        int showtime_id FK
        int total_price
        enum status
        timestamp created_at
    }

    chat_rooms {
        uuid id PK
        enum status
        uuid client_id FK
        timestamp created_at
        timestamp updated_at
    }

    messages {
        int id PK
        text content
        uuid chat_room_id FK
        uuid sender_id FK
        timestamp created_at
    }

    users ||--o{ bookings : "places"
    users ||--o{ chat_rooms : "owns"
    users ||--o{ messages : "sends"
    users ||--o{ movie_reviews : "writes"
    movies ||--o{ showtimes : "has"
    movies ||--o{ movie_reviews : "has"
    rooms ||--o{ showtimes : "hosts"
    rooms ||--o{ seats : "contains"
    showtimes ||--o{ showtime_seats : "allocates"
    seats ||--o{ showtime_seats : "referenced_in"
    showtimes ||--o{ bookings : "booked_for"
    bookings ||--o{ showtime_seats : "holds"
    chat_rooms ||--o{ messages : "contains"
```

---

## 🔐 Phân Quyền Người Dùng (Role-Based Access Control)

| Role     | Mô tả                                              | Quyền truy cập                          |
|----------|----------------------------------------------------|-----------------------------------------|
| `Client` | Người dùng thông thường                            | Xem phim, đặt vé, chat hỗ trợ          |
| `Staff`  | Nhân viên rạp                                     | Quản lý lịch chiếu, xử lý chat hỗ trợ |
| `Admin`  | Quản trị viên hệ thống                            | Toàn quyền: quản lý phim, user, rạp    |

---

## 🚀 Getting Started

Follow the instructions below to run the backend and frontend services locally.

### Prerequisites
- Node.js (v18 or higher recommended)
- PostgreSQL database instance
- Cloudinary account (optional, for image upload features)

---

### 📡 1. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables. Create a `.env` file in the `backend/` directory:
   ```env
   PORT=3000

   # Database Configurations
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=your_postgres_password
   DB_DATABASE=booking

   # JWT Config
   JWT_SECRET=your_super_secret_key
   JWT_EXPIRES_IN=1d

   # Cloudinary Config (optional)
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

4. Run the project in development mode:
   ```bash
   npm run start:dev
   ```
   *The API will be available at `http://localhost:3000`.*

5. Database migrations (if required):
   ```bash
   # Generate migration
   npm run migration:generate

   # Run migrations
   npm run migration:run
   ```

---

### 💻 2. Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the Vite development server:
   ```bash
   npm run dev
   ```
   *The application will be accessible at the address printed in the console (usually `http://localhost:5173`).*

---

## 🧪 Available Scripts

### Backend (`/backend`)
| Script | Mô tả |
|--------|-------|
| `npm run start:dev` | Khởi động NestJS ở watch mode (tự reload khi code thay đổi) |
| `npm run start:prod` | Chạy bản production từ thư mục `dist/` |
| `npm run build` | Compile TypeScript sang JavaScript vào `dist/` |
| `npm run lint` | Kiểm tra và tự fix lỗi ESLint |
| `npm run test` | Chạy unit tests với Jest |
| `npm run test:e2e` | Chạy End-to-End tests |
| `npm run migration:generate` | Tạo file migration mới từ thay đổi entities |
| `npm run migration:run` | Thực thi migration vào database |
| `npm run migration:revert` | Hoàn tác migration cuối cùng |

### Frontend (`/frontend`)
| Script | Mô tả |
|--------|-------|
| `npm run dev` | Khởi động Vite dev server với HMR |
| `npm run build` | Build production bundle vào `dist/` |
| `npm run lint` | Kiểm tra lỗi ESLint |
| `npm run preview` | Preview bản build production trên local |
