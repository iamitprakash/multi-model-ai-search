from fastapi import FastAPI, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
import os
import shutil
import search_engine

app = FastAPI(title="Multimodal Search API")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.post("/index")
async def index_endpoint(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
        
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    background_tasks.add_task(search_engine.index_image, file_path, {"filename": file.filename})
    return {"status": "processing", "message": "Image is being processed in the background", "path": file_path}

@app.post("/search/text")
async def search_text_endpoint(query: str = Form(...), n_results: int = Form(5)):
    results = search_engine.search_text(query, n_results)
    return process_results(results)

@app.post("/search/image")
async def search_image_endpoint(file: UploadFile = File(...), n_results: int = Form(5)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
        
    temp_path = os.path.join(UPLOAD_DIR, "temp_" + file.filename)
    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    results = search_engine.search_image(temp_path, n_results)
    os.remove(temp_path) # Clean up temp image
    return process_results(results)

@app.get("/images/{filename}")
async def get_image(filename: str):
    file_path = os.path.join(UPLOAD_DIR, filename)
    if os.path.exists(file_path):
        return FileResponse(file_path)
    raise HTTPException(status_code=404, detail="Image not found")

@app.get("/indexed")
async def get_indexed_images(skip: int = 0, limit: int = 50):
    results = search_engine.get_all_indexed(skip, limit)
    # Extract paths
    images = []
    if results and "documents" in results and results["documents"]:
        for doc in results["documents"]:
            if doc:
                images.append(doc)
    return {"images": images}

def process_results(results):
    response = []
    if not results or not results['documents'] or not results['documents'][0]:
        return response
        
    docs = results['documents'][0]
    distances = results['distances'][0] if 'distances' in results and results['distances'] else [0] * len(docs)
    metadatas = results['metadatas'][0] if 'metadatas' in results and results['metadatas'] else [{}] * len(docs)
    
    for doc, dist, meta in zip(docs, distances, metadatas):
        response.append({
            "path": doc, # this will be like 'uploads/filename.jpg'
            "filename": meta.get("filename", os.path.basename(doc)),
            "distance": dist # lower is more similar (if l2), for cosine similarity in chroma lower is better
        })
    return response

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
