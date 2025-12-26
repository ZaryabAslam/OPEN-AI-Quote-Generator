# AI Quote Generator (Next.js 14)

Simple AI-powered quote generator built with Next.js 14 and OpenAI.

## What is inside
- A single page app with:
  - Heading "AI Quote Generator"
  - Tone dropdown (Motivational, Funny, Inspirational)
  - "Generate Quote" button
  - Quote display area
  - Loading spinner while fetching
- API route `/api/generateQuote` that calls OpenAI (server-side)

## Setup

1. Install Node 18+ (recommended). If you have node version issues, use nvm to install and switch:
   ```bash
   # Install nvm (if not installed)
   curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.5/install.sh | bash
   # Restart your terminal, then:
   nvm install 18
   nvm use 18
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file in the project root and add your OpenAI key:
   ```env
   OPENAI_API_KEY=sk-REPLACE_WITH_YOUR_KEY
   ```

4. Run the dev server:
   ```bash
   npm run dev
   # open http://localhost:3000
   ```

## Notes
- The API route uses the OpenAI Chat Completions endpoint (`gpt-3.5-turbo`) via `fetch` — no additional OpenAI SDK is required.
- Make sure your Node version is >=18 so that `fetch` is available in the Node runtime that Next.js uses.
- `.env.local.example` is included.

## Command to create Next.js 14 project (if you want to start fresh)
```
npx create-next-app@14 my-app
```
