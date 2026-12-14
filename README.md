# PixelArchive

## Project information

**Application:** PixelArchive

**WT2 project idea:** Video Game Collection (Project #24)

PixelArchive is a small web application for keeping a record of games you play and love. It follows the Video Game Collection idea, whose main resource is `games`, and uses **platform** as the collection filter.

The application displays the collection, filters games by platform, retrieves a game by ID through the API, and supports adding games. Game records are stored in a JSON file. The server validates submitted data and logs HTTP requests.

### Main features

- View all games and their details.
- Filter games by platform using case-insensitive exact matching.
- Retrieve an individual game by ID through the API.
- Add games through the frontend or API.
- Store game records in a JSON file.
- Validate game data on the server.
- Log each HTTP request to the terminal and a file.
- View total games, completed games, and average rating in the frontend.

## Technologies

- Node.js and JavaScript ES Modules.
- Built-in Node.js modules: `node:http`, `node:fs/promises`, `node:path`, `node:url`, and `node:crypto`.
- HTML5, CSS3, and vanilla JavaScript.
- The browser Fetch API.
- JSON file-based data storage.

The backend uses only built-in Node.js modules. It does not use Express, external npm packages, or frontend frameworks.

## Requirements and installation

You need a current LTS version of Node.js and npm.

```bash
git clone https://github.com/Sherkhan017/video-game-collection.git
cd video-game-collection
npm install
```

The project has no third-party dependencies, so `npm install` does not install external packages. The npm package name is `pixelarchive`.

Start the application with:

```bash
npm start
```

For development, run:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The server uses `process.env.PORT` when set and otherwise listens on port `3000`.

The collection filter is a text input labeled **Filter by Platform**. Enter a platform name such as `PC` or `PlayStation 5`, then select **Filter**. **Reset** clears the platform and shows all games.

## Project structure

```text
video-game-collection/
├── server.js
├── package.json
├── README.md
├── video-game-collection.iml    IDE module configuration
├── .idea/                       IDE project settings
│   ├── .gitignore
│   ├── misc.xml
│   ├── modules.xml
│   ├── vcs.xml
│   └── workspace.xml
├── modules/
│   ├── logger.js
│   ├── router.js
│   └── storage.js
├── data/
│   └── games.json
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
└── logs/
    └── requests.log              Created automatically at runtime
```

- `server.js` creates the HTTP server, connects the router and logger, and handles unexpected request errors.
- `modules/router.js` implements manual static and API routing, platform filtering, and POST validation.
- `modules/storage.js` reads and writes game records asynchronously in `data/games.json`. If the file is missing, it creates an empty one.
- `modules/logger.js` writes request details to the terminal and appends them to `logs/requests.log`, creating the directory as needed. The log file is generated at runtime and is not required in a fresh clone.
- `data/games.json` contains the collection records.
- `public/index.html`, `public/style.css`, and `public/app.js` implement the vanilla frontend.
- `.idea/` and `video-game-collection.iml` contain IDE configuration; they are not required to run the application.

## API

| Method | Endpoint | Description | Success status |
| --- | --- | --- | --- |
| GET | `/` | Serves the frontend page | 200 |
| GET | `/style.css` | Serves the stylesheet | 200 |
| GET | `/app.js` | Serves the frontend JavaScript | 200 |
| GET | `/api/games` | Returns all games | 200 |
| GET | `/api/games?platform=PC` | Returns games matching the platform | 200 |
| GET | `/api/games/:id` | Returns one game by ID | 200 |
| POST | `/api/games` | Creates a game and returns it | 201 |

Platform filtering trims leading and trailing whitespace and uses case-insensitive exact matching. For example, `platform=playstation%205` matches games whose platform is `PlayStation 5`. If `platform` is missing or empty, all games are returned. If there are no matches, the response is an empty JSON array with status `200`.

If a game ID does not exist, the API returns `404`. Unsupported methods on known routes return `405 Method Not Allowed` with an `Allow` header. Unknown API endpoints return `404` with a JSON error; other unknown paths return an HTML `404` page.

### Creating a game

Send a JSON object with the required fields. The server generates the `id`; a client-provided ID is not used.

```json
{
  "title": "Hollow Knight",
  "platform": "Nintendo Switch",
  "releaseYear": 2017,
  "genre": "Metroidvania",
  "completed": true,
  "rating": 9.0,
  "tags": ["Indie", "Exploration"]
}
```

## Game data and validation

Each game record includes:

| Field | Description |
| --- | --- |
| `id` | Unique identifier generated by the server |
| `title` | Game title |
| `platform` | Game platform |
| `releaseYear` | Release year |
| `genre` | Game genre |
| `completed` | Whether the game has been completed |
| `rating` | Rating from 0 to 10 |
| `tags` | Array of descriptive tags |

`POST /api/games` validates the request on the server:

- `title`, `genre`, and `platform` must be non-empty strings.
- `releaseYear` must be an integer from 1970 to 2026.
- `rating` must be a number from 0 to 10.
- `completed` must be a boolean.
- `tags` is optional, defaults to an empty array, and must contain only strings when provided.
- `id` is generated with `crypto.randomUUID()`; it is not accepted from the client.

Invalid JSON and invalid field values return `400 Bad Request` with a JSON error message.

## Logging and errors

Each completed HTTP request is logged to the terminal and appended to `logs/requests.log`. Log entries include the timestamp, HTTP method, request URL, response status code, and response time.

```text
[2026-12-14T10:15:02.123Z] GET /api/games 200 4ms
```

API errors use this JSON shape:

```json
{
  "error": "Error message"
}
```

- `400 Bad Request` — invalid JSON body or invalid game data.
- `404 Not Found` — requested game or API route does not exist.
- `405 Method Not Allowed` — HTTP method is not supported on a known route; includes an `Allow` header.
- `500 Internal Server Error` — unexpected server-side error.

Unexpected errors are logged in the server terminal. Stack traces and internal error details are not sent to clients.

## Implementation

PixelArchive uses a modular architecture with ES Modules, asynchronous file operations with `async`/`await`, manual HTTP routing, and JSON file storage. Request data is validated on the server, and the server entry point connects request logging and unexpected error handling. No external frameworks or packages are used.
