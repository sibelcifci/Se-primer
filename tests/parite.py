"""Test kahini (oracle): aynı model.onnx'i Python'da çalıştırır, beklenen olasılıkları yazar.

python tests/parite.py            parite.json (5 girdi) ve parite-300.json dosyalarını üretir
python tests/parite.py --kontrol  dosyaların modelle hâlâ uyuştuğunu denetler, hiçbir şey yazmaz
python tests/parite.py --sunucu https://...  çalışan bir sunucuyu 5 girdiyle dener"""
import json
import random
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ortak import OZELLIKLER, Model  # noqa: E402

BURASI, TOLERANS = Path(__file__).resolve().parent, 1e-4
REFERANS = [[0, 1, 0, 0, 0, 0], [0, 3, 2, 0, 4, 1], [1, 2, 1, 1, 1, 0], [2, 1, 0, 0, 0, 0], [2, 3, 2, 3, 6, 2]]


def girdiler():
    r = random.Random(13)
    rastgele = [[r.randint(0, 2), k := r.randint(1, 3), r.randint(0, k - 1), r.randint(0, 6), r.randint(0, 12), r.randint(0, 5)] for _ in range(300)]
    return {"parite.json": REFERANS, "parite-300.json": rastgele}


def main():
    if "--sunucu" in sys.argv:
        adres = sys.argv[sys.argv.index("--sunucu") + 1].rstrip("/") + "/tahmin"
        for v in json.loads((BURASI / "parite.json").read_text(encoding="utf-8"))["vakalar"]:
            istek = urllib.request.Request(adres, json.dumps(v["girdi"]).encode(), {"Content-Type": "application/json"})
            p = json.load(urllib.request.urlopen(istek, timeout=90))["olasilik"]
            assert abs(p - v["olasilik"]) < TOLERANS, (v, p)
            print(f"✓ {p:.6f}  fark {abs(p - v['olasilik']):.1e}")
        return
    model = Model()
    for ad, liste in girdiler().items():
        yol = BURASI / ad
        vakalar = [{"girdi": (g := dict(zip(OZELLIKLER, x))), "olasilik": model.olasilik(g)} for x in liste]
        if "--kontrol" in sys.argv:
            eski = json.loads(yol.read_text(encoding="utf-8"))["vakalar"]
            fark = max(abs(a["olasilik"] - b["olasilik"]) for a, b in zip(eski, vakalar, strict=True))
            if fark >= TOLERANS:
                sys.exit(f"✗ {ad} eski, en büyük fark {fark:.1e}")
            print(f"✓ {ad}: {len(vakalar)} girdi, en büyük fark {fark:.1e}")
        else:
            yol.write_text(json.dumps({"tolerans": TOLERANS, "vakalar": vakalar}, indent=1) + "\n", encoding="utf-8", newline="\n")
            print(f"✓ {ad}: {len(vakalar)} girdi yazıldı")


if __name__ == "__main__":
    main()
