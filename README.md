# Pod Day: Telemetri Nöbeti (SE Primer v2, YZM301)

Hyperloop test gününde nöbettesin ve üç teknik karar vereceksin. Küçük bir model ilk 10 saniyedeki davranışına bakar, zorlandığını düşünürse tutor kendiliğinden soru sorar ve süreyi kaldırır.

- **Oyna:** https://sibelcifci.github.io/Se-primer/
- **Veri toplama modu:** https://sibelcifci.github.io/Se-primer/?veri=1
- **Model (Hugging Face):** eklenecek
- **Demo video:** https://youtu.be/r10TnnqqJkI
- Geçen haftanın sürümü: `v1.0` etiketi, [demo videosu](https://drive.google.com/file/d/1YP-MT_bvnSKZbN2ZnQEx9_ACDYgJ0SWG/view?usp=sharing)

## Kurulum
```bash
pip install -r requirements.txt && npm install
python train.py
npm test
```
`npm run serve` oyunu http://localhost:8080 adresinde açar. Denenen sürümler: Python 3.12, Node 24.

## Nasıl çalışıyor
1. Oyun altı sayı tutar: seviye, karar no, önceki yanlışlar, açılan ipuçları, seçenekler arasında gidip gelme, tutor'a sorulan soru.
2. 10. saniyede `model.onnx` tarayıcıda bu kararın yanlış olma olasılığını hesaplar. Veri cihazdan çıkmaz.
3. Olasılık 0,5 veya üstündeyse tutor soru sorar, süre kalkar. Altındaysa oyun değişmez.
4. Hugging Face'e ulaşılamazsa repodaki kopya, o da yoksa geçen haftaki kurallar kullanılır.

Model ezberlenmiş cevaplara bakmasın diye v2'de dört yeni nöbet var. İlk nöbet aynı kaldı, geçen haftanın 12 E2E testi değiştirilmeden geçiyor.

## Veri
Sütunlar [`data/SOZLUK.md`](data/SOZLUK.md) içinde. Güncel oturum sayıları ve metrikler [`model/README.md`](model/README.md) içinde.

- **Gerçek:** oyuncu `?veri=1` linkinde beş nöbet oynar ve kaydı kendisi gönderir. `python veri_ekle.py gelen/*.txt` kaydı denetleyip ekler.
- **Sentetik:** `python sentetik_uret.py`, tohum 13, 80 oturum. Yanlış karar olasılığı şu kuraldan gelir:
  `sigmoid(-0,4 - 0,8·seviye + 0,2·karar_no + 0,8·önceki_yanlış - 0,6·ipucu + 0,9·değiştirme + 0,3·tutor_sorusu)`.
  Girdiler: seviye eşit olasılıklı, her kararda 0,35 olasılıkla bir ipucu, değiştirme Poisson(1), tutor sorusu Poisson(0,3). Katsayılar ölçüm değil, bizim varsayımımızdır.

## Testler
| Ne | Nerede |
|---|---|
| Diferansiyel test: Python (kahin) ile tarayıcı, 5 ve 300 girdi, tolerans 1e-4 | `tests/parite.py`, `cypress/e2e/model.cy.js` |
| Regresyon: geçen haftanın testleri | `cypress/e2e/game.cy.js` |
| Eşik altındaki model paketlenmez | `tests/test_boru_hatti.py` |
| Sunucu aynı sonucu verir | `python tests/parite.py --sunucu <adres>` |

Hepsi her push'ta GitHub Actions'ta da çalışır.

**Doğrulama ve geçerleme farkı:** bu testler doğrulamadır, yani modeli doğru taşıdığımızı gösterir. Modelin doğru anda yardım edip etmediği geçerleme sorusudur ve ancak gerçek oyuncularla cevaplanır.

## Sunucu (bonus)
`sunucu/main.py`, aynı modeli FastAPI ile sunar. `render.yaml` Render'ın ücretsiz planı içindir.

## Belgeler
[`spec.md`](spec.md) · [`RELEASE.md`](RELEASE.md) · [`SINAV_TASARIMI.md`](SINAV_TASARIMI.md) · [`DESIGN.md`](DESIGN.md) · [`eval.md`](eval.md)

## Yapay zekâ kullanımı
- **Claude Code:** v2'nin oyun kodu, yeni dört nöbetin metinleri, eğitim ve yayın betikleri, testler ve belgelerin ilk hâli.
- **Stitch ve AI Studio:** geçen haftaki tasarım sistemi ve ilk sürüm.
- Kabul eşikleri ve model gereksinimi, kod yazılmadan önce 5 Kasım'da `spec.md` içine yazıldı.

## Kaynaklar
- Başlangıç reposu: [seyyah/huggingface-hello-web](https://github.com/seyyah/huggingface-hello-web). ONNX'e çevirme ve `config.json` sözleşmesi fikri buradan.
- Amershi vd. (2019), *Software Engineering for Machine Learning: A Case Study*
- Shankar vd. (2022), *Operationalizing Machine Learning: An Interview Study*
- Mitchell vd. (2019), *Model Cards for Model Reporting*. Model kartının başlıkları buradan.
- Breck vd. (2017), *The ML Test Score*
- Sommerville, *Software Engineering*, 10. baskı, Bl. 8 ve 25
