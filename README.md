# 📺 YT Clone

**A full-stack YouTube clone** — upload, stream, comment, like and discover videos in a modern, responsive web application.

> Status: 🚧 Actively in development · [Issues](https://github.com/YashLadlapure/yt-clone/issues) · [Roadmap](#-roadmap)

---

## ✨ Features

### 🎥 Video & Streaming
- Chunked **video uploads** with progress tracking
- Server-side **transcoding** (FFmpeg) with multiple quality levels
- **Adaptive HLS streaming** playback
- Custom **thumbnails** (auto-generated or user-uploaded)
- Full video metadata: title, description, tags, category and visibility

### 🔐 Accounts & Channels
- **Email/password authentication** with JWT tokens and bcrypt hashing
- **Channel pages** with avatar, banner, bio and subscriber count
- **Subscriptions** and a personalized **home feed**
- **Watch Later** and custom **playlists**

### 💬 Engagement
- **Likes & dislikes** on every video
- **Threaded comments** with replies
- **Search** across titles, descriptions, tags and channels, plus trending videos

### 🖥️ Platform
- Responsive UI — mobile, tablet and desktop
- Dark & light themes
- Paginated APIs and client-side caching for fast navigation
- Admin area for content moderation

## 🧰 Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18 · TypeScript · Vite · Tailwind CSS |
| **Video player** | react-player + hls.js |
| **State management** | Redux Toolkit |
| **Backend** | Node.js · Express |
| **Database** | MongoDB (Mongoose ODM) |
| **Auth** | JWT + bcrypt |
| **File storage** | AWS S3 (MinIO for local development) |
| **Transcoding** | FFmpeg |
| **API docs** | Swagger / OpenAPI 3 |
| **Containerization** | Docker |
| **CI/CD** | GitHub Actions |

## 📁 Project Structure

```
yt-clone/
├── client/               # React frontend
│   ├── src/
│   │   ├── components/   # Reusable UI (VideoCard, Player, Comments…)
│   │   ├── pages/        # Home, Watch, Upload, Channel, Search
│   │   ├── store/        # Redux slices
│   │   ├── services/     # API client
│   │   └── App.tsx
│   └── vite.config.ts
├── server/               # Express API
│   ├── src/
│   │   ├── routes/       # /videos, /users, /comments, /uploads
│   │   ├── controllers/  # Request handlers
│   │   ├── models/       # Mongoose schemas
│   │   ├── middleware/   # Auth, error handling, rate limiting
│   │   ├── services/     # Transcoding, S3 storage
│   │   └── index.ts
│   └── package.json
├── docker-compose.yml    # API + client + MongoDB + MinIO
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 20
- npm (or yarn / pnpm)
- Docker + Docker Compose (for local MongoDB & object storage)
- FFmpeg installed locally (used for transcoding uploads)

### 1. Clone the repository
```bash
git clone https://github.com/YashLadlapure/yt-clone.git
cd yt-clone
```

### 2. Start infrastructure
```bash
docker compose up -d   # MongoDB + MinIO (S3-compatible storage)
```

### 3. Configure environment variables
```bash
cp server/.env.example server/.env
```

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | API server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/ytclone` |
| `JWT_SECRET` | Secret used to sign JWTs | *(long random string)* |
| `S3_ENDPOINT` | S3 / MinIO endpoint | `http://localhost:9000` |
| `S3_ACCESS_KEY` | S3 access key | `minioadmin` |
| `S3_SECRET_KEY` | S3 secret key | `minioadmin` |
| `S3_BUCKET` | Bucket for videos & thumbnails | `ytclone` |
| `FFMPEG_PATH` | Path to the FFmpeg binary | `/usr/bin/ffmpeg` |

### 4. Install & run the API
```bash
cd server
npm install
npm run dev        # http://localhost:5000
```

### 5. Install & run the client
```bash
cd ../client
npm install
npm run dev        # http://localhost:5173
```

## 📜 Available Scripts

| Location | Command | Description |
| --- | --- | --- |
| `server` | `npm run dev` | Start the API in watch mode |
| `server` | `npm start` | Start the API in production mode |
| `server` | `npm test` | Run the Jest test suite |
| `client` | `npm run dev` | Start the Vite dev server |
| `client` | `npm run build` | Production build to `dist/` |
| `client` | `npm run lint` | ESLint + Prettier check |

## 🔌 API Overview

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account | – |
| `POST` | `/api/auth/login` | Sign in, returns a JWT | – |
| `GET` | `/api/videos` | List videos (pagination, filters) | – |
| `GET` | `/api/videos/:id` | Video details | – |
| `POST` | `/api/videos` | Create video metadata | ✅ |
| `PATCH` | `/api/videos/:id` | Update / delete a video | ✅ (owner) |
| `POST` | `/api/uploads` | Start a chunked upload session | ✅ |
| `GET` | `/api/comments?videoId=` | List comments for a video | – |
| `POST` | `/api/comments` | Add a comment or reply | ✅ |
| `POST` | `/api/videos/:id/like` | Like / unlike a video | ✅ |
| `GET` | `/api/users/:id` | Channel information | – |
| `POST` | `/api/subscriptions` | Subscribe / unsubscribe | ✅ |
| `GET` | `/api/search?q=` | Search videos and channels | – |

Full interactive Swagger / OpenAPI documentation is served at `/api/docs` once the server is running.

## 🗺️ Roadmap

- [ ] Live streaming support
- [ ] Short-form vertical videos
- [ ] Recommendation engine (view history + embeddings)
- [ ] Subtitles & multi-language audio
- [ ] Creator analytics dashboard
- [ ] Mobile app (React Native / Flutter)

## 🛡️ License

Distributed under the [MIT License](LICENSE).

## 🙏 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/amazing-feature`
3. Commit using [Conventional Commits](https://www.conventionalcommits.org/): `git commit -m 'feat: add amazing feature'`
4. Push and open a pull request

## ⭐ Acknowledgements

Built for learning purposes — not affiliated with YouTube or Google.
