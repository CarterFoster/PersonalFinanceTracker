# Personal Finance Tracker

A full-stack personal finance application built with Spring Boot and React. Users can track bank accounts, log transactions, and organize spending by category — all behind a secure JWT-authenticated API.

---

## Tech Stack

**Backend**
- Java 21 / Spring Boot 4.0.1
- Spring Security 6 — stateless JWT authentication
- Spring Data JPA / Hibernate
- MySQL

**Frontend**
- React 18 + Vite
- React Router v6 — protected routes
- Context API for auth state

---

## Features

- **Authentication** — register and login with email/password; sessions managed via JWT stored in localStorage
- **Accounts** — create and manage multiple financial accounts (checking, savings, etc.)
- **Transactions** — log income and expense transactions tied to an account and category
- **Categories** — custom income/expense categories per user
- **Dashboard** — summary view of balances and recent activity
- **Data isolation** — every user sees only their own data; enforced at the service layer

---

## Architecture

```
┌─────────────────┐        ┌──────────────────────────────┐
│  React Frontend │  HTTP  │      Spring Boot API          │
│  (Vite / SPA)   │◄──────►│  /api/auth  — public         │
│  localhost:5173 │        │  /api/**    — JWT required    │
└─────────────────┘        └──────────────┬───────────────┘
                                          │ JPA
                                   ┌──────▼──────┐
                                   │    MySQL     │
                                   │finance_tracker│
                                   └─────────────┘
```

**Auth flow:** `POST /api/auth/register` or `/api/auth/login` → server returns a signed JWT → frontend attaches it as `Authorization: Bearer <token>` on every subsequent request → `JwtAuthenticationFilter` validates and loads the user into the Spring Security context.

---

## Getting Started

### Prerequisites

- Java 21+
- Maven 3.9+
- Node.js 18+
- MySQL 8+

### 1. Database

```sql
CREATE DATABASE finance_tracker;
```

### 2. Backend

```bash
# From project root
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

The API starts on **http://localhost:8081**.

Configure your MySQL credentials in `src/main/resources/application-dev.properties`:

```properties
spring.datasource.username=root
spring.datasource.password=your_password
```

Set a JWT secret (min 32 characters) in the same file or as an environment variable:

```properties
jwt.secret=your-secret-key-at-least-32-chars
jwt.expiration=86400000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app opens at **http://localhost:5173**. The Vite dev server proxies `/api/*` to the backend automatically.

---

## API Overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login, receive JWT |
| GET | `/api/accounts` | Yes | List user's accounts |
| POST | `/api/accounts` | Yes | Create account |
| PUT | `/api/accounts/{id}` | Yes | Update account |
| DELETE | `/api/accounts/{id}` | Yes | Delete account |
| GET | `/api/transactions` | Yes | List transactions |
| POST | `/api/transactions` | Yes | Log transaction |
| PUT | `/api/transactions/{id}` | Yes | Update transaction |
| DELETE | `/api/transactions/{id}` | Yes | Delete transaction |
| GET | `/api/categories` | Yes | List categories |
| POST | `/api/categories` | Yes | Create category |
| DELETE | `/api/categories/{id}` | Yes | Delete category |
| GET | `/api/dashboard` | Yes | Summary stats |

---

## Project Structure

```
├── src/main/java/com/finance/personalfinancetracker/
│   ├── config/          # Security config, CORS
│   ├── controller/      # REST controllers
│   ├── domain/          # JPA entities (User, Account, Transaction, Category)
│   ├── dto/             # Request/response DTOs
│   ├── exception/       # GlobalExceptionHandler
│   ├── repository/      # Spring Data repositories
│   ├── security/        # JwtService, JwtAuthenticationFilter, UserDetailsServiceImpl
│   └── service/         # Business logic
└── frontend/
    └── src/
        ├── api/         # API client (attaches JWT, handles 401)
        ├── components/  # Layout, ProtectedRoute
        ├── contexts/    # AuthContext
        └── pages/       # LandingPage, AuthPage, Dashboard, Accounts, Transactions, Categories
```
