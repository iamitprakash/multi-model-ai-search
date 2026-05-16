import chromadb
from sentence_transformers import SentenceTransformer
from PIL import Image
import os
import uuid

# Initialize ChromaDB client with local persistence
chroma_client = chromadb.PersistentClient(path="./chroma_data")
collection = chroma_client.get_or_create_collection(
    name="multimodal_search_l14",
    metadata={"hnsw:space": "cosine"} # cosine similarity is standard for CLIP
)

# Load the CLIP model
# This model maps both images and text to a 768-dimensional vector space
print("Loading CLIP model (this might take a minute...)")
model = SentenceTransformer('clip-ViT-L-14')

def get_text_embedding(text: str):
    """Generates an embedding for text."""
    return model.encode(text).tolist()

def get_image_embedding(image: Image.Image):
    """Generates an embedding for an image."""
    return model.encode(image).tolist()

def index_image(image_path: str, metadata: dict = None):
    """Embeds an image and adds it to ChromaDB."""
    try:
        img = Image.open(image_path)
        embedding = get_image_embedding(img)
        doc_id = str(uuid.uuid4())
        
        # We store the image path as the "document" and its embedding
        collection.add(
            ids=[doc_id],
            embeddings=[embedding],
            metadatas=[metadata or {"path": image_path}],
            documents=[image_path]
        )
        return doc_id
    except Exception as e:
        print(f"Error indexing image {image_path}: {e}")
        return None

def search_text(query: str, n_results: int = 5):
    """Searches for images using text."""
    query_embedding = get_text_embedding(query)
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=n_results
    )
    return results

def search_image(image_path: str, n_results: int = 5):
    """Searches for similar images using an image."""
    img = Image.open(image_path)
    query_embedding = get_image_embedding(img)
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=n_results
    )
    return results

def get_all_indexed(skip: int = 0, limit: int = 50):
    results = collection.get(limit=limit, offset=skip)
    return results
