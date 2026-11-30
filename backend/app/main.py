from fastapi import FastAPI

app = FastAPI(title="Programación de producción")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
