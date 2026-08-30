# MiniSocial — Mini Social Media Platform

A simple full-stack social media app (mini Instagram/Twitter) built for a 3rd-year CS
internship submission.

**Stack:** Node.js, Express.js, MongoDB (Mongoose), JWT + bcrypt auth, and a
plain HTML/CSS/JavaScript frontend (no framework, no build step) served by the
same Express server.

---

## ✨ Features

- **Auth:** register, login, logout, JWT-protected routes
- **Profile:** view/edit profile, profile picture upload, bio
- **Posts:** create / edit / delete own posts, view all posts, optional image
- **Comments:** add & view comments on any post
- **Likes:** like / unlike a post with live like count
- **Follow system:** follow / unfollow users, followers & following counts
- **Feed:** "Following" feed (your posts + people you follow) and an "Explore"
  tab showing every post, newest first
- **Search:** search users by username
- Responsive, mobile-friendly UI with a bottom nav bar on small screens
- Centralized error handling & Mongoose validation

---

## 📁 Folder Structure

```
project/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # register/login/logout/me
│   │   ├── userController.js     # profile, follow/unfollow, search
│   │   ├── postController.js     # CRUD posts, feed, likes
│   │   └── commentController.js  # add/list/delete comments
│   ├── middleware/
│   │   ├── auth.js               # JWT verification (protect)
│   │   ├── upload.js             # multer image upload config
│   │   └── errorHandler.js       # 404 + centralized error handler
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   └── Comment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── postRoutes.js
│   │   └── commentRoutes.js
│   ├── seed.js                   # creates demo users/posts
│   └── server.js                 # app entry point
├── frontend/
│   ├── css/style.css
│   ├── js/
│   │   ├── api.js                # fetch helper, auth/localStorage utils, navbar
│   │   ├── posts.js              # shared post card rendering (like/comment/edit/delete)
│   │   ├── feed.js               # feed page logic
│   │   ├── profile.js            # profile page logic
│   │   └── search.js             # search page logic
│   ├── index.html                # login page
│   ├── register.html
│   ├── feed.html
│   ├── profile.html
│   └── search.html
├── uploads/                      # uploaded profile & post images (created at runtime)
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Setup Instructions

### 1. Prerequisites
- [Node.js](https://nodejs.org/) v18+ and npm
- MongoDB running locally (`mongod`) **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 2. Install dependencies
```bash
cd project
npm install
```

### 3. Configure environment variables
```bash
cp .env.example .env
```
Edit `.env` and set `MONGO_URI` and `JWT_SECRET`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mini-social
JWT_SECRET=some_long_random_string
JWT_EXPIRES_IN=7d
```

### 4. (Optional) Seed demo data
Creates two demo users with posts/comments so you can test immediately:
```bash
npm run seed
```

### 5. Run the app
```bash
npm start        # production mode
# or
npm run dev       # auto-restart with nodemon during development
```

The app will be available at **http://localhost:5000** — the same Express
server serves both the REST API (`/api/...`) and the frontend static files.

---

## 🔑 Test Credentials

If you ran `npm run seed`:

| Email               | Password    | Username |
|---------------------|-------------|----------|
| alice@example.com   | password123 | alice    |
| bob@example.com     | password123 | bob      |

(`alice` already follows `bob`, and there's a sample post + comment.)

Otherwise, just register a new account from the **Sign Up** page.

---

## 🔌 API Overview

| Method | Endpoint                        | Auth | Description                       |
|--------|----------------------------------|------|------------------------------------|
| POST   | `/api/auth/register`            | No   | Register new user                  |
| POST   | `/api/auth/login`                | No   | Login, returns JWT                 |
| POST   | `/api/auth/logout`               | Yes  | Logout (client discards token)     |
| GET    | `/api/auth/me`                   | Yes  | Get current logged-in user         |
| GET    | `/api/users/search?q=`           | No   | Search users by username           |
| GET    | `/api/users/:username`           | No   | Get profile + posts                |
| PUT    | `/api/users/profile`             | Yes  | Update name/bio/profile picture    |
| PUT    | `/api/users/follow/:id`          | Yes  | Follow a user                      |
| PUT    | `/api/users/unfollow/:id`        | Yes  | Unfollow a user                    |
| GET    | `/api/posts`                     | No   | Get all posts (explore)            |
| GET    | `/api/posts/feed`                | Yes  | Posts from you + people you follow |
| POST   | `/api/posts`                     | Yes  | Create post (multipart, `image`)   |
| GET    | `/api/posts/:id`                 | No   | Get single post                    |
| PUT    | `/api/posts/:id`                 | Yes  | Edit own post                      |
| DELETE | `/api/posts/:id`                 | Yes  | Delete own post                    |
| PUT    | `/api/posts/:id/like`            | Yes  | Toggle like/unlike                 |
| GET    | `/api/posts/:postId/comments`    | No   | List comments on a post            |
| POST   | `/api/posts/:postId/comments`    | Yes  | Add a comment                      |
| DELETE | `/api/comments/:id`              | Yes  | Delete own comment                 |

All authenticated routes require header: `Authorization: Bearer <token>`.

---

## 🛠 Notes on Implementation

- Passwords are hashed with **bcrypt** before being stored; the password field
  has `select: false` so it's never returned by default in queries.
- Auth uses a signed **JWT** stored in `localStorage` on the client and sent
  as a Bearer token on every request.
- Images (profile pictures & post images) are uploaded with **multer** to
  `/uploads` and served statically at `/uploads/<filename>`.
- Mongoose schema validation + a centralized `errorHandler` middleware turn
  validation/cast/duplicate-key errors into clean JSON error responses.
- The frontend is intentionally framework-free (vanilla JS + `fetch`) to keep
  the project simple and easy to explain in an interview/viva.

---

## 🧪 Manual Testing Checklist

1. Register a new account → redirected to feed.
2. Log out, log back in with the same credentials.
3. Edit your profile (name, bio, profile picture) → changes persist on reload.
4. Create a post (with and without an image).
5. Edit and delete your own post.
6. Like / unlike a post → count updates immediately.
7. Add a comment to a post → appears instantly.
8. Search for another username → open their profile → Follow / Unfollow.
9. "Following" tab on the feed shows only your posts + followed users' posts;
   "Explore" tab shows everyone's posts.
