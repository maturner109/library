# Library Management System

A full-stack online library application with role-based access for **Librarians** and **Customers**, built with **React + TypeScript** and **.NET 8 Web API**.

## Features

### Authentication & Roles
- Sign up, log in, and log out
- Choose **Librarian** or **Customer** role at registration
- JWT-secured API; ASP.NET Identity for user/role management

### Customers
- Browse featured and full catalog with filter/sort (title, author, availability)
- Search books by partial title match
- View complete book details (publisher, publication date, category, ISBN, page count, reviews)
- Check out available books for **5 days** (unlimited concurrent borrows)
- Submit reviews (1–5 stars + message)

### Librarians
- Add, edit, and remove books
- Mark books as returned
- View all active checkouts with due dates (bonus)

### Technical Highlights
- **Frontend:** React, TypeScript, Vite, Material UI
- **Backend:** .NET 8, EF Core code-first migrations, SQL Server LocalDB
- **Swagger/OpenAPI** documentation
- **Bogus** seed data (50 books on startup)
- **SignalR** real-time book availability updates (bonus)
- **xUnit** API unit tests (bonus)
- Database diagram in `docs/database-diagram.md` (bonus)

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org/)
- SQL Server Express or LocalDB (see [SQL Server setup](#sql-server-setup) below)

## SQL Server setup

The API needs SQL Server. The default `appsettings.json` uses **LocalDB**; `appsettings.Development.json` uses **SQL Server Express** (`localhost\SQLEXPRESS`).

If you see **"Unable to locate a Local Database Runtime installation"**, install SQL Server using one of these options:

### Option A — SQL Server 2022 Express (recommended on Windows)

1. Install (PowerShell as admin):

```powershell
winget install Microsoft.SQLServer.2022.Express --source winget
```

Or download from [Microsoft SQL Server Express](https://www.microsoft.com/en-us/sql-server/sql-server-downloads).

2. During setup, choose the default instance name **`SQLEXPRESS`** (or note the instance name you pick).

3. The Development connection string in `src/LibraryApi/appsettings.Development.json` is already set for `localhost\SQLEXPRESS`. If your instance name differs, update it there.

4. Run migrations again:

```powershell
dotnet ef database update --project src/LibraryApi
dotnet run --project src/LibraryApi
```

### Option B — LocalDB only (lighter install)

Install [SQL Server Express LocalDB](https://learn.microsoft.com/en-us/sql/database-engine/configure-windows/sql-server-express-localdb) (often included with Visual Studio).

Then use this connection string in `appsettings.Development.json`:

```json
"DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=LibraryDb;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=true"
```

### Option C — Docker

If Docker Desktop is installed:

```powershell
docker compose up -d
```

Then set `appsettings.Development.json` to:

```json
"DefaultConnection": "Server=localhost,1433;Database=LibraryDb;User Id=sa;Password=Library@Sql123!;TrustServerCertificate=True;MultipleActiveResultSets=true"
```

## Getting Started

### 1. Backend

```powershell
dotnet tool restore
dotnet ef migrations add InitialCreate --project src/LibraryApi
dotnet ef database update --project src/LibraryApi
dotnet run --project src/LibraryApi
```

The API starts at `http://localhost:5281` with Swagger at `/swagger`.

On first run, the app applies migrations and seeds:
- 50 books (Bogus)
- Default users:
  - **Librarian:** `librarian@library.com` / `Library@123`
  - **Customer:** `customer@library.com` / `Library@123`

> **Note:** If `dotnet ef` is unavailable, install the tool: `dotnet tool install --global dotnet-ef`

### 2. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

Optional environment variables in `frontend/.env`:

```env
VITE_API_URL=http://localhost:5281/api
VITE_HUB_URL=http://localhost:5281/hubs/library
```

### 3. Run Tests

```powershell
dotnet test
```

## Project Structure

```
library/
├── frontend/                 # React + TypeScript SPA
├── src/
│   ├── LibraryApi/           # .NET 8 Web API
│   └── LibraryApi.Tests/     # Unit tests
├── docs/
│   └── database-diagram.md
└── Library.sln
```

## API Endpoints

| Method | Route | Role | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | Anonymous | Register |
| POST | `/api/auth/login` | Anonymous | Login |
| GET | `/api/auth/me` | Any | Current user |
| GET | `/api/books` | Any | List/search/filter books |
| GET | `/api/books/{id}` | Any | Book details |
| POST | `/api/books` | Librarian | Create book |
| PUT | `/api/books/{id}` | Librarian | Update book |
| DELETE | `/api/books/{id}` | Librarian | Delete book |
| POST | `/api/books/{id}/checkout` | Customer | Check out book |
| POST | `/api/books/{id}/return` | Librarian | Return book |
| POST | `/api/books/{id}/reviews` | Customer | Add review |
| GET | `/api/checkouts/active` | Librarian | Active checkouts |

## Design Decisions

- **Single copy per book** is enforced by allowing only one active checkout (`ReturnedAt == null`) per book.
- **5-day loan period** is centralized in `BookService.CheckoutDays` and applied at checkout.
- **JWT + Identity** keeps the API stateless while leveraging Identity's password hashing and role store.
- **SignalR** broadcasts availability changes so catalog cards update live after checkout/return.
- **LocalDB** default connection string keeps local setup simple; swap the connection string for SQL Server Express in production.

## License

Assessment project for Troy Consulting.
