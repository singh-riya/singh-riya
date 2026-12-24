from fastapi.staticfiles import StaticFiles
from api.analyze import app
app.mount("/", StaticFiles(directory="public", html=True), name="public")
