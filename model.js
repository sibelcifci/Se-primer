// Modeli yükler ve çalıştırır. Sıra: Hugging Face (commit'e sabit) → repodaki kopya → kurallar (null).
const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';
const Model = {
  durum: 'yükleniyor', surum: null, config: null, oturum: null, kaynak: null,
  async yukle() {
    try {
      if (new URLSearchParams(location.search).get('model') === 'yok') throw new Error('model kapatıldı');
      this.surum = await (await fetch('surum.json', { cache: 'no-store' })).json();
      ort.env.wasm.wasmPaths = ORT; ort.env.wasm.numThreads = 1;
    } catch (e) { this.durum = 'kural'; console.warn('Kurallarla devam:', e.message); return this; }
    for (const taban of [this.surum.taban_url, 'model/'].filter(Boolean)) {
      try {
        const [c, m] = await Promise.all(['config.json', 'model.onnx'].map(async d => {
          const r = await fetch(taban + d, { signal: AbortSignal.timeout(8000) });
          if (!r.ok) throw new Error(d + ' ' + r.status);
          return r.arrayBuffer();
        }));
        // Sabitlenen sürümle inen dosya aynı mı?
        const ozet = [...new Uint8Array(await crypto.subtle.digest('SHA-256', m))].map(b => b.toString(16).padStart(2, '0')).join('');
        if (ozet !== this.surum.sha256) throw new Error('model.onnx özeti surum.json ile uyuşmuyor');
        this.config = JSON.parse(new TextDecoder().decode(c));
        this.oturum = await ort.InferenceSession.create(m);
        this.kaynak = taban === 'model/' ? 'repo' : 'huggingface'; this.durum = 'hazır';
        return this;
      } catch (e) { console.warn('Model alınamadı:', taban, e.message); }
    }
    this.durum = 'kural';
    return this;
  },
  async olasilik(girdi) {
    const ad = this.config.features.map(o => o.name);
    const eksik = ad.filter(a => !Number.isFinite(girdi[a]));
    if (eksik.length) throw new Error('Eksik girdi: ' + eksik);
    const x = new ort.Tensor('float32', Float32Array.from(ad.map(a => girdi[a])), [1, ad.length]);
    return (await this.oturum.run({ input: x })).probabilities.data[this.config.classes.indexOf('1')];
  },
};
Model.hazir = Model.yukle();
