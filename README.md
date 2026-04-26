# TalentScout AI

TalentScout AI is a modern, AI-powered talent matching and sourcing application. It leverages Google's Gemini AI to parse job descriptions, evaluate candidates from a talent pool, and generate actionable recruiter briefings. The application provides a seamless, dynamic user interface for recruiters to discover, engage, and shortlist top talent.

## 🏗 Architecture

The application is built using a modern frontend stack without the need for a dedicated backend, utilizing client-side API calls to Gemini:

- **Frontend Framework**: [React 19](https://react.dev/) via [Vite](https://vitejs.dev/) for fast development and optimized builds.
- **Styling**: Vanilla CSS with a customized design system (CSS variables, flexbox/grid layouts) tailored for a premium, dark-mode SaaS aesthetic.
- **State Management**: React Hooks (`useState`, `useEffect`) managing complex workflows across multiple components within a single page application architecture. LocalStorage is used for persisting API keys and candidate pools.
- **AI Integration**: [Google Gemini API](https://ai.google.dev/) (`gemini-1.5-flash` / `gemini-pro`). A dedicated `gemini.js` service handles prompt construction, parsing structured JSON outputs, and managing API interactions.

## 🔄 Workflow

The core functionality of TalentScout AI is broken down into intuitive steps:

1. **Setup**: The user provides their Google Gemini API key via a secure modal. The key is stored locally in the browser.
2. **Pool Management**: Recruiters can upload candidate data or use the fallback synthetic candidate generator if a pool is not available.
3. **Parse JD**: The recruiter pastes a Job Description (JD). The AI extracts key requirements, skills, domain, and experience into structured data.
4. **Discover & Engage**: The AI acts as a talent matcher. It evaluates candidates in the pool against the parsed JD, returning a scored list with detailed explanations (✓ matches and △ gaps). Recruiters can "engage" with top candidates via an interactive engagement flow. **Strategic Feature:** For rapid iteration and initial development, the candidate's responses are simulated by a sophisticated AI agent. This innovative approach allows teams to instantly test engagement strategies, validate the platform's end-to-end workflow, and showcase the full product lifecycle without waiting for live messaging API integrations.
5. **Shortlist Dashboard**: Based on the candidate match scores and engagement interest levels, a final shortlist is created. The AI generates a customized "Recruiter Briefing" summarizing top picks, risks, and next steps.

## 🛠️ Development Stack & Tools

This application was rapidly developed and prototyped using a combination of modern frameworks and AI-assisted coding tools:

- **Frontend Core**: **React 19** & **Vite**. Chosen for lightning-fast HMR (Hot Module Replacement), modern syntax support, and optimized production builds.
- **Styling**: **Vanilla CSS**. We used a customized token-based design system in `index.css` to create a premium SaaS aesthetic without the overhead of heavy utility libraries.
- **Data Parsing & Generation**: **Google Gemini API** (`gemini-1.5-flash`). Used extensively for parsing unstructured JD text, generating synthetic candidate data, and powering the simulation agent.
- **AI Coding Assistant**: The development process was heavily accelerated using an **Agentic AI Coding Assistant**, which helped architect the frontend components, write the API integration logic, and structure the UI layout through pair-programming.

## 🚀 Local Setup Instructions

Follow these steps to run the application on your local machine:

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- A Google Gemini API Key. You can get one from [Google AI Studio](https://aistudio.google.com/app/apikey).

### 1. Project Directory

Ensure you are in the root directory of the project:

```bash
cd deccan_ai_project
```

### 2. Install Dependencies

Install the required Node packages using npm:

```bash
npm install
```

### 3. Start the Development Server

Run the Vite development server:

```bash
npm run dev
```

The application will typically be available at `http://localhost:5173/`. Open this URL in your web browser.

### 4. Provide your API Key

When the application loads, it will prompt you for a Gemini API key. Enter your key to start using the AI features. The key is safely saved in your browser's `localStorage` for future sessions.

## ☁️ Deployment on Vercel

The application is fully configured for deployment on [Vercel](https://vercel.com/). A `vercel.json` file is included, which ensures that client-side routing works correctly for Single Page Applications (SPAs).

1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket).
2. Log in to Vercel and create a **New Project**.
3. Import your repository. Vercel will automatically detect that it is a Vite project and configure the build command (`npm run build`) and output directory (`dist`).
4. Click **Deploy**. Vercel will build and host your application automatically.

*Note: Since the API key is provided client-side by the end-user via the UI, no specific environment variables are strictly required during the Vercel build process for the application to function.*
