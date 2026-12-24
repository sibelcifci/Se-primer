# Veri sözlüğü: `oturumlar.csv`

Her satır bir karardır. Bir oturum bir nöbettir ve üç satır üretir.

| Sütun | Anlamı | Birim / değer | Modele girer mi |
|---|---|---|---|
| `oturum_id` | Her nöbette yeniden üretilen rastgele kimlik. Kişiyi göstermez. | 8 karakter | Hayır, çapraz doğrulamada gruplama için |
| `kaynak` | Satırın nereden geldiği | `gercek` / `sentetik` | Hayır |
| `nobet` | Oynanan senaryo | 1–5 | Hayır |
| `seviye` | Girişte seçilen seviye | 0 yeni, 1 orta, 2 deneyimli | Evet |
| `karar_no` | Nöbetteki kaçıncı karar | 1–3 | Evet |
| `onceki_yanlis_sayisi` | Bu nöbette daha önce verilen yanlış kararlar | adet, 0–2 | Evet |
| `ipucu_sayisi` | Ölçüm anına kadar oyuncunun bu nöbette kendi açtığı ipuçları | adet, 0–6 | Evet |
| `ilk10sn_secenek_degistirme` | İncelenen seçeneğin A ile B arasında kaç kez değiştiği | adet | Evet |
| `ilk10sn_tutor_soru_sayisi` | Tutor'a yazılan soru | adet | Evet |
| `karar_suresi_sn` | Sahne açılışından karara kadar geçen süre | saniye, 0,1 hassasiyet | Hayır, 10. saniyede bilinmez |
| `yanlis_karar` | Tahmin edilen değer. Süre dolarsa 1. | 0 doğru, 1 yanlış | Hedef |

**Ölçüm anı:** sahnenin 10. saniyesi. Karar daha erken verilirse karar anı.

**Toplanmayanlar:** ad, e-posta, telefon, konum, cihaz bilgisi, oyun tarihi ve tutor'a yazılan metin. Tutor'a yazılanların yalnızca sayısı tutulur.
