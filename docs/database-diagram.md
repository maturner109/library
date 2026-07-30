# Database Diagram

```mermaid
erDiagram
    AspNetUsers ||--o{ Reviews : writes
    AspNetUsers ||--o{ Checkouts : borrows
    Books ||--o{ Reviews : has
    Books ||--o{ Checkouts : has
    AspNetUsers }o--o{ AspNetRoles : assigned

    Books {
        int Id PK
        string Title
        string Author
        string Description
        string CoverImageUrl
        string Publisher
        datetime PublicationDate
        string Category
        string ISBN UK
        int PageCount
        datetime CreatedAt
    }

    Reviews {
        int Id PK
        int BookId FK
        string UserId FK
        string Message
        int Rating
        datetime CreatedAt
    }

    Checkouts {
        int Id PK
        int BookId FK
        string UserId FK
        datetime CheckedOutAt
        datetime DueDate
        datetime ReturnedAt
    }

    AspNetUsers {
        string Id PK
        string Email
        string FullName
        string UserName
    }

    AspNetRoles {
        string Id PK
        string Name
    }
```

## Relationships

- Each **Book** has a unique ISBN and can have many **Reviews** and **Checkouts** over time.
- Only one **Checkout** per book may be active at a time (`ReturnedAt IS NULL`).
- **Reviews** are submitted by **Customers** only (enforced in API controller authorization).
- **AspNetUsers** maps to `ApplicationUser` with an additional `FullName` column.
