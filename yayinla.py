"""Eşiği geçmiş modeli Hugging Face'e yükler, oyunu o commit'e sabitler: python yayinla.py

Önce bir kez: hf auth login (write yetkili token)."""
import hashlib
import json
import sys
import urllib.request

from huggingface_hub import HfApi

from ortak import KOK, MODEL

api = HfApi()
config = json.loads((MODEL / "config.json").read_text(encoding="utf-8"))
ozet = hashlib.sha256((MODEL / "model.onnx").read_bytes()).hexdigest()
m = config["metrics"]["capraz_dogrulama"]
if ozet != config["onnx_sha256"] or any(m[k] < config["kabul_esikleri"][k] for k in ("dogruluk", "duyarlilik")):
    sys.exit("✗ model/ klasörü eşiği geçen eğitimin çıktısı değil. Önce: python train.py")

repo = f"{api.whoami()['name']}/pod-day-yanlis-karar"
api.create_repo(repo, exist_ok=True)
surum_yolu = KOK / "surum.json"
surum = json.loads(surum_yolu.read_text(encoding="utf-8"))
c = api.upload_folder(repo_id=repo, folder_path=MODEL, commit_message=f"{surum['surum']}: doğruluk {m['dogruluk']}, recall {m['duyarlilik']}")
taban = f"https://huggingface.co/{repo}/resolve/{c.oid}/"
if hashlib.sha256(urllib.request.urlopen(taban + "model.onnx", timeout=60).read()).hexdigest() != ozet:
    sys.exit("✗ İndirilen dosya yüklenenle aynı değil, surum.json değiştirilmedi")
surum_yolu.write_text(json.dumps(surum | {"sha256": ozet, "taban_url": taban}, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
print(f"✓ Yayınlandı: {taban}model.onnx")
