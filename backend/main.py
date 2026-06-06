import os
import subprocess
import tempfile
import uuid
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.background import BackgroundTasks

app = FastAPI(title="PDF Master API")

# Allow CORS for local development from the frontend Vite server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For production, restrict this to the frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def remove_temp_file(path: str):
    try:
        if os.path.exists(path):
            os.remove(path)
    except Exception as e:
        print(f"Error removing temp file {path}: {e}")

@app.post("/api/compress")
async def compress_pdf(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="El archivo no es un PDF válido.")

    # Create temporary files for input and output
    fd_in, in_path = tempfile.mkstemp(suffix=".pdf")
    fd_out, out_path = tempfile.mkstemp(suffix=".pdf")

    try:
        # Write the uploaded file to disk
        with open(in_path, "wb") as f_in:
            f_in.write(await file.read())

        # Execute Ghostscript
        # -dPDFSETTINGS=/ebook applies 150dpi compression
        # Other options: /screen (72 dpi), /printer (300 dpi), /prepress (300 dpi, color preserving)
        command = [
            "gs",
            "-sDEVICE=pdfwrite",
            "-dCompatibilityLevel=1.4",
            "-dPDFSETTINGS=/ebook",
            "-dNOPAUSE",
            "-dQUIET",
            "-dBATCH",
            f"-sOutputFile={out_path}",
            in_path
        ]

        process = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        
        if process.returncode != 0:
            raise HTTPException(status_code=500, detail=f"Error durante la compresión: {process.stderr.decode()}")

        # Clean up files after the response is sent
        background_tasks.add_task(remove_temp_file, in_path)
        background_tasks.add_task(remove_temp_file, out_path)

        return FileResponse(
            out_path, 
            media_type="application/pdf", 
            filename=f"compressed_{file.filename}"
        )

    except Exception as e:
        # Cleanup on failure
        remove_temp_file(in_path)
        remove_temp_file(out_path)
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/health")
def health_check():
    return {"status": "ok"}
