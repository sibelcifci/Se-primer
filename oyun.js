const LV = ['Yeni başladım', 'Orta', 'Deneyimliyim'], RL = ['Telemetri', 'Web arayüzü', 'Yer istasyonu'], GL = ['Öğrenmek', 'Yarışa hazırlanmak', 'Mülakat'];
const RS = ['Sensörden yer istasyonuna giden kanal senin sorumluluğunda.', 'Operatör ekranındaki grafikler dondu, ekip sana bakıyor.', 'Bütün veri senin sunucunun üzerinden akıyor.'];
const STT = [['Veri', 'v', '#10b981'], ['Güvenlik', 'g', '#f59e0b'], ['Zaman', 'z', '#22b8d6']];
const SM = { lost: ['AKIŞ KESİK', '#f87171'], gap: ['PAKET KAYBI', '#fbbf24'], live: ['YEDEK KANAL CANLI', '#10b981'], stop: ['KAPSÜL DURDU, GÜVENLİ', '#10b981'], blind: ['KÖR UÇUŞ, RİSK', '#f87171'], ok: ['SİSTEM KARARLI', '#10b981'], warn: ['DİKKAT, SAPMA VAR', '#fbbf24'] };
const OLCUM_MS = 10000;
const VERI_MODU = new URLSearchParams(location.search).get('veri') === '1';
const $ = id => document.getElementById(id);
const depo = { al: (k, y) => { try { return JSON.parse(localStorage.getItem(k)) ?? y; } catch { return y; } }, koy: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
let S = {}, mode = 'lost', tick = 0, sayac = null, olcum = null, dalga = [];
const NK = VERI_MODU ? 'veriNobet' : 'nobet';
let nobetNo = Math.min(Math.max(depo.al(NK, 0), 0), NOBETLER.length - 1);

setInterval(() => {
  tick++; const r = Math.random(); let y = 22;
  if (mode === 'live' || mode === 'ok') y = 22 + 9 * Math.sin(tick / 3) + r * 5;
  else if (mode === 'gap') y = tick % 24 < 18 ? 22 : 22 + (r - .5) * 30;
  else if (mode === 'warn') y = 22 + 9 * Math.sin(tick / 3) + (tick % 17 < 2 ? (r - .5) * 40 : 0);
  else if (mode === 'blind') y = 22 + (r - .5) * 34;
  else if (mode === 'stop') y = 40;
  dalga.push(Math.min(43, Math.max(1, y))); if (dalga.length > 61) dalga.shift();
  const [m, c] = SM[mode], pl = $('pl');
  pl.setAttribute('points', dalga.map((v, i) => `${i * 5},${v.toFixed(1)}`).join(' ')); pl.setAttribute('stroke', c);
  pl.setAttribute('stroke-dasharray', mode === 'lost' ? '4 3' : '0');
  $('st').textContent = m; $('st').style.color = c; $('saat').textContent = clk(S.clock ?? 840);
}, 120);

const clk = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const nobet = () => NOBETLER[nobetNo];
const bars = () => `<div class="bars">${STT.map(([n, k, c]) => { const v = Math.max(0, S[k]); return `<div class="bar" data-cy="stat-${k}">${n}<strong>${v}</strong><i><b style="width:${v}%;background:${c}"></b></i></div>`; }).join('')}</div>`;
const rastgeleId = () => [...crypto.getRandomValues(new Uint8Array(4))].map(b => b.toString(16).padStart(2, '0')).join('');
function ekran(html) { clearInterval(sayac); clearTimeout(olcum); $('app').innerHTML = html; scrollTo(0, 0); }

function yeni(profil = {}) {
  S = { lv: null, rl: null, gl: null, ...profil, id: rastgeleId(), i: 0, score: 0, v: 100, g: 100, z: 100, clock: 840, log: [], ipucu: 0, satir: [],
    // Kademeli açılış: oturumun payı surum.json'daki yüzdenin altındaysa model devreye girer, değilse gölgede kalır.
    pay: Math.random() * 100 };
  mode = nobet().mod;
}
function intro() {
  yeni();
  const grp = (k, t, a) => `<div class="card"><h2>${t}</h2><div class="row">${a.map((x, j) => `<button data-cy="${k}-${j}" onclick="pick('${k}',${j})" id="${k}${j}" aria-pressed="false">${x}</button>`).join('')}</div></div>`;
  ekran(`<h1>Pod Day: Telemetri Nöbeti</h1><p class="mut">Hyperloop test günü, karar senin. Önce 3 soru:</p>
  ${VERI_MODU ? `<div class="card" data-cy="riza"><h2>Veri toplama</h2><p>Bir ödev için kararlarının sayısal özeti tutuluyor: seviye, ipucu ve tıklama sayıları, süre, doğru ya da yanlış. Adın, telefonun, cihazın ve yazdıkların tutulmaz.</p><p class="mut">Kayıt bu telefonda kalır. Göndermek sana bağlı.</p></div>` : ''}
  ${grp('level', 'Seviye', LV)}${grp('role', 'Rol', RL)}${grp('goal', 'Hedef', GL)}<button class="go" id="start" data-cy="start" disabled onclick="scene()">Nöbete başla</button>
  ${VERI_MODU ? '' : `<div class="card"><h2>Nöbet seç</h2>${NOBETLER.map((n, j) => `<button style="margin-top:6px" class="${j === nobetNo ? 'sel' : ''}" data-cy="nobet-${j + 1}" onclick="nobetSec(${j})">${j + 1}. ${n.ad}</button>`).join('')}</div>`}`);
}
function nobetSec(j) { nobetNo = j; depo.koy(NK, j); mode = nobet().mod; NOBETLER.forEach((_, x) => document.querySelector(`[data-cy=nobet-${x + 1}]`).classList.toggle('sel', x === j)); }
function pick(k, j) {
  S[{ level: 'lv', role: 'rl', goal: 'gl' }[k]] = j;
  [0, 1, 2].forEach(x => { $(k + x).classList.toggle('sel', x === j); $(k + x).setAttribute('aria-pressed', x === j); });
  $('start').disabled = S.lv == null || S.rl == null || S.gl == null;
}

function scene() {
  const d = nobet().kararlar[S.i];
  Object.assign(S, { n: 0, soru: 0, degis: 0, acik: null, acilan: S.lv === 0 ? 1 : 0, t0: Date.now(), ozet: null, karar: false });
  const no = S.no = (S.no || 0) + 1;
  ekran(`<div class="card"><h2>${S.i === 0 ? `Nöbet ${nobetNo + 1}: ${nobet().ad}` : `Saat ${clk(S.clock)}`}</h2>${S.i === 0 ? `<p>${nobet().sahne} ${RS[S.rl]}</p>` : '<p class="mut">Durum güncellendi, sıradaki karar:</p>'}${bars()}</div>
  <div class="card"><div class="kbas"><h2>${d.t}</h2><div id="timer" class="timer" data-cy="timer"></div></div>
  ${d.o.map((x, j) => `<div class="sec"><button data-cy="choice-${j}" onclick="choose(${j})">${'AB'[j]}) ${x}</button><button class="inc" data-cy="incele-${j}" aria-expanded="false" onclick="incele(${j})">İncele</button><p id="x${j}" hidden>${d.x[j]}</p></div>`).join('')}
  <div id="ipuclari">${S.lv === 0 ? `<p class="hint" data-cy="hint">İpucu: ${d.hint}</p>` : ''}</div><button id="ib" data-cy="ipucu-ac" onclick="ipucuAc()">${S.lv === 0 ? 'Bir ipucu daha' : 'İpucu aç'}</button></div>
  <div class="card"><h2>AI TUTOR</h2><form class="sor" onsubmit="tutor();return false"><input id="ti" data-cy="tutor-input" aria-label="Tutor'a yaz" placeholder="Tutor'a yaz..." autocomplete="off"><button data-cy="tutor-send">Sor</button></form><p id="tr" data-cy="tutor-reply" aria-live="polite"></p></div>
  <div class="card mdl" id="mdl" data-cy="model-durum">${VERI_MODU ? 'Veri toplama modu: model oyuna karışmıyor.' : 'Model ilk 10 saniyeni izliyor.'}</div>`);
  if (S.lv === 2) { let t = 60; $('timer').textContent = t; sayac = setInterval(() => { t--; $('timer').textContent = t; if (t <= 0) choose(-1); }, 1000); }
  olcum = setTimeout(() => modelCalistir(no), OLCUM_MS);
}
function incele(j) {
  if (S.acik !== null && S.acik !== j) S.degis++;
  S.acik = j;
  [0, 1].forEach(x => { $('x' + x).hidden = x !== j; document.querySelector(`[data-cy=incele-${x}]`).setAttribute('aria-expanded', x === j); });
}
function ipucuAc() {
  const d = nobet().kararlar[S.i]; S.ipucu++; S.acilan++;
  $('ipuclari').insertAdjacentHTML('beforeend', `<p class="hint" data-cy="hint">${S.acilan === 1 ? 'İpucu: ' + d.hint : 'Kavram: ' + d.k}</p>`);
  if (S.acilan >= 2) $('ib').remove(); else $('ib').textContent = 'Bir ipucu daha';
}
function tutor() {
  const v = $('ti').value.toLocaleLowerCase('tr'), d = nobet().kararlar[S.i], ask = /doğru|söyle|hangisi|cevap|a mı|b mi/.test(v);
  S.soru++; $('tr').className = ''; $('tr').textContent = (ask ? 'Cevabı söylemem, ama şunu düşün: ' : 'Bir soru: ') + d.q[Math.min(S.n++, 2)]; $('ti').value = '';
}

// Modelin gördüğü tek şey: ölçüm anında bilinen altı sayı.
const ozellikler = () => ({ seviye: S.lv, karar_no: S.i + 1, onceki_yanlis_sayisi: S.i - S.score, ipucu_sayisi: S.ipucu, ilk10sn_secenek_degistirme: S.degis, ilk10sn_tutor_soru_sayisi: S.soru });

async function modelCalistir(no) {
  const x = S.ozet = ozellikler();
  if (VERI_MODU) return;
  await Model.hazir;
  if (S.karar || S.no !== no) return;
  if (Model.durum !== 'hazır') { $('mdl').textContent = 'Model yok, oyun kurallarla sürüyor.'; return; }
  let p;
  try { p = await Model.olasilik(x); } catch (e) { console.warn(e); if (S.no === no && !S.karar) $('mdl').textContent = 'Model yok, oyun kurallarla sürüyor.'; return; }
  if (S.karar || S.no !== no) return;
  const risk = p >= Model.config.esik, golge = S.pay >= Model.surum.yayin_yuzdesi;
  $('mdl').classList.toggle('risk', risk && !golge);
  $('mdl').innerHTML = `<span>${golge ? 'Model gölgede, karışmıyor.' : risk ? 'Zorlanıyorsun gibi. Tutor devreye girdi.' : 'İyi gidiyorsun. Model karışmıyor.'}<br>Yanlış karar olasılığı</span><strong data-cy="p" data-p="${p}">${p.toFixed(2)}</strong>`;
  if (!risk || golge) return;
  if (S.lv === 2) { clearInterval(sayac); $('timer').textContent = 'süre yok'; $('timer').style.fontSize = '16px'; }
  $('tr').className = 'kendi'; $('tr').textContent = (S.lv === 2 ? 'Süreyi kaldırdım. Şunu bir düşün: ' : 'Acele etme. Şunu bir düşün: ') + nobet().kararlar[S.i].q[Math.min(S.n++, 2)];
}

function choose(j) {
  if (S.karar) return; S.karar = true;
  const d = nobet().kararlar[S.i], late = j === -1, x = S.ozet || ozellikler(); if (late) j = 1 - d.c;
  const right = j === d.c; if (right) S.score++;
  S.satir.push(['PODDAY1', S.id, nobetNo + 1, ...Object.values(x), ((Date.now() - S.t0) / 1000).toFixed(1), right ? 0 : 1].join(','));
  const e = d.e[j]; S.v += e[0]; S.g += e[1]; S.z += e[2]; const mins = Math.max(1, Math.round(-e[2] / 5)); S.clock += mins; mode = d.mod[j];
  S.log.push(`${clk(S.clock)} · ${d.o[j]}${late ? ' (süre doldu)' : ''}: ${right ? 'doğru' : 'riskli'}`);
  ekran(`<div class="card" data-cy="why"><h2>NE OLDU, NEDEN OLDU</h2><p class="${right ? 'ok' : 'bad'}">${late ? 'Süre doldu, karar verilemedi. ' : ''}${right ? 'Doğru karar.' : 'Riskli karar.'}</p><p>${d.why[j]}</p><p class="mut">Bu karar ${mins} dk sürdü. Saat ${clk(S.clock)}.</p>${bars()}<button class="go" style="margin-top:16px" data-cy="next" onclick="next()">Devam</button></div>`);
}
function next() { S.i++; S.i < 3 ? scene() : end(); }

function end() {
  const a = S.score >= 2, n = nobet(), son = nobetNo === NOBETLER.length - 1;
  if (VERI_MODU) depo.koy('kayit', [...depo.al('kayit', []), ...S.satir]);
  const gt = ['her karardaki "neden" kısmını tekrar oku.', 'bu üç kararı yarış öncesi kontrol listene ekle.', 'kararlarını aşağıdaki kavramlarla anlatmayı dene.'][S.gl];
  const adet = depo.al('kayit', []).length / 3;
  ekran(`<div class="card" data-cy="end-${a ? 'A' : 'B'}"><h2>${a ? 'SON A · İYİ' : 'SON B · KÖTÜ'}</h2><p>${n.son[a ? 0 : 1]}</p><p data-cy="score">Doğru karar: ${S.score}/3 · Bitiş saati ${clk(S.clock)}</p>${bars()}</div>
  ${VERI_MODU ? `<div class="card" data-cy="gonder"><h2>${adet} nöbet kaydedildi</h2><p class="mut">${son ? 'Bitti, teşekkürler. Aşağıdaki düğmeyle gönderebilirsin.' : `Sırada ${NOBETLER.length - nobetNo - 1} nöbet daha var. Hepsi bitince bir kez gönder.`}</p>${son ? gonderKarti() : ''}</div>` : ''}
  ${son ? '' : `<button class="go" data-cy="siradaki" onclick="siradaki()">Sıradaki nöbet: ${NOBETLER[nobetNo + 1].ad}</button>`}
  <div class="card"><h2>ZAMAN ÇİZELGESİ</h2><ul class="log">${S.log.map(x => `<li>${x}</li>`).join('')}</ul></div>
  <div class="card"><h2>KAVRAM KARTLARI</h2>${n.kararlar.map(d => `<div class="concept">${d.k}</div>`).join('')}<p class="mut">Hedefin "${GL[S.gl]}": ${gt}</p></div>${VERI_MODU ? '' : '<button data-cy="restart" onclick="intro()">Başa dön</button>'}`);
}
function siradaki() { nobetNo++; depo.koy(NK, nobetNo); yeni({ lv: S.lv, rl: S.rl, gl: S.gl }); scene(); }
async function gonder(b) {
  const text = $('kt').value;
  try { if (navigator.share) { await navigator.share({ text }); b.textContent = 'Gönderildi, teşekkürler'; return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); b.textContent = 'Kopyalandı, mesaja yapıştır'; } catch { $('kt').select(); b.textContent = 'Yazıyı kopyalayıp gönder'; }
}
const gonderKarti = () => `<textarea readonly id="kt" data-cy="kayit" aria-label="Gönderilecek kayıt">${depo.al('kayit', []).join('\n')}</textarea><button class="go" onclick="gonder(this)">Kaydı gönder</button><button style="margin-top:8px" data-cy="yeni-oyuncu" onclick="if(confirm('Bu telefondaki kayıt silinecek. Gönderdin mi?'))yeniOyuncu()">Yeni oyuncu</button>`;
function yeniOyuncu() { nobetNo = 0; depo.koy(NK, 0); depo.koy('kayit', []); intro(); }
intro();
// Beş nöbet bitmiş ama sayfa yenilenmişse kayıt kaybolmasın, yeniden gönderilebilsin.
if (VERI_MODU && depo.al('kayit', []).length >= NOBETLER.length * 3) ekran(`<div class="card" data-cy="gonder"><h2>${depo.al('kayit', []).length / 3} nöbet kaydedildi</h2>${gonderKarti()}</div>`);
