# Dota Last Picker

Web app for Dota 2 hero recommendations, best gameplay examples (YouTube), and macro puzzle quizzes.

## Prerequisites

- **Node.js** 18+ and npm (for frontend)
- **Python** 3.10+ (for backend)

## Backend

1. Go to the backend folder and create a virtual environment:

   ```bash
   cd backend
   python -m venv venv
   ```

2. Activate the virtual environment:

   - **Windows (cmd):** `venv\Scripts\activate`
   - **Windows (PowerShell):** `venv\Scripts\Activate.ps1`
   - **macOS/Linux:** `source venv/bin/activate`

3. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

4. (Optional) Configure environment variables. Copy the example file and add your values:

   ```bash
   copy .env.example .env
   ```

   - **YOUTUBE_API_KEY** — required for the “Best Examples” page (YouTube videos). Get a key at [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
   - Other variables are optional; see `backend/.env.example` and `backend/config.py`.

5. Run the API server (from the `backend` directory):

   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

   API will be available at **http://localhost:8000**.  
   Interactive docs: **http://localhost:8000/docs**.

## Frontend

1. Go to the frontend folder and install dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. (Optional) To use a different API URL, set:

   ```bash
   set REACT_APP_API_URL=http://localhost:8000
   ```

   Default is `http://localhost:8000` if not set.

3. Start the development server:

   ```bash
   npm start
   ```

   The app will open at **http://localhost:3000**.

## Running the full app

1. Start the **backend** (in one terminal):

   ```bash
   cd backend
   venv\Scripts\activate
   uvicorn main:app --reload --port 8000
   ```

2. Start the **frontend** (in another terminal):

   ```bash
   cd frontend
   npm start
   ```

3. Open **http://localhost:3000** in your browser.
