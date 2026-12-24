"""Python betiklerinin paylaştığı yollar, sütunlar ve ONNX çağrısı."""
import csv
import json
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

KOK = Path(__file__).resolve().parent
VERI, MODEL = KOK / "data" / "oturumlar.csv", KOK / "model"
OZELLIKLER = ["seviye", "karar_no", "onceki_yanlis_sayisi", "ipucu_sayisi",
              "ilk10sn_secenek_degistirme", "ilk10sn_tutor_soru_sayisi"]
SUTUNLAR = ["oturum_id", "kaynak", "nobet", *OZELLIKLER, "karar_suresi_sn", "yanlis_karar"]


def oku():
    with VERI.open(encoding="utf-8") as f:
        return list(csv.DictReader(f))


class Model:
    """model.onnx + config.json. Girdi sırasını kod değil sözleşme belirler."""

    def __init__(self, klasor=MODEL):
        import onnxruntime as ort
        self.config = json.loads((klasor / "config.json").read_text(encoding="utf-8"))
        self.oturum = ort.InferenceSession(str(klasor / "model.onnx"))

    def olasilik(self, girdi):
        import numpy as np
        x = np.array([[girdi[o["name"]] for o in self.config["features"]]], np.float32)
        return float(self.oturum.run(["probabilities"], {"input": x})[0][0][self.config["classes"].index("1")])
