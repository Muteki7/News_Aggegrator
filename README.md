# News Aggregator

A full-stack news app where users pick the topics they care about and get a personalised feed.

> Originally built during a company role. Cleaned up, secured and tested in December 2026.

![A personalised news feed](docs/screenshots/feed.png)

## Features

- Register, log in and stay logged in after a page refresh
- Browse the top headlines from India without an account
- Get a feed that combines news from your chosen genres, newest first
- Choose from 16 genres, and add or remove them at any time
- Change your name or password from your profile

![Profile page](docs/screenshots/profile.png)

## Tech stack

- **Client:** React 18 (Create React App), React Router, Bootstrap, axios
- **Server:** Node.js, Express, Mongoose, JSON Web Tokens, bcrypt
- **Database:** MongoDB
- **News:** [NewsData.io](https://newsdata.io) API
- **Tests:** Jest and React Testing Library (client), Node's test runner and Supertest (server)

## Getting started

You need:

- [Node.js](https://nodejs.org) 20.19 or newer
- A MongoDB database, such as a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- A free [NewsData.io](https://newsdata.io) API key

**1. Get the code**

```bash
git clone <repository-url>
cd <repository-folder>
```

**2. Start the server**

```bash
cd server
npm install
cp .env.example .env
```

Fill in `server/.env` (see [Environment variables](#environment-variables)), then run:

```bash
npm run dev
```

You should see `Server started on port 4000` and `Connected to DB`.

**3. Start the client** in a second terminal, from the project folder

```bash
cd client
npm install
cp .env.example .env
npm start
```

The app opens at http://localhost:3000.

### Running the tests

Run `npm test` in `server` or `client`. The tests need no database, API key or internet connection.

## Environment variables

**`server/.env`**

| Variable | Description |
|---|---|
| `PORT` | Port for the server. Defaults to 4000 |
| `MONGODB_URI` | MongoDB connection string, ending in the database name |
| `JWT_SECRET` | Long random string used to sign login tokens |
| `NEWS_API_KEY` | Your NewsData.io API key |
| `CLIENT_URL` | Address of the client, the only site allowed to call the API from a browser |

To generate a `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**`client/.env`**

| Variable | Description |
|---|---|
| `REACT_APP_API_URL` | Address of the server |

Everything in `client/.env` ends up in the public JavaScript, so never put secrets there.

## API endpoints

Routes marked "Yes" need an `Authorization: Bearer <token>` header, using the token from `/user/login`.

| Method | Route | Login needed | Description |
|---|---|---|---|
| POST | `/user/register` | No | Create an account |
| POST | `/user/login` | No | Log in and get a token |
| GET | `/user/me` | Yes | Get your name, email and genres |
| PUT | `/user/editname` | Yes | Change your name |
| PUT | `/user/editpassword` | Yes | Change your password |
| PUT | `/user/addgenre` | Yes | Add a genre |
| PUT | `/user/deletegenre` | Yes | Remove a genre |
| GET | `/news/headlines` | No | Top headlines |
| GET | `/news/feed` | Yes | News for your genres |

## Project structure

```
├── client/
│   ├── public/
│   └── src/
│       ├── components/    # pages and shared components
│       ├── constants/     # the genre list
│       ├── api.js         # server requests and the login token
│       └── App.js         # routes and login state
├── server/
│   ├── middleware/        # login check
│   ├── models/            # database models
│   ├── routes/            # user and news routes
│   ├── tests/
│   ├── app.js             # Express app
│   ├── genres.js          # genres and how each one is fetched
│   ├── index.js           # startup and database connection
│   └── news.js            # NewsData.io requests and caching
└── docs/screenshots/
```

## Known limitations

- On the free NewsData.io plan, news is about 12 hours old and limited to 200 requests a day. The server caches results for 3 hours to stay within that.
- Fashion, Music, Movies, Books and Art use keyword searches, so some results are off-topic.
- Logins last one hour.
- The client uses Create React App, which is no longer maintained, so `npm audit` reports issues in its build tools. Moving to Vite would be the next upgrade.

## Credits

News data from [NewsData.io](https://www.newsdata.io).
