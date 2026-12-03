# Matchday Scout (Multi-Sport Team Tracker)

- Submitted by: Evan Noungon Nguebou (individual project)
- Group member: Evan Noungon Nguebou
- Description: A multi-sport web application built with Node.js, Express and MongoDB. It searches teams across six sports with a fuzzy-matching engine, keeps the user's own scouting notes, shows match results across competitions and compares two teams head to head. Data comes from TheSportsDB API.
- API: [TheSportsDB](https://www.thesportsdb.com/api.php)
- Contact: nguebouevan01@gmail.com
- Demo video: (...)
- Deployed application: (https://matchday-scout.onrender.com/)

  ## Resources and credits

Tutorials and videos used while building this project:

- [MongoDB Full Tutorial with Node.js, Express and Mongoose](https://www.freecodecamp.org/news/mongodb-full-course-nodejs-express-mongoose) (freeCodeCamp, YouTube)
- [Intro to Backend Web Development](https://www.freecodecamp.org/news/intro-to-backend-web-development-nodejs-express-mongodb/) (freeCodeCamp, YouTube)
- [Express, EJS and MongoDB: Zero to Deploy](https://dev.to/alexmercedcoder/expressejsmongodb-zero-to-deploy-tutorial-4ap9) (DEV Community)


## Project structure

```
server.js                 Entry point: connects to MongoDB, starts HTTP, handles shutdown
app.js                    Builds the Express app 
config/
  constants.js            Sports, countries, aliases, limits and notice messages
  env.js                  Reads and checks environment variables
  db.js                   MongoDB connection
models/Team.js            Mongoose schema (match history, sync date)
routes/teamRoutes.js      URL table, no logic
controllers/              Request handlers: read input, call services, render a view
services/
  sportsApi.js            TheSportsDB client 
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

