<div align="center">
  <h1>📄 PDF Master</h1>
  <p><strong>La herramienta definitiva para manipular tus archivos PDF localmente.</strong></p>
</div>

## ¿Qué es PDF Master?

PDF Master es una aplicación web Full-Stack diseñada para ofrecer herramientas rápidas y potentes para la gestión de archivos PDF, manteniendo la privacidad de tus documentos. Todo se ejecuta en tu propia computadora mediante Docker, sin necesidad de subir tus archivos sensibles a la nube.

### ✨ Funcionalidades Principales

*   **Unir (Combine):** Selecciona múltiples archivos PDF y fusiónalos en un único documento.
*   **Dividir (Split):** Corta un PDF grande en partes más pequeñas especificando la página de corte.
*   **Comprimir (Compress):** Reduce drásticamente el peso de tus PDFs utilizando Ghostscript de forma nativa en el backend para optimizar imágenes y estructuras (150dpi), logrando archivos ligeros sin perder legibilidad.

---

## 🚀 Instalación y Uso Rápido

La aplicación completa está orquestada con **Docker Compose**, lo que significa que no necesitas instalar NodeJS, Python, ni dependencias complicadas. 

### 1. Requisitos Previos: Instalar Docker

Si no tienes Docker instalado, sigue estas instrucciones según tu sistema operativo:

#### 🪟 Windows
1. Descarga el instalador desde la página oficial: [Docker Desktop para Windows](https://docs.docker.com/desktop/install/windows-install/).
2. Sigue el asistente de instalación (asegúrate de tener WSL 2 habilitado si te lo pregunta).
3. Una vez finalizado, abre la aplicación "Docker Desktop" para que el motor empiece a correr.

#### 🐧 Linux (Ubuntu/Debian)
Abre tu terminal y ejecuta:
```bash
# Actualizar repositorios
sudo apt-get update

# Instalar Docker
sudo apt-get install docker.io docker-compose-v2 -y

# (Opcional) Agregar tu usuario al grupo docker para no usar sudo
sudo usermod -aG docker $USER
```
*(Si usaste el comando usermod, cierra sesión y vuelve a entrar).*

---

### 2. Levantar la Aplicación

Una vez que tengas Docker funcionando, abre tu terminal en la carpeta principal de este proyecto (donde se encuentra este archivo `README.md`) y ejecuta:

```bash
docker compose up -d
```

> **Nota:** La primera vez que ejecutes este comando, Docker descargará las imágenes de Python y Nginx, por lo que puede demorar un par de minutos dependiendo de tu conexión a internet. Las siguientes veces será instantáneo.

### 3. ¡Usar la Herramienta!

Cuando la terminal te indique que los contenedores están iniciados (`Running`), simplemente abre tu navegador web favorito y entra a:

👉 **[http://localhost:8080](http://localhost:8080)**

Para detener la aplicación cuando termines de usarla, vuelve a la terminal y ejecuta:
```bash
docker compose down
```

---

## 🛠️ Arquitectura Técnica

*   **Frontend:** React 18 + Vite + TailwindCSS v4. Orquestado a través de Nginx multi-stage.
*   **Backend:** Python 3.11 + FastAPI + Ghostscript. Orquestado en un contenedor Linux liviano.
*   **Gestión de archivos temporales:** Limpieza automática mediante `BackgroundTasks` de FastAPI para asegurar un consumo mínimo de disco.
