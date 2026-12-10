# Elevate Labs

### AI-Powered Text-to-Speech Platform

Elevate Labs is a web-based text-to-speech application that converts written text into natural-sounding speech using the ElevenLabs API.

The platform provides a simple interface where users can enter text, select an AI voice, configure voice settings, generate speech and download the resulting audio.

## 1. Features

### AI Voice Generation
- Convert written text into speech.
- Access available AI voices through ElevenLabs.
- Select different voices.
- Choose a language.
- Adjust voice generation settings.
- Generate audio in MP3 format.

### Audio Player
- Play generated audio.
- Pause and resume playback.
- Stop audio playback.
- Control playback progress.
- View audio duration.
- Download generated audio.

### Text Tools
- Enter text for speech generation.
- Character counter.
- Copy text.
- Clear text.
- Input validation.

### Voice Selection
- Load available voices from the ElevenLabs API.
- Search for voices.
- Filter voices using available categories.
- Select a preferred voice.

### User Interface
- Responsive design.
- Dark and light themes.
- Mobile navigation.
- Animated interface elements.
- Feature descriptions.
- How It Works section.
- Use Cases section.
- Frequently Asked Questions.
- Contact section.

### Generation History
- Display recent generation details.
- Show selected voice information.
- Display generation timestamps.

History is maintained for the current browser session.

## 2. Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Webpage structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Backend API |
| ElevenLabs API | AI voice generation |
| dotenv | Environment variable management |
| CORS | Cross-origin request handling |
| express-rate-limit | API request rate limiting |
| Git | Version control |
| GitHub | Source code hosting |

## 3. Project Structure

```text
Elevate-Labs-intern-Task_1/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── package-lock.json
│   └── .env.example
│
├── datasets/
│   └── README.md
│
├── screenshots/
│   ├── homepage.png
│   ├── voice-studio.png
│   ├── audio-player.png
│   ├── features.png
│   └── responsive-view.png
│
├── index.html
├── style.css
├── script.js
├── favicon.svg
├── README.md
└── .gitignore
```

### File Description

- `index.html`: Contains the webpage structure and sections.
- `style.css`: Contains visual styling, animations and responsive layouts.
- `script.js`: Handles user interactions, voice selection, API communication and audio playback.
- `favicon.svg`: Website icon.
- `server.js`: Handles backend requests and ElevenLabs API communication.
- `package.json`: Contains backend dependencies and scripts.
- `.env`: Stores private environment configuration.
- `.env.example`: Provides an example environment configuration.
- `.gitignore`: Prevents sensitive and unnecessary files from being tracked by Git.

## 4. Application Architecture

The application follows a frontend-backend architecture.

**Frontend:**
The user interacts with the website through the browser.

**Backend:**
The Node.js and Express server receives requests from the frontend and communicates with the ElevenLabs API.

**ElevenLabs API:**
The API processes the submitted text and generates speech audio.

**Audio Response:**
The backend returns the generated audio to the frontend, where users can play and download it.

### Application Flow

```text
        User
         |
         v
    Elevate Labs
      Frontend
         |
         v
    Express Backend
         |
         v
    ElevenLabs API
         |
         v
    Generated Audio
         |
         v
    Audio Player
         |
         v
    Play / Download
```

## 5. Installation and Setup

### Prerequisites

Install the following:

- Node.js (version 18 or above)
- npm
- Visual Studio Code
- A modern web browser
- An ElevenLabs API account

### Step 1: Clone the Repository

```bash
git clone https://github.com/TenaliLokesh-tech/Elevate-Labs-intern-Task_1.git
```

Navigate into the project:

```bash
cd Elevate-Labs
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the backend folder.

Add:

```env
ELEVENLABS_API_KEY=YOUR_ELEVENLABS_API_KEY
PORT=5000
ALLOWED_ORIGINS=http://127.0.0.1:5500,http://localhost:5500,http://127.0.0.1:5501,http://localhost:5501
```

Replace the placeholder with your own ElevenLabs API key.

**Important:** Never upload the `.env` file or share your API key publicly.

### Step 4: Start the Backend

From the backend directory, run:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

### Step 5: Start the Frontend

Open the project folder in Visual Studio Code.

Use the Live Server extension to open `index.html`.

The frontend should connect to the backend automatically.

## 6. Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Checks backend availability |
| GET | `/api/voices` | Retrieves available ElevenLabs voices |
| POST | `/api/generate` | Generates speech audio |

### Generate Speech

Endpoint:

```text
POST /api/generate
```

Example request:

```json
{
  "text": "Welcome to Elevate Labs",
  "voiceId": "VOICE_ID"
}
```

The backend processes the request and returns generated audio in MP3 format.

## 7. Security

The application includes the following security measures:

- API key stored in backend environment variables.
- API key is not included in frontend JavaScript.
- CORS origin restrictions.
- API request rate limiting.
- Input validation.
- Maximum text length validation.
- JSON request size restrictions.
- Environment files excluded through `.gitignore`.

## 8. Responsive Design

The website is designed to support:

- Desktop computers.
- Laptops.
- Tablets.
- Mobile phones.

The layout adjusts to different screen sizes to provide a consistent user experience.

## 9. Testing

The application has been tested for:

- Homepage and navigation functionality.
- Dark and light themes.
- Voice loading and selection.
- Text-to-speech generation.
- Audio playback and downloading.
- Generation history.
- Backend API communication.
- Input validation.
- CORS configuration.
- Responsive layouts.
- Chrome, Edge and Firefox compatibility.

Lighthouse test results:

| Category | Score |
|---|---:|
| Performance | 95 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

Scores may vary depending on the testing environment and device.
## Application Screenshots
### Homepage
![Homepage](screenshots/homepage.png)

### AI Voice Studio
![Voice Studio](screenshots/voice-studio.png)

### Generated Audio Player
![Audio Player](screenshots/audio-player.png)

### Features
![Features](screenshots/features.png)

### Responsive Design
![Responsive View](screenshots/responsive-view.png)

## 10. Future Scope

Potential improvements include:

- User accounts and authentication.
- Persistent generation history.
- Additional audio export formats.
- More voice customization options.
- Cloud-based audio storage.
- Usage analytics.

## 11. Credits

**Project:** Elevate Labs  
**AI Voice Technology:** ElevenLabs  
**Frontend:** HTML, CSS and JavaScript  
**Backend:** Node.js and Express.js

---

Elevate Labs provides an accessible interface for AI-powered text-to-speech generation, combining frontend interaction, backend processing and external AI services.