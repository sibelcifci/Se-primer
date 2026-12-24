# Sizinle uyumlanan sınav

**Fikir:** kâğıt sınav öğrenciye göre değişemez ama öğrenci sınavı kendine göre değiştirebilir. Herkes aynı senaryoyu alır, soruları kendi projesindeki gerçek bir modülle cevaplar. Tanım ezberleyen bir öğrenci kendi projesinden örnek veremez.

## Soru (60 dakika, kapalı kitap, 1 sayfa)
> Bir belediye, otobüs kartı ücretini hesaplayan 15 yıllık programı yeniden yazdırdı. Eski programın belgesi yok ama her gün doğru kabul edilen ücretler üretiyor. Yeni program 300 yolculukla denendi: 291'inde sonuç aynı, 6'sında fark 0,004 TL, 3'ünde fark 2,50 TL. O üç yolculuğun hepsi gece yarısından sonra yapılmış.
>
> 1. **(20)** Bu denemede test kahini hangisi? Ona ne kadar güvenirsin? Neden?
> 2. **(20)** 6 ve 3 yolculuğu aynı şekilde mi ele alırsın? Bir tolerans yaz ve gerekçesini söyle.
> 3. **(20)** Araştırınca üç yolculukta **eski** programın yanlış hesapladığı ortaya çıktı. Yeni programı eskisine uydurur musun? Hangi testi saklar, hangisini değiştirirsin?
> 4. **(15)** 300 yolculuğun hepsi aynı çıksaydı program doğru olur muydu? Doğrulama ve geçerleme farkıyla açıkla.
> 5. **(25)** Kendi dönem projenden bir fonksiyon seç. Kahini, üç girdisi ve toleransı ne olurdu? Bu testin **yakalayamayacağı** bir hatayı da yaz.

## Beklenen kavramlar ve çeldiriciler
| Soru | Beklenen | Çeldirici |
|---|---|---|
| 1 | Kahin eski program. Diferansiyel test iki programın aynı olduğunu gösterir, doğru olduğunu değil. | "Eski program 15 yıldır çalışıyor, demek ki doğru." |
| 2 | 0,004 TL yuvarlama farkı olabilir, 2,50 TL bir kural farkıdır. Üçünün de gece olması rastlantı değil, bir örüntü. | "300'de 9 hata, yüzde 3, kabul edilebilir." |
| 3 | Karakterizasyon testi eskinin davranışını kaydeder, doğruyu değil. Hata bilinçli düzeltilir, beklenen değer gerekçesiyle değişir, kalanlar regresyon testi olur. | "Test kırıldıysa yeni program yanlıştır." |
| 4 | Doğrulama: programı doğru yaptık mı? Geçerleme: doğru programı mı yaptık? İkisi de aynı yanlışı yapabilir. | "Bütün testler geçti, hata yok." |
| 5 | Kendi projesinden, sınırı bilinen bir test. | Ders notundaki örneğin aynısı |

**Puanlama:** kavramın adını yazmayan ama gerekçesi doğru olan cevap tam puan alır. Yalnızca adı yazan cevap puanın en fazla üçte birini alır.

**Neden 5. soru?** Pod Day oyuncunun davranışına uyum sağlıyor. Burada uyumu öğrencinin kendi projesi sağlıyor: herkesin cevabı farklı ama ölçülen kavram aynı.
