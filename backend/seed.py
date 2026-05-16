import os
import requests
import search_engine

urls = {
    "dog.jpg": "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=500&q=60",
    "cat.jpg": "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=500&q=60",
    "red_car.jpg": "https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&w=500&q=60",
    "beach.jpg": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=500&q=60",
    "coffee.jpg": "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=500&q=60"
}

os.makedirs("uploads", exist_ok=True)

print("Downloading and indexing sample images...")
for filename, url in urls.items():
    filepath = os.path.join("uploads", filename)
    if not os.path.exists(filepath):
        response = requests.get(url)
        with open(filepath, "wb") as f:
            f.write(response.content)
    
    print(f"Indexing {filename}...")
    search_engine.index_image(filepath, {"filename": filename})

print("Done indexing sample images.")
