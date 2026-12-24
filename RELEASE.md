# Sürüm notları

## v2.0
**Ne değişti**
- Yardım kararını sabit kural yerine model veriyor.
- Dört yeni nöbet, "İncele" düğmesi ve veri toplama modu eklendi.
- Geçen haftanın ilk nöbeti ve testleri aynı kaldı.

**Sabitlenen sürüm:** [`surum.json`](surum.json) içindeki `taban_url` bir Hugging Face commit'ini gösterir, `main` dalını göstermez. Oyun inen dosyanın SHA-256 özetini de `surum.json` ile karşılaştırır. Uyuşmazsa o dosyayı kullanmaz.

## Geri alma (rollback)
| Durum | Yapılacak |
|---|---|
| Model kötü yardım ediyor | `surum.json` içinde `yayin_yuzdesi` 0 yapılır. Model hesaplamaya devam eder ama oyuna karışmaz. |
| Önceki model sürümü iyiydi | `git log -- surum.json model/` ile önceki commit bulunur, `git checkout <commit> -- surum.json model/` ile dönülür. |
| Oyun da bozuldu | `git revert` ile değişiklik geri alınır. `v1.0` etiketi modelsiz sürümdür. |

Üçü de tek commit ve bir GitHub Pages yayını sürer. Geri almadan sonra `npm test` çalıştırılır.

## Yeni sürümü güvenle açmak
| Adım | Bizde nasıl işler | Sonraki adıma geçme koşulu |
|---|---|---|
| **Gölge** | `yayin_yuzdesi: 0`. Model olasılığı hesaplar, tutor'u çalıştırmaz. Sayıları gönüllülerin gönderdiği kayıtlardan yeniden hesaplayıp eski sürümle kıyaslarız. | Gerçek satırlarda yanlışları yakalama oranı eski sürümden düşük değil |
| **Kanarya** | `yayin_yuzdesi: 5`. Her oturum açılışta rastgele bir pay alır, payı 5'in altındaysa model devreye girer. | Oyun hatası yok, tutor her sahnede araya girmiyor |
| **Aşamalı** | 25, 50, 100. Her adım `surum.json` içinde tek sayıdır. | Aynı koşullar her adımda yeniden sağlanır |

**Bu ödevde ne yaptık:** oyuncu sayımız az, trafiğin %5'i bir kişi bile etmez. Bu yüzden kanarya adımını uygulamadık, mekanizmasını kurup test ettik. Gölge adımının karşılığı veri toplama modudur: model oyuna karışmaz, gerçek kararlar kaydedilir. Oyunun kendisi kimseden otomatik veri toplamaz, bu yüzden kıyas gönüllü kayıtlarla sınırlıdır.

## Modeli nerede çalıştırmalı?
| Soru | Tarayıcı (seçtiğimiz) | Telefona gömülü | Kendi sunucumuz |
|---|---|---|---|
| **İnternet gerekli mi, gecikme nasıl?** | İlk açılışta model ve çalıştırıcı iner. Sonraki tahminler cihazda yapılır. | İnternetsiz çalışır. | Her tahminde ağ gecikmesi var. Ücretsiz sunucu uyuyunca ilk istek daha da uzar. |
| **Veri cihazdan çıkar mı?** | Hayır. | Hayır. | Evet, altı sayı sunucuya gider. KVKK açısından ek sorumluluk doğar. |
| **Model gizli kalır mı?** | Hayır, herkes indirebilir. | Hayır, uygulama dosyasından çıkarılabilir. | Dosya gizli kalır. Çok sayıda istek atan biri yine de davranışını kopyalayabilir. |
| **Güncelleme** | `surum.json` değişir. | Yeni uygulama sürümü gerekebilir. | Sunucu yeniden yayınlanır. |

**Karar:** tarayıcı. Kaybettiğimiz şey modelin gizliliği. Model altı katsayılık bir oyun yardımcısı, saklanacak bir değeri yok. Kazandığımız şey, oyuncu verisinin cihazdan hiç çıkmaması ve ücretsiz çalışması. Model hasta verisiyle eğitilseydi ya da ticari değeri olsaydı sunucuyu seçerdik.

`sunucu/` klasöründeki FastAPI sürümü karşılaştırma ve bonus içindir, oyun onu kullanmaz.

## 3V bizde nerede?
Shankar vd. (2022) üretimdeki üç derdi hız, doğrulama ve sürümleme olarak ayırır.
- **Hız:** yeni veri gelince üç komut yeter: `veri_ekle.py`, `train.py`, `yayinla.py`.
- **Doğrulama:** eşik altında kalan model paketlenmez, parite testi geçmeden sürüm açılmaz.
- **Sürümleme:** verinin özeti, tohum ve kütüphane sürümü `config.json` içinde, model commit'i `surum.json` içinde durur.
