
# AtmosIQ – Weather Intelligence Dashboard

AtmosIQ is a full-stack weather intelligence platform that provides real-time weather information, global weather monitoring, air quality insights, weather forecasts and AI-powered assistance.

## Features

- Real-time weather search by city.
- Current location weather using geolocation.
- Global weather intelligence map.
- Hourly weather analytics.
- 7-day weather forecasts.
- Air quality monitoring.
- AI-powered weather assistant.
- Weather advisories.
- Favorite cities and recent search history.
- Persistent settings and measurement preferences.
- Responsive dashboard interface.

## Technology Stack

### Frontend
- React
- Vite
- JavaScript
- CSS
- Recharts
- React Leaflet
- Lucide React

### Backend
- Node.js
- Express.js
- Axios
- Express Rate Limit
- OpenAI SDK (Groq API integration)

### External APIs
- Open-Meteo Weather API
- Open-Meteo Geocoding API
- Open-Meteo Air Quality API
- Groq API for AI-powered responses

## Project Structure

```text
AtmosIQ/
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/govaish08-png/APIConnect-Weather-Dashboard.git
cd APIConnect-Weather-Dashboard
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
```

Start the backend:

```bash
npm run dev
```

Use `npm start` if the backend package does not define a development script.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

http://localhost:5173

## API Security and Error Handling

- API credentials are stored in backend environment variables.
- Environment files are excluded from Git.
- Express rate limiting protects API routes.
- Centralized error handling provides consistent error responses.
- Input validation is implemented for API requests.

## API Authentication Note

Open-Meteo provides public weather endpoints that do not require OAuth authentication. OAuth concepts were explored as part of the advanced API learning objectives rather than being falsely represented as an authentication requirement for Open-Meteo.

## Production Build

To generate the frontend production build:

```bash
cd frontend
npm run build
```

The production files are generated in the `frontend/dist` directory.

## Developer

**Gourav Vaishnav**

GitHub: https://github.com/govaish08-png

## Internship Project

Developed as part of the Full Stack Development Internship at Cognifyz Technologies.

---

*AtmosIQ – Weather intelligence, made smarter.*
