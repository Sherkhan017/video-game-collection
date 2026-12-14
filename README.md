# Video Game Collection

A dependency-free Node.js application for browsing and adding video games to a personal collection. It uses a built-in HTTP server, JSON file storage, and a responsive vanilla JavaScript frontend.

## Setup

Requires Node.js 18 or newer. From the project directory, run:

```sh
npm start
```

Open [http://localhost:3000](http://localhost:3000). Set `PORT` to use a different port, or run `npm run dev` for watch mode.

## Project structure

```text
data/games.json       Collection data
logs/requests.log     Appended HTTP request log (created at runtime)
modules/logger.js     Request logging
modules/router.js     HTTP routes and static file serving
modules/storage.js    Asynchronous JSON storage
public/               HTML, CSS, and browser JavaScript
server.js             HTTP server entry point
```

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/games` | List all games |
| GET | `/api/games?genre=RPG` | Filter games by genre (case-insensitive) |
| GET | `/api/games/:id` | Get a game by ID |
| POST | `/api/games` | Add a game; the server generates its ID |

POST requests use JSON with `title`, `genre`, `platform`, `releaseYear`, `rating`, and `completed`. `tags` is an optional array of strings.
