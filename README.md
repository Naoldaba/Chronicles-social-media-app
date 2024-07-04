<div align="center">

# 📖 Chronicle

**Every moment deserves a chronicle.**

A modern, dark‑first social platform where people share their stories, moments, and memories — with profiles, a social graph, comments, bookmarks, search, and real‑time‑style notifications.

Built with the **MERN** stack (MongoDB · Express · React · Node).

</div>

---

## ✨ Features

- 🔐 **Authentication** — email/password (JWT) **and** Google OAuth. Google accounts are persisted to the database so they get a stable identity.
- 📝 **Chronicles (posts)** — create, edit, delete, with image uploads and **Markdown** bodies.
- 🔎 **Discover feed** — search by title/message/tags, **tag filtering**, and **pagination**.
- 👥 **Following feed** — a personalized feed of people you follow.
- 💬 **Comments** — threaded discussion on every chronicle.
- ❤️ **Likes & 🔖 bookmarks** — react to and save chronicles for later.
- 🙋 **Profiles** — avatar, bio, follower/following counts, and a user's chronicles. Edit your own profile.
- 🔔 **Notifications** — get notified on likes, comments, and new followers (navbar bell with an unread badge).
- 🎨 **Modern UI** — dark‑first design system with glassmorphism, gradients, and a **light/dark toggle**; fully responsive, with loading skeletons, toasts, empty states, and a custom 404.

---

## 🧱 Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Material UI 5, Redux Toolkit, React Router 6, Axios, react-markdown |
| Backend | Node, Express, Mongoose |
| Database | MongoDB |
| Auth | JSON Web Tokens, bcrypt, Google OAuth |
| Media | Optional Cloudinary object storage (base64 fallback) |
| Testing | `node:test` + Supertest + in‑memory MongoDB (server), React Testing Library (client) |
| CI | GitHub Actions |

---

## 📂 Project structure

```
chronicle/
├── client/                 # React single-page app
│   ├── public/
│   └── src/
│       ├── actions/        # Redux thunks (posts, auth)
│       ├── reducers/       # RTK slices (posts, auth, ui, notifications)
│       ├── components/     # layout, feedback, Posts, Form, Comments, Markdown
│       ├── pages/          # Home, Auth, PostDetail, Profile, Saved, NotFound
│       ├── services/       # Axios API client
│       └── theme/          # MUI theme + color-mode provider
├── server/                 # Express REST API
│   ├── app.js              # app factory (no side effects — used by tests)
│   ├── index.js            # bootstraps DB connection + listener
│   ├── controllers/        # posts, users, notifications, upload
│   ├── models/             # user, postMessage, notification
│   ├── routes/             # posts, users, notifications
│   ├── middleware/         # auth (JWT)
│   └── tests/              # API integration tests
├── docs/
│   └── implementation_plan.md   # roadmap & architecture decisions
└── .github/workflows/ci.yml     # CI pipeline
```

---

## 🚀 Getting started

### Prerequisites
- **Node.js 18+** and npm
- A **MongoDB** database (local or MongoDB Atlas)
- *(optional)* a **Google OAuth** client ID and a **Cloudinary** account

### 1. Clone & install
```bash
git clone <your-repo-url> chronicle
cd chronicle

# backend
cd server && npm install

# frontend
cd ../client && npm install
```

### 2. Environment variables

**`server/.env`**
```env
PORT=5000
CONNECTION_URL=<your MongoDB connection string>
SECRET_KEY=<a long random string for signing JWTs>

# optional — enables object-storage image uploads (otherwise images are stored inline)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# optional — extra allowed CORS origins, comma-separated
CLIENT_ORIGINS=
```

**`client/.env`**
```env
# point the client at your local API during development
REACT_APP_API_URL=http://localhost:5000

# Google OAuth
REACT_APP_CLIENT_ID=<your Google OAuth client id>
```

### 3. Run in development
```bash
# terminal 1 — API
cd server && npm start

# terminal 2 — web app (http://localhost:3000)
cd client && npm start
```

---

## 🧪 Testing

```bash
# backend — API integration tests against an in-memory MongoDB
cd server && npm test

# frontend — React Testing Library
cd client && CI=true npm test
```

> The in‑memory MongoDB binary is pinned to **4.4.29** (`server/package.json` → `config.mongodbMemoryServer`) so it starts reliably across platforms, including Windows hosts without the newer Visual C++ runtime. Tests never touch your real database.

---

## 🔌 API reference

Base URL: `http://localhost:5000`

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/user/signup` | — | Register with email/password |
| POST | `/user/signin` | — | Sign in |
| POST | `/user/googleSignIn` | — | Upsert a Google account, return an app token |

### Users
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/user/:id` | — | Public profile + post count |
| PATCH | `/user/:id` | ✅ | Update own name/bio/avatar |
| PATCH | `/user/:id/follow` | ✅ | Follow / unfollow |

### Posts
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/posts?page=&search=&tags=` | — | Paginated, searchable feed |
| GET | `/posts/feed` | ✅ | Personalized (following) feed |
| GET | `/posts/saved` | ✅ | Current user's bookmarks |
| GET | `/posts/user/:id` | — | A user's chronicles |
| GET | `/posts/:id` | — | Single chronicle |
| POST | `/posts` | ✅ | Create |
| PATCH | `/posts/:id` | ✅ | Update (owner only) |
| DELETE | `/posts/:id` | ✅ | Delete (owner only) |
| PATCH | `/posts/:id/likePost` | ✅ | Like / unlike |
| PATCH | `/posts/:id/savePost` | ✅ | Bookmark / un-bookmark |
| POST | `/posts/:id/comment` | ✅ | Add a comment |
| POST | `/posts/upload` | ✅ | Upload an image (Cloudinary or inline) |

### Notifications
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/notifications` | ✅ | List + unread count |
| PATCH | `/notifications/read` | ✅ | Mark all read |
| PATCH | `/notifications/:id/read` | ✅ | Mark one read |

---

## 📦 Deployment

Both apps are deployment‑ready (the repo includes a Vercel config for the API). Build the client with `npm run build` and serve the static output; run the server with `npm start`. Set the production environment variables (above) in your host, and add your deployed web origin to `CLIENT_ORIGINS`.

---

<div align="center">
<sub>Chronicles of AAU — made with ❤️ and the MERN stack.</sub>
</div>
