# AgriShare

AgriShare is a simple web app that connects farmers with nearby farm equipment owners. If you have a tractor, harvester, or rotavator sitting idle, you can list it with an hourly rate and location. Farmers looking to rent can find what's nearby on a map and reach out directly on WhatsApp — no middlemen involved.

I built this with rural accessibility in mind, so the whole interface works in English, Hindi, and Telugu.

## What it does

- **For equipment owners (`/owner`)**
  - List equipment with name, type (Tractor, Harvester, Rotavator), hourly rate, phone number, description, and a photo
  - Pin the location using GPS or by searching a village/city
  - View and delete existing listings using the phone number they were added with
- **For farmers (`/farmer`)**
  - Browse available machinery in a list view and on an interactive map
  - Filter by equipment type, search by location/name, or set a max hourly rate
  - Get Google Maps directions and message the owner directly on WhatsApp
- **Multi-language support**
  - Switch between English, Hindi, and Telugu from the navbar at any time

## Tech stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Leaflet, i18next, Axios
- **Backend:** Node.js, Express, MongoDB, Mongoose, Multer

## Project structure

```
.
├── client/        # React + Vite frontend
├── server/        # Express + MongoDB backend
│   ├── models/    # Mongoose schema (Equipment)
│   ├── routes/    # REST API routes
│   └── uploads/   # Uploaded equipment photos
└── package.json
```

## Running it locally

You'll need Node.js and MongoDB (either running locally or a MongoDB Atlas URI).

### 1. Install root dependency

```bash
npm install
```

### 2. Set up and start the backend

```bash
cd server
cp .env.example .env
npm install
npm start
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

By default, `.env` expects a local MongoDB instance at `mongodb://127.0.0.1:27017/agrishare` and runs on port `5000`. If you're using MongoDB Atlas, just swap `MONGO_URI` with your connection string.

### 3. Start the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Then open `http://localhost:5173` in your browser.

## API routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/equipment` | List equipment (supports `type`, `maxRate`, `search` query params) |
| `POST` | `/api/equipment` | Add a new listing (multipart form data with optional `image`) |
| `DELETE` | `/api/equipment/:id` | Delete a listing by ID |

## Notes

- Uploaded images are saved locally in `server/uploads/` and excluded from Git.
- Make sure `server/.env` is never committed — it's already listed in `.gitignore`.
