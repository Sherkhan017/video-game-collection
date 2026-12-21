PixelArchive — Video Game Collection API & Dashboard

Web Technologies 2 (Back End) — Assignment 2 (WT2 Project #24)Express.js REST API and interactive dashboard for managing a personal video game collection, refactored into a layered architecture with asynchronous JSON file persistence.

Group: SE-2501 (Astana IT University)

Repository: https://github.com/Sherkhan017/video-game-collection

Team Members:

Amangeldi Sherkhan

Bekzat Abilkhaev

Aslan Ulasbek

Sultanbek Ibrogimov

Features

Express.js Layered Architecture: Clean separation of concerns across routes, controllers, services, repositories, and middleware.

Full CRUD REST API: GET, POST, PUT, PATCH, and DELETE endpoints for /api/games with server-generated UUIDs and async persistence in data/games.json.

Advanced Querying: Combine platform filtering, case-insensitive search, multi-field sort (title, rating, releaseYear), order (asc / desc), and pagination (page, limit).

Reusable Validation Middleware: Validates required fields, data types, numeric ranges (rating 0–10, releaseYear), tags arrays, and protects id from client modification.

Centralized Error Handling & Logging: Consistent JSON responses for 400, 404, 405 (with Allow header), and 500 errors with requestId tracking, plus request logging to both the terminal and logs/requests.log.

Interactive Dashboard: Responsive frontend in public/ powered by fetch() and safe textContent rendering, featuring summary statistics, filtering/sorting/pagination controls, details view, create/edit form, and delete confirmation.

Tech Stack

Runtime: Node.js (ES Modules — "type": "module")

Framework: Express.js

Storage: Asynchronous JSON file (data/games.json via node:fs/promises)

Frontend: Vanilla HTML, CSS, and JavaScript (public/)

Project Structure

video-game-collection/
├── server.js                      # Starts the HTTP server (PORT || 3000)
├── app.js                         # Configures Express, middleware, static files, and routes
├── package.json
├── package-lock.json
├── README.md
├── routes/
│   └── games.routes.js            # Endpoint definitions and 405 Method Not Allowed handling
├── controllers/
│   └── games.controller.js        # Handles req/res and delegates to services
├── services/
│   └── games.service.js           # Business logic: filtering, search, sorting, pagination
├── repositories/
│   └── games.repository.js        # Async read/write operations for data/games.json
├── middleware/
│   ├── logger.js                  # Request logger (terminal + logs/requests.log)
│   ├── validateGame.js            # Reusable validation for POST, PUT, PATCH
│   ├── notFound.js                # 404 handler for unknown API routes
│   └── errorHandler.js            # Centralized error formatter with requestId
├── data/
│   └── games.json                 # 20+ realistic video game records
├── public/
│   ├── index.html                 # Dashboard markup
│   ├── style.css                  # Dashboard styling
│   └── app.js                     # Client-side fetch() and DOM rendering
└── logs/
    └── requests.log               # Recorded HTTP request logs

Getting Started

Prerequisites

Node.js (v18+ recommended)

npm

Installation

git clone https://github.com/Sherkhan017/video-game-collection.git
cd video-game-collection
npm install

Running the Server

# Production mode
npm start

# Development mode (auto-reload on changes)
npm run dev

Open your browser at http://localhost:3000.

API Endpoints

Method

Endpoint

Description

Status Codes

GET

/api/games

List games (supports filtering, search, sorting, pagination)

200, 400

GET

/api/games/:id

Get a single game by ID

200, 404

POST

/api/games

Create a new game (server generates UUID)

201, 400

PUT

/api/games/:id

Completely replace an existing game

200, 400, 404

PATCH

/api/games/:id

Partially update an existing game

200, 400, 404

DELETE

/api/games/:id

Delete a game (empty response body)

204, 404

Unsupported methods on /api/games or /api/games/:id return 405 Method Not Allowed with an Allow header.

Query Parameters (GET /api/games)

Parameter

Purpose

Example

platform

Case-insensitive platform filter

?platform=PC

search

Partial text search (title, genre, tags)

?search=witcher

sort

Sort field (title, rating, releaseYear)

?sort=rating

order

Sort direction (asc, desc)

?order=desc

page

Page number (positive integer)

?page=1

limit

Items per page (1–100)

?limit=5

Example Request

GET http://localhost:3000/api/games?platform=PC&search=witcher&sort=rating&order=desc&page=1&limit=5

Example Response (200 OK)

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

Sample POST / PUT Payload

{
  "title": "Hades II",
  "genre": "Action",
  "platform": "PC",
  "releaseYear": 2024,
  "rating": 9.4,
  "completed": false,
  "tags": ["Roguelike"]
}

Error Responses

Status

Situation

400 Bad Request

Invalid JSON body, invalid query params, or validation failures

404 Not Found

Game ID or API route does not exist

405 Method Not Allowed

Unsupported HTTP method on a known API endpoint

500 Internal Server Error

Unexpected error or corrupted data/games.json (details logged on server only)

Individual Contributions

Amangeldi Sherkhan: Repository coordination, app.js / server.js Express migration, and routing setup.

Bekzat Abilkhaev: Layered refactoring (controllers / services), Postman CRUD verification, dashboard integration, and Assignment 2 report documentation.

Aslan Ulasbek: Reusable validation middleware (validateGame.js), centralized error handling (errorHandler.js, notFound.js), and edge-case testing.

Sultanbek Ibrogimov: Dataset expansion (data/games.json with 20+ games), async repository layer, logging verification, and UI polish.
