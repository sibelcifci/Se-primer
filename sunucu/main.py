"""Kendi sunucumuzdaki tüketici. Yerelde: python -m uvicorn sunucu.main:app"""
import sys
from pathlib import Path

from fastapi import FastAPI
from pydantic import create_model, Field

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ortak import Model  # noqa: E402

model = Model()
# İstek şeması elle yazılmaz, config.json'daki sözleşmeden üretilir.
Girdi = create_model("Girdi", **{o["name"]: (float, Field(allow_inf_nan=False, description=o["label"])) for o in model.config["features"]})
app = FastAPI(title="Pod Day modeli")


@app.get("/")
def durum():
    return {"durum": "hazır", "onnx_sha256": model.config["onnx_sha256"]}


@app.post("/tahmin")
def tahmin(girdi: Girdi):
    p = model.olasilik(girdi.model_dump())
    return {"olasilik": p, "zorlaniyor": p >= model.config["esik"]}
