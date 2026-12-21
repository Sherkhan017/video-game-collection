# PixelArchive — Video Game Collection API & Dashboard

Express.js and layered architecture migration of **PixelArchive** (WT2 Project #24) for **Web Technologies 2 (Back End)** at Astana IT University (**SE-2501**). All records persist asynchronously in `data/games.json` without a database.

[![Node.js](https://img.shields.io/badge/Node.js-ES%20Modules-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-Layered%20API-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Storage](https://img.shields.io/badge/Persistence-JSON%20File-informational)](#project-structure)

## Key Features

- **Express Migration:** Replaces manual `node:http` routing, stream parsing, and static asset maps with `express()`, `express.json()`, `express.static()`, and `express.Router()`.
- **Layered Architecture:** Strict separation across `routes`, `controllers`, `services`, `repositories`, and `middleware`.
- **Full CRUD & Persistence:** `GET`, `POST`, `PUT`, `PATCH`, and `DELETE` endpoints backed by async `node:fs/promises` reads and writes.
- **Querying & Pagination:** Combined case-insensitive `platform` filter, `search`, multi-field `sort` (`asc`/`desc`), and `page`/`limit` metadata over a 20-game dataset.
- **Validation & Error Handling:** Reusable `validateGame` middleware, request logging (`logs/requests.log`), and centralized JSON errors (`400`, `404`, `405`, `500`) with `requestId`.
- **Interactive Dashboard:** Frontend in `public/` using `fetch()` and safe `textContent` rendering without full reloads.

## Project Structure

```text
video-game-collection/
├── server.js                  # Starts HTTP server (PORT || 3000)
├── app.js                     # Express app, middleware, static files, routes
├── package.json
├── package-lock.json
├── routes/
│   └── games.routes.js        # Route definitions & 405 handlers
├── controllers/
│   └── games.controller.js    # HTTP request/response orchestration
├── services/
│   └── games.service.js       # Filtering, search, sort, pagination & rules
├── repositories/
│   └── games.repository.js    # Async JSON file persistence
├── middleware/
│   ├── logger.js              # Console & logs/requests.log logger
│   ├── validateGame.js        # POST / PUT / PATCH validation
│   ├── notFound.js            # 404 handler
│   └── errorHandler.js        # Centralized error formatter
├── data/
│   └── games.json             # 20+ video game records
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
└── logs/
    └── requests.log
```

## Quick Start

```bash
npm install
npm start
# or for auto-reload development:
npm run dev
```

Open `http://localhost:3000` in your browser to use the dashboard.

## REST API Endpoints

| Method | Endpoint | Description | Statuses |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/games` | Filter, search, sort, and paginate games | `200`, `400` |
| `GET` | `/api/games/:id` | Fetch a single game by ID | `200`, `404` |
| `POST` | `/api/games` | Create a game (server-generated UUID) | `201`, `400` |
| `PUT` | `/api/games/:id` | Replace a game (full validation) | `200`, `400`, `404` |
| `PATCH` | `/api/games/:id` | Partially update a game | `200`, `400`, `404` |
| `DELETE` | `/api/games/:id` | Delete a game (empty body) | `204`, `404` |

### Example Query

```http
GET /api/games?platform=PC&search=witcher&sort=rating&order=desc&page=1&limit=5
```

```json
{
  "data": [
    {
      "id": "game-1",
      "title": "The Witcher 3: Wild Hunt",
      "genre": "RPG",
      "platform": "PC",
      "releaseYear": 2015,
      "rating": 9.5,
      "completed": true,
      "tags": ["Open World", "Story Rich"]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 5,
    "totalItems": 1,
    "totalPages": 1
  }
}
```

## Team (SE-2501)

- **Amangeldi Sherkhan** — Express migration (`app.js`, `server.js`) & routing
- **Bekzat Abilkhaev** — Layered refactoring, Postman CRUD verification, dashboard & report
- **Aslan Ulasbek** — Validation middleware & centralized error handling
- **Sultanbek Ibrogimov** — 20-record dataset, async repository & logging
