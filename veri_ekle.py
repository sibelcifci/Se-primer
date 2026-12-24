"""Arkadaşlardan gelen mesajları veriye ekler: python veri_ekle.py gelen/*.txt

Mesajın içinden yalnızca "PODDAY1," ile başlayan satırları alır. Aynı oturumu ikinci kez eklemez,
üç kararı tam olmayan ya da değerleri aralık dışında kalan oturumu almaz."""
import csv
import glob
import sys
from ortak import SUTUNLAR, VERI, oku

ARALIK = {"nobet": (1, 5), "seviye": (0, 2), "karar_no": (1, 3), "onceki_yanlis_sayisi": (0, 2), "ipucu_sayisi": (0, 6),
          "ilk10sn_secenek_degistirme": (0, 60), "ilk10sn_tutor_soru_sayisi": (0, 20), "karar_suresi_sn": (0, 3600), "yanlis_karar": (0, 1)}


def ayikla(metin):
    oturumlar = {}
    for satir in metin.splitlines():
        parca = satir[satir.find("PODDAY1,"):].strip().split(",") if "PODDAY1," in satir else []
        if len(parca) == len(SUTUNLAR):  # imza sütunu "kaynak" yerine geçer
            s = dict(zip([c for c in SUTUNLAR if c != "kaynak"], parca[1:])) | {"kaynak": "gercek"}
            oturumlar.setdefault(s["oturum_id"], {})[s["karar_no"]] = s
    return oturumlar


def gecerli(kararlar):
    try:
        if sorted(kararlar) != ["1", "2", "3"] or any(not a <= float(s[k]) <= b for s in kararlar.values() for k, (a, b) in ARALIK.items()):
            return False
        y = [int(kararlar[k]["yanlis_karar"]) for k in "123"]
        return [int(kararlar[k]["onceki_yanlis_sayisi"]) for k in "123"] == [0, y[0], y[0] + y[1]]
    except ValueError:
        return False


if __name__ == "__main__":
    dosyalar = [d for a in sys.argv[1:] for d in glob.glob(a)] or sys.exit("Kullanım: python veri_ekle.py gelen/*.txt")
    var = oku()
    bilinen, yeni, red = {s["oturum_id"] for s in var}, [], 0
    for d in dosyalar:
        for kimlik, kararlar in ayikla(open(d, encoding="utf-8").read()).items():
            if kimlik in bilinen:
                continue
            if not gecerli(kararlar):
                red += 1
                continue
            bilinen.add(kimlik)
            yeni += [kararlar[k] for k in "123"]
    gercek = [s for s in var if s["kaynak"] == "gercek"] + yeni
    with VERI.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, SUTUNLAR, lineterminator="\n")
        w.writeheader()
        w.writerows(gercek + [s for s in var if s["kaynak"] != "gercek"])
    print(f"{len(yeni) // 3} yeni oturum eklendi, {red} oturum geçersiz. Toplam gerçek oturum: {len(gercek) // 3} (hedef 15)")
