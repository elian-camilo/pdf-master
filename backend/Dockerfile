FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies (Ghostscript)
RUN apt-get update && apt-get install -y --no-install-recommends \
    ghostscript \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source code
COPY . .

# Expose the API port
EXPOSE 8000

# Command to run the application
CMD ["fastapi", "run", "main.py", "--port", "8000", "--host", "0.0.0.0"]
