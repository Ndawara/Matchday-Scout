# Matchday Scout (Multi-Sport Team Tracker)

- Submitted by: Evan Noungon (individual project)
- Group member: Evan Noungon (only)
- Description: A multi-sport web application built with Node.js, Express and MongoDB. It searches teams across six sports with a fuzzy-matching engine, keeps the user's own scouting notes, shows match results across competitions and compares two teams head to head. Data comes from TheSportsDB API.
- API: [TheSportsDB](https://www.thesportsdb.com/api.php)
- Contact: nguebouevan01@gmail.com
- Demo video: (...)
- Deployed application: (https://matchday-scout.onrender.com/)

## Getting started

Requirements: Node.js 20 or later and a MongoDB database (Atlas or local).

```bash
npm install
cp .env.example .env     # then edit .env with your own values
npm run dev              # development, restarts on file changes
npm start                # production
npm test                 # unit, route and design checks
```

Environment variables:

| Name | Required | Purpose |
| --- | --- | --- |
| `MONGO_CONNECTION_STRING` | yes | MongoDB connection string |
| `SPORTS_API_KEY` | no | TheSportsDB key, defaults to the free key `123` |
| `PORT` | no | HTTP port, defaults to 5000 |

## Project structure

```
server.js                 Entry point: connects to MongoDB, starts HTTP, handles shutdown
app.js                    Builds the Express app (middleware, routes, error pages)
config/
  constants.js            Sports, countries, aliases, limits and notice messages
  env.js                  Reads and checks environment variables
  db.js                   MongoDB connection
models/Team.js            Mongoose schema (scouting report, match history, sync date)
routes/teamRoutes.js      URL table, no logic
controllers/              Request handlers: read input, call services, render a view
services/
  sportsApi.js            TheSportsDB client (throttling and cache)
  searchService.js        Alias resolution, ranking and filtering of search results
  matchService.js         Match history sync, head-to-head lookup, season labels
  statsService.js         Form, head-to-head totals and comparison rows
  teamMapper.js           API team to database document
middleware/               Security headers, template locals, error pages
utils/                    Text helpers, input validation, HttpError
views/                    EJS pages, with shared pieces in views/partials/
public/                   CSS, one small script, self-hosted fonts, favicon
tests/                    node:test suites
```

## Routes

| Method | Path | Action |
| --- | --- | --- |
| GET | `/` | Search form and saved teams, with filters |
| GET | `/search` | Search results |
| POST | `/add` | Save a team (only its API id and the scouting fields are sent) |
| GET | `/team/:id` | Team profile, match history and scouting report |
| POST | `/update/:id` | Update the scouting report |
| POST | `/delete/:id` | Remove a team |
| GET | `/compare` | Compare two saved teams |
| GET | `/healthz` | Health check for the host |

## Design and engineering notes

- Every request parameter is checked against a whitelist or a length limit before it reaches MongoDB.
- A saved team is refreshed from the API at most once every 15 minutes, which keeps pages fast and stays within the free plan limits.
- Fonts (Barlow and Barlow Condensed, SIL Open Font License) are served from `public/fonts`, so pages make no third-party request.
- Pages are readable without JavaScript. The one script only asks for confirmation before a team is removed.
