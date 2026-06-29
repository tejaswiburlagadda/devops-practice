# Contact Form → MySQL

A minimal full-stack app: HTML form → Express API → MySQL database.

## Project structure

```
contact-db-app/
├── server.js          ← Express API (3 routes)
├── public/
│   └── index.html     ← Frontend form + live table
├── .env.example       ← Copy to .env and fill in credentials
└── package.json
```

## Quick start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure MySQL credentials
```bash
cp .env.example .env
# edit .env with your MySQL host, user, password
```

### 3. Start the server
```bash
node server.js
```

### 4. Open your browser
Visit http://localhost:3000

The server will automatically create the `contacts_db` database and
`contacts` table on first run — no manual SQL needed.

---

## API routes

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/contacts` | Insert a new contact |
| `GET`  | `/api/contacts` | Fetch all contacts (newest first) |
| `DELETE` | `/api/contacts/:id` | Delete a contact by ID |

## MySQL table schema

```sql
CREATE TABLE contacts (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  full_name  VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL UNIQUE,
  phone      VARCHAR(30),
  subject    VARCHAR(100),
  message    TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Customisation tips

- **Add more fields**: extend the HTML form, the `INSERT` query, and the table schema.
- **Validation**: add server-side validation in the `POST /api/contacts` handler.
- **Auth**: protect the `GET` and `DELETE` routes with a middleware (e.g. JWT).
- **Pagination**: add `LIMIT`/`OFFSET` to the `SELECT` query and handle it in the frontend.


Updated hospital project in feature branch.
