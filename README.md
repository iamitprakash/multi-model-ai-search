# Multimodal AI Search Engine

A full-stack Multimodal AI Search application that allows users to search through images using natural language queries or other images. It leverages Machine Learning embeddings to understand the semantic meaning of text and visual data.

## Features
- **Semantic Text Search:** Search for images using descriptive phrases (e.g., "a red car in the rain").
- **Image-to-Image Search:** Upload an image to find visually and conceptually similar images in the database.
- **Asynchronous Processing:** Uploads are processed instantly via FastAPI BackgroundTasks so the UI never blocks.
- **Modern UI:** Built with React, featuring a glassmorphism design system and drag-and-drop support.
- **Local & Private:** Everything, including the vector database and AI models, runs locally on your machine.

## Technology Stack
- **Backend**: Python, FastAPI
- **AI Model**: `clip-ViT-L-14` (via `sentence-transformers`) for generating 768-dimensional embeddings.
- **Vector Database**: ChromaDB (persistent local storage).
- **Frontend**: React (Vite) + Vanilla CSS.

---

## 🚀 Getting Started

### Prerequisites
- Python 3.9+
- Node.js 18+

### 1. Backend Setup
The backend runs the AI engine and the FastAPI server.

```bash
# Navigate to the backend directory
cd backend

# Create a virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install fastapi chromadb sentence-transformers pillow uvicorn python-multipart pydantic requests

# (Optional) Seed the database with sample images
python seed.py

# Start the API server
uvicorn main:app --reload
```
*The API will be available at `http://localhost:8000`*

### 2. Frontend Setup
The frontend is a React application built with Vite.

```bash
# Open a new terminal and navigate to the frontend directory
cd frontend

# Install Node modules
npm install

# Start the development server
npm run dev
```
*The Web App will be available at `http://localhost:5173`*

---

## How it Works
1. **Indexing:** When you upload an image, the `clip-ViT-L-14` model analyzes it and converts its visual features into a 768-dimensional vector (a list of numbers). This vector is stored in ChromaDB.
2. **Searching:** When you search using text, the same CLIP model converts your text into a vector. ChromaDB then performs a mathematical "Nearest Neighbor" search (using Cosine Similarity) to find the image vectors that are closest to your text vector in the 768-dimensional space.
