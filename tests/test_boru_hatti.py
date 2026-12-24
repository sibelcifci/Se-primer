"""python -m unittest discover tests"""
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import train  # noqa: E402
import veri_ekle  # noqa: E402

TAM = "PODDAY1,a1b2c3d4,1,0,1,0,0,1,0,12.5,1\nPODDAY1,a1b2c3d4,1,0,2,1,1,0,0,9.0,0\nPODDAY1,a1b2c3d4,1,0,3,1,1,2,1,20.1,1"


class EvalKapisi(unittest.TestCase):
    def test_esik_altinda_durur_ve_artefakt_yazmaz(self):
        with tempfile.TemporaryDirectory() as t, mock.patch.dict(train.KABUL, {"dogruluk": 1.01}), mock.patch.object(train, "MODEL", Path(t) / "m"):
            with self.assertRaises(SystemExit) as e:
                train.main()
            self.assertIn("Eşik geçilemedi", str(e.exception))
            self.assertFalse((Path(t) / "m").exists())

    def test_esikler_specteki_gibi(self):
        self.assertEqual((train.KABUL, train.ONNX_TOLERANS), ({"dogruluk": 0.70, "duyarlilik": 0.60}, 1e-4))


class VeriEkle(unittest.TestCase):
    def test_mesajdaki_yaziyi_atlar(self):
        self.assertEqual(list(veri_ekle.ayikla("al knk\n[12:01] Ali: " + TAM)), ["a1b2c3d4"])

    def test_tam_oturum_gecerli(self):
        self.assertTrue(veri_ekle.gecerli(veri_ekle.ayikla(TAM)["a1b2c3d4"]))

    def test_eksik_ya_da_tutarsiz_oturum_reddedilir(self):
        self.assertFalse(veri_ekle.gecerli(veri_ekle.ayikla(TAM.rsplit("\n", 1)[0])["a1b2c3d4"]))
        self.assertFalse(veri_ekle.gecerli(veri_ekle.ayikla(TAM.replace(",0,2,1,1,", ",0,2,0,1,"))["a1b2c3d4"]))


if __name__ == "__main__":
    unittest.main()
