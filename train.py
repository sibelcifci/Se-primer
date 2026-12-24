"""Eğit, ölç, eşiği geçerse paketle: python train.py

Eşikler spec.md'den gelir ve eğitimden önce yazılmıştır. Biri tutmazsa betik 1 koduyla durur,
model/ klasörüne dokunmaz."""
import hashlib
import json
import sys

import numpy as np
import onnxruntime as ort
import pandas as pd
import sklearn
from skl2onnx import to_onnx
from skl2onnx.common.data_types import FloatTensorType
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, recall_score, roc_auc_score
from sklearn.model_selection import StratifiedGroupKFold, cross_val_predict
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from ortak import KOK, MODEL, OZELLIKLER, VERI

TOHUM, ESIK = 13, 0.5
KABUL = {"dogruluk": 0.70, "duyarlilik": 0.60}
ONNX_TOLERANS = 1e-4
ETIKET = {"seviye": "Seviye (0 yeni, 1 orta, 2 deneyimli)", "karar_no": "Karar no", "onceki_yanlis_sayisi": "Önceki yanlış sayısı",
          "ipucu_sayisi": "Açılan ipucu", "ilk10sn_secenek_degistirme": "İlk 10 sn seçenek değiştirme", "ilk10sn_tutor_soru_sayisi": "İlk 10 sn tutor sorusu"}


def olc(y, p):
    t = (p >= ESIK).astype(int)
    return {"dogruluk": round(float(accuracy_score(y, t)), 4), "duyarlilik": round(float(recall_score(y, t, zero_division=0)), 4),
            "auc": round(float(roc_auc_score(y, p)), 4) if len(set(y)) == 2 else None, "satir": int(len(y))}


def main():
    veri = pd.read_csv(VERI)
    X, y, grup = veri[OZELLIKLER], veri["yanlis_karar"], veri["oturum_id"]
    gercek = (veri["kaynak"] == "gercek").to_numpy()
    model = make_pipeline(StandardScaler(), LogisticRegression(random_state=TOHUM))
    kat = StratifiedGroupKFold(n_splits=5, shuffle=True, random_state=TOHUM)
    p = cross_val_predict(model, X, y, groups=grup, cv=kat, method="predict_proba")[:, 1]
    taban = cross_val_predict(DummyClassifier(strategy="most_frequent"), X, y, groups=grup, cv=kat)

    metrik = {"capraz_dogrulama": olc(y, p), "en_sik_sinif_dogrulugu": round(float(accuracy_score(y, taban)), 4),
              "yalniz_gercek": olc(y[gercek], p[gercek]) if gercek.any() else None}
    print(json.dumps(metrik, indent=2, ensure_ascii=False))
    kalan = [f"{k} {metrik['capraz_dogrulama'][k]} < {v}" for k, v in KABUL.items() if metrik["capraz_dogrulama"][k] < v]
    if kalan:
        sys.exit("✗ Eşik geçilemedi, model yayınlanmadı: " + ", ".join(kalan))

    model.fit(X, y)
    onnx = to_onnx(model, initial_types=[("input", FloatTensorType([None, len(OZELLIKLER)]))],
                   options={id(model): {"zipmap": False}}, target_opset=17).SerializeToString()
    p_onnx = ort.InferenceSession(onnx).run(["probabilities"], {"input": X.to_numpy(np.float32)})[0]
    fark = float(np.abs(p_onnx - model.predict_proba(X)).max())
    if fark > ONNX_TOLERANS:
        sys.exit(f"✗ ONNX çıktısı sklearn'den {fark:.1e} sapıyor, model yayınlanmadı")

    ozet = hashlib.sha256(onnx).hexdigest()
    config = {
        "title": "Pod Day: yanlış karar olasılığı", "target": "yanlis_karar", "classes": ["0", "1"],
        "class_labels": {"0": "doğru karar", "1": "yanlış karar"}, "esik": ESIK,
        "features": [{"name": c, "label": ETIKET[c], "type": "number", "minimum": int(X[c].min()), "maximum": int(X[c].max()), "example": float(X[c].iloc[0])} for c in OZELLIKLER],
        "input": {"name": "input", "type": "float32", "shape": [None, len(OZELLIKLER)]},
        "output": {"name": "probabilities", "type": "float32", "shape": [None, 2]},
        "metrics": metrik, "kabul_esikleri": {**KABUL, "onnx_fark": ONNX_TOLERANS},
        "veri": {"gercek_oturum": int(grup[gercek].nunique()), "sentetik_oturum": int(grup[~gercek].nunique()),
                 "sha256": hashlib.sha256(VERI.read_bytes().replace(b"\r\n", b"\n")).hexdigest()},
        "katsayilar_olcekli": dict(zip(OZELLIKLER, [round(float(k), 3) for k in model[-1].coef_[0]])),
        "seed": TOHUM, "sklearn_version": sklearn.__version__, "python_version": ".".join(map(str, sys.version_info[:2])), "onnx_sha256": ozet,
    }
    MODEL.mkdir(exist_ok=True)
    (MODEL / "model.onnx").write_bytes(onnx)
    (MODEL / "config.json").write_text(json.dumps(config, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    (MODEL / "README.md").write_text(kart(config), encoding="utf-8", newline="\n")
    surum_yolu = KOK / "surum.json"
    surum = json.loads(surum_yolu.read_text(encoding="utf-8")) if surum_yolu.exists() else {"surum": "v2.0", "yayin_yuzdesi": 100}
    if surum.get("sha256") != ozet:  # yeni model henüz yayınlanmadı, repodaki kopya kullanılır
        surum |= {"sha256": ozet, "taban_url": None}
        surum_yolu.write_text(json.dumps(surum, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    print(f"✓ Eşik geçildi, model paketlendi (ONNX farkı {fark:.1e})")


def kart(c):
    m, g, v = c["metrics"]["capraz_dogrulama"], c["metrics"]["yalniz_gercek"], c["veri"]
    satir = lambda ad, k: f"| {ad} | {m[k]} | {g[k] if g else 'yok'} |"
    sonuc = ("Bu sürümde gerçek oturum yok. Metrikler yalnızca sentetik kuralın ne kadar öğrenildiğini gösterir, gerçek oyunculardaki başarıyı göstermez."
             if not g else f"Gerçek satır sayısı {g['satir']}. Bu kadar az satırda metrik birkaç karar değişince belirgin oynar.")
    return f"""---
license: mit
language: tr
library_name: onnx
pipeline_tag: tabular-classification
tags: [onnx, sklearn, tabular-classification, education]
---

# {c['title']}

Pod Day oyununda, sahnenin 10. saniyesinde oyuncunun bu kararı yanlış verme olasılığını tahmin eder.
Olasılık {c['esik']} veya üstündeyse tutor kendiliğinden bir soru sorar ve süre kalkar.

- Oyun: https://sibelcifci.github.io/Se-primer/
- Kod: https://github.com/sibelcifci/Se-primer

## Model ve veri
Ölçekleme ve lojistik regresyon, tohum {c['seed']}, scikit-learn {c['sklearn_version']}.
Veri: {v['gercek_oturum']} gerçek, {v['sentetik_oturum']} sentetik oturum, her oturumda 3 karar. Kişisel bilgi yoktur.
Girdiler sırasıyla: {', '.join('`' + o['name'] + '`' for o in c['features'])}.

## Metrikler
5 katlı çapraz doğrulama. Bir oturumun satırları hep aynı kattadır.

| Metrik | Bütün veri | Yalnız gerçek satırlar | Eşik |
|---|---|---|---|
{satir('Doğruluk', 'dogruluk')} {KABUL['dogruluk']} |
{satir('Yanlış kararı yakalama (recall)', 'duyarlilik')} {KABUL['duyarlilik']} |
{satir('AUC', 'auc')} yok |

Hep en sık sınıfı söyleyen bir tahminci {c['metrics']['en_sik_sinif_dogrulugu']} doğruluk alır.

## Sınırlar
- {sonuc}
- Kabul eşiği bütün veriye uygulanır. Sentetik satırların payı yüksektir ve sonucu yukarı çekebilir.
- Oyuncu 10 saniyeden önce karar verirse model oyunda hiç çalışmaz, ama o satırlar eğitimde vardır.
- Kararlar bu oyunun beş nöbetine özgüdür.

## Kullanılmaması gereken yerler
Not verme, işe alma, öğrenciyi sıralama ya da bir kişinin yeteneği hakkında hüküm verme. Çıktı yalnızca oyundaki yardımı ayarlamak içindir.

## Kullanım
`model.onnx`: girdi `input` float32 `[n, {len(c['features'])}]`, çıktı `probabilities` float32 `[n, 2]`. Sıra ve sınıflar `config.json` içindedir.
`main` yerine commit'e sabitlenmiş adres kullanın: `https://huggingface.co/<kullanici>/<repo>/resolve/<commit>/model.onnx`
"""


if __name__ == "__main__":
    main()
