# Semantix AI - Web AI Agent

An AI-powered web intelligence platform that transforms websites into searchable knowledge bases with natural language querying capabilities. Semantix enables users to scrape, process, and interactively chat with website content using semantic search and Google Gemini AI models.

## Screenshots

![Semantix Landing Page](/public/images/landing-page.webp)

_Landing page showcasing the main features and value proposition_

![Chat Interface](/public/images/chat-interface.webp)

_Interactive chat interface for querying processed website content_

## Table of Contents

- [About](#about)

- [Tech Stack](#tech-stack)

- [Features](#features)

- [What I Learned](#what-i-learned)

- [Usage](#usage)

- [API Routes](#api-routes)

- [Getting Started](#getting-started)

- [Prerequisites](#prerequisites)

- [Installation](#installation)

## About

Semanix is a full-stack AI application designed to bridge the gap between static web content and intelligent, searchable knowledge. The platform allows users to input any website URL, automatically extracts and processes the content, and creates an interactive chat interface where users can ask questions about the website's content in natural language.

The application is perfect for developers, researchers, content analysts, and anyone who needs to quickly extract insights from websites efficiently. By combining advanced web scraping techniques with AI-powered semantic search, Semantix transforms how we interact with web content.

## Tech Stack

### Frontend

- **Next.js 16** - React framework with App Router

- **React 19** - UI library with latest features

- **Tailwind CSS** - Utility-first CSS framework

- **Lucide React** - Icon library

- **Radix UI** - Headless primitives (Slot)

### Backend & AI

- **Google Gemini AI** - Text embeddings and language generation

- **Pinecone** - Vector database for semantic search

- **Cheerio** - Static HTML parsing and content extraction

## Features

### 🌐 **Static Web Scraping**

- Fetches and parses static HTML with Cheerio

- Extracts main content plus links, images, and contact emails

- Automatic content cleaning and optimization

- Public http(s) addresses only: localhost, private networks and cloud metadata addresses are refused, and every redirect is checked the same way

- Pages that render entirely in JavaScript are not supported

### 🧠 **AI-Powered Processing**

- Text chunking and embedding generation using Google Gemini

- Vector storage with Pinecone for semantic search

- Context-aware response generation

### 💬 **Natural Language Chat**

- Interactive chat interface for querying processed content

- Real-time processing feedback and status updates

- Contextual understanding of website content

### ⚡ **Performance Optimized**

- All chunks embedded in a single batched API call

- Content size limiting to prevent memory issues

- Batch upserts for efficient database interactions

- One Pinecone namespace per URL, replaced wholesale on re-scrape

## What I Learned

Building Semantix taught me valuable lessons about integrating modern web technologies with AI services:

### **AI Integration**

- Working with Google Gemini API for embeddings and text generation

- Understanding vector databases and semantic search principles

- Implementing efficient text chunking strategies for large content

### **Full-Stack Architecture**

- Next.js App Router patterns for organizing API routes and pages

- Managing complex state between frontend and backend services

- Error handling and timeout management for AI operations

### **Web Scraping Techniques**

- Static HTML extraction with Cheerio and main-content heuristics

- Content extraction and cleaning strategies

- Handling different website structures and content types

### **Performance Optimization**

- Batching embedding requests instead of sequential calls

- Vector database optimization strategies

- Memory management for large text processing

## Usage

1.  **Enter a URL**: Input any website URL in the URL input field

2.  **Processing**: Watch as the system scrapes, processes, and embeds the content

3.  **Chat**: Once processing is complete, start asking questions about the website content

4.  **Explore**: Use natural language to explore and discover insights from the processed content

The platform automatically handles content extraction, chunking, embedding generation, and vector storage, providing a seamless experience for users to interact with web content intelligently.

## API Routes

The playground uses two routes. Both take and return JSON. On failure they return `{ "error": "<message>" }` with a non-200 status.

These routes have no login and no rate limit. Before sharing a deployment widely, add a rate limit, for example a Vercel Firewall rule on `/api/*`.

### `POST /api/process`

Scrapes a website on the server, splits its text into chunks, embeds them with Gemini and stores them in Pinecone. Processing the same URL again replaces what was stored for it.

Request:

```json
{ "url": "https://example.com" }
```

Response (200):

```json
{ "url": "https://example.com/" }
```

The returned `url` is the normalized address the content is stored under. Send exactly this value to `/api/chat`.

| Status | When                                                                                                                                                               |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 400    | `url` is missing or is not a valid URL                                                                                                                             |
| 422    | The page cannot be used: not http(s), a private-network address, unknown or unreachable host, no answer within 10 seconds, not HTML, more than 3 redirects, an error status from the site, or too little text |
| 500    | Embedding or storing failed. Details are in the server log                                                                                                         |

Limits:

- Reads the first 5 MB of the page, and uses the first 50,000 characters of its text
- Stores at most 50 chunks of up to 800 characters per site
- Runs for at most 300 seconds (`maxDuration`)

### `POST /api/chat`

Answers a question from the 5 stored chunks that are closest to it.

Request:

```json
{ "query": "What does this site offer?", "url": "https://example.com/" }
```

Response (200):

```json
{ "response": "Markdown answer" }
```

If nothing is stored for `url`, `response` says so instead of answering.

| Status | When                                                                 |
| ------ | -------------------------------------------------------------------- |
| 400    | `query` or `url` is missing, or `query` is longer than 2,000 characters |
| 500    | Gemini or Pinecone failed. Details are in the server log             |

## Getting Started

### Prerequisites

Before running this project, make sure you have:

- **Node.js** (version 22 or higher)

- **npm** or **yarn** package manager

- **Google AI API key** for Gemini AI

- **Pinecone API key** and environment setup

### Installation

1.  **Clone the repository**

```bash
git clone https://github.com/asimar007/Semantix_Web-Intelligence_AI-Agent

cd Semantix_Web-Intelligence_AI-Agent
```

2.  **Install dependencies**

```bash

npm install

# or

yarn install

```

3.  **Set up environment variables**

Create a `.env` file in the root directory:

```env
GOOGLE_API_KEY=your_google_api_key

PINECONE_API_KEY=your_pinecone_api_key
```

4.  **Run the development server**

```bash

npm run dev

# or

yarn dev
```

5.  **Open the application**
    Navigate to [http://localhost:3000](http://localhost:3000) in your browser to see the application.
6.  **Start using Semantix**

Enter a website URL in the input field and begin exploring the AI-powered web intelligence capabilities!

---
