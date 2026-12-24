"""Sentetik oturum üretir: python sentetik_uret.py. Gerçek satırlara dokunmaz. Kural README'de yazılı."""
import csv
import numpy as np
from ortak import SUTUNLAR, VERI, oku

TOHUM, OTURUM = 13, 80
KATSAYI = {"sabit": -0.4, "seviye": -0.8, "karar_no": 0.2, "onceki_yanlis_sayisi": 0.8, "ipucu_sayisi": -0.6,
           "ilk10sn_secenek_degistirme": 0.9, "ilk10sn_tutor_soru_sayisi": 0.3}


def uret():
    r = np.random.default_rng(TOHUM)
    for i in range(OTURUM):
        seviye, nobet, yanlis, ipucu = int(r.integers(0, 3)), int(r.integers(1, 6)), 0, 0
        for karar in (1, 2, 3):
            ipucu += int(r.random() < 0.35)
            x = {"seviye": seviye, "karar_no": karar, "onceki_yanlis_sayisi": yanlis, "ipucu_sayisi": ipucu,
                 "ilk10sn_secenek_degistirme": int(r.poisson(1.0)), "ilk10sn_tutor_soru_sayisi": int(r.poisson(0.3))}
            z = KATSAYI["sabit"] + sum(KATSAYI[k] * v for k, v in x.items())
            y = int(r.random() < 1 / (1 + np.exp(-z)))
            yield {"oturum_id": f"s{i:07d}", "kaynak": "sentetik", "nobet": nobet, **x,
                   "karar_suresi_sn": round(float(r.gamma(4, 4)) + 2, 1), "yanlis_karar": y}
            yanlis += y


if __name__ == "__main__":
    gercek = [s for s in oku() if s["kaynak"] == "gercek"] if VERI.exists() else []
    satirlar = gercek + list(uret())
    with VERI.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, SUTUNLAR, lineterminator="\n")
        w.writeheader()
        w.writerows(satirlar)
    print(f"{len(gercek)} gerçek satır korundu, {len(satirlar) - len(gercek)} sentetik satır yazıldı")
