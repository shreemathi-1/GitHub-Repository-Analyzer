# GitHub Repository Analyzer

An **AI-powered platform for understanding and exploring GitHub repositories**, designed to help developers quickly understand unfamiliar codebases.

## Features

* **Repository Analysis** — Analyzes GitHub repositories and generates project architecture insights and summaries.
* **Structure Visualization** — Displays the repository's folder and file structure for easier navigation.
* **AI-Powered Explanations** — Generates contextual explanations for folders and files using the Gemini API.
* **Project Summary** — Provides a concise overview of the repository's purpose and organization.
* **Secure Authentication** — Supports Google OAuth for user authentication and GitHub repository access.

## How It Works

```text
User Login
    ↓
Google OAuth
    ↓
Select GitHub Repository
    ↓
Fetch Repository Data
    ↓
Analyze Structure
    ↓
Gemini API
    ↓
Architecture & File/Folder Insights
    ↓
Visualize Repository + Project Summary
```

## Tech Stack

**Frontend:** React, TypeScript
**Backend:** Node.js, Express.js
**APIs:** GitHub API, Gemini API
**Authentication:** Google OAuth
**Deployment:** Vercel

## Use Case

Useful for **new developers, team members, and contributors** who need to quickly understand an existing GitHub codebase before working on it.

## Future Enhancements

* Code-level explanations
* Dependency and technology detection
* Repository complexity analysis
* AI-powered code search
* Contribution and onboarding insights
