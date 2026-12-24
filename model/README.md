---
license: mit
language: tr
library_name: onnx
pipeline_tag: tabular-classification
tags: [onnx, sklearn, tabular-classification, education]
---

# Pod Day: yanlış karar olasılığı

Pod Day oyununda, sahnenin 10. saniyesinde oyuncunun bu kararı yanlış verme olasılığını tahmin eder.
Olasılık 0.5 veya üstündeyse tutor kendiliğinden bir soru sorar ve süre kalkar.

- Oyun: https://sibelcifci.github.io/Se-primer/
- Kod: https://github.com/sibelcifci/Se-primer

## Model ve veri
Ölçekleme ve lojistik regresyon, tohum 13, scikit-learn 1.9.1.
Veri: 0 gerçek, 80 sentetik oturum, her oturumda 3 karar. Kişisel bilgi yoktur.
Girdiler sırasıyla: `seviye`, `karar_no`, `onceki_yanlis_sayisi`, `ipucu_sayisi`, `ilk10sn_secenek_degistirme`, `ilk10sn_tutor_soru_sayisi`.

## Metrikler
5 katlı çapraz doğrulama. Bir oturumun satırları hep aynı kattadır.

| Metrik | Bütün veri | Yalnız gerçek satırlar | Eşik |
|---|---|---|---|
| Doğruluk | 0.7208 | yok | 0.7 |
| Yanlış kararı yakalama (recall) | 0.6783 | yok | 0.6 |
| AUC | 0.7808 | yok | yok |

Hep en sık sınıfı söyleyen bir tahminci 0.5208 doğruluk alır.

## Sınırlar
- Bu sürümde gerçek oturum yok. Metrikler yalnızca sentetik kuralın ne kadar öğrenildiğini gösterir, gerçek oyunculardaki başarıyı göstermez.
- Kabul eşiği bütün veriye uygulanır. Sentetik satırların payı yüksektir ve sonucu yukarı çekebilir.
- Oyuncu 10 saniyeden önce karar verirse model oyunda hiç çalışmaz, ama o satırlar eğitimde vardır.
- Kararlar bu oyunun beş nöbetine özgüdür.

## Kullanılmaması gereken yerler
Not verme, işe alma, öğrenciyi sıralama ya da bir kişinin yeteneği hakkında hüküm verme. Çıktı yalnızca oyundaki yardımı ayarlamak içindir.

## Kullanım
`model.onnx`: girdi `input` float32 `[n, 6]`, çıktı `probabilities` float32 `[n, 2]`. Sıra ve sınıflar `config.json` içindedir.
`main` yerine commit'e sabitlenmiş adres kullanın: `https://huggingface.co/<kullanici>/<repo>/resolve/<commit>/model.onnx`
