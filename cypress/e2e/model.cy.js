// Model davranışı ve parite. Geçen haftanın testleri game.cy.js içinde, değiştirilmedi.
const basla = (level, url = '/index.html') => {
  cy.visit(url);
  cy.get(`[data-cy=level-${level}]`).click(); cy.get('[data-cy=role-0]').click(); cy.get('[data-cy=goal-0]').click();
  cy.window().its('eval').then(e => cy.wrap(e('Model.hazir'), { timeout: 30000 }));
  cy.clock(Date.now(), ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date']);
  cy.get('[data-cy=start]').click();
};
const model = () => cy.window().then(w => w.eval('Model.hazir'), { timeout: 30000 });
const tereddut = n => { for (let i = 0; i <= n; i++) cy.get(`[data-cy=incele-${i % 2}]`).click(); };

describe('Parite: Python kahini ile tarayıcı', () => {
  for (const dosya of ['parite.json', 'parite-300.json']) it(`${dosya}: fark 1e-4'ten küçük`, () => {
    cy.readFile(`tests/${dosya}`).then(({ tolerans, vakalar }) => {
      cy.visit('/index.html');
      model().then(async m => {
        expect(m.durum).to.equal('hazır');
        let enBuyuk = 0;
        for (const v of vakalar) enBuyuk = Math.max(enBuyuk, Math.abs(await m.olasilik(v.girdi) - v.olasilik));
        expect(vakalar.length).to.be.at.least(5);
        expect(enBuyuk).to.be.lessThan(tolerans);
      });
    });
  });
  it('Ekrandaki olasılık kahinle aynı', () => {
    cy.readFile('tests/parite.json').then(({ tolerans, vakalar }) => {
      basla(0); cy.tick(10000); // ilk referans: yeni seviye, karar 1, hiçbir hareket yok
      cy.get('[data-cy=p]').invoke('attr', 'data-p').then(p => expect(Math.abs(p - vakalar[0].olasilik)).to.be.lessThan(tolerans));
    });
  });
  it('Oyun surum.json içindeki kaynağı kullanır', () => {
    cy.visit('/index.html');
    model().then(m => expect(m.kaynak).to.equal(m.surum.taban_url ? 'huggingface' : 'repo'));
  });
});

describe('Model oyunu değiştirir', () => {
  it('M1: tereddüt eden deneyimli oyuncuda tutor konuşur, süre kalkar', () => {
    basla(2); tereddut(6); cy.tick(10000);
    cy.get('[data-cy=p]').invoke('attr', 'data-p').then(p => expect(+p).to.be.at.least(0.5));
    cy.get('[data-cy=tutor-reply]').should('contain', '?'); cy.get('[data-cy=timer]').should('have.text', 'süre yok');
    cy.tick(70000); cy.get('[data-cy=choice-0]').should('be.visible');
  });
  it('M2: aynı sahnede rahat oyuncuda tutor susar, süre işler', () => {
    basla(2); cy.tick(10000);
    cy.get('[data-cy=p]').invoke('attr', 'data-p').then(p => expect(+p).to.be.lessThan(0.5));
    cy.get('[data-cy=tutor-reply]').should('have.text', ''); cy.get('[data-cy=timer]').should('have.text', '50');
  });
  it('M4: Hugging Face yoksa repodaki kopya', () => {
    cy.intercept('https://huggingface.co/**', { forceNetworkError: true });
    cy.visit('/index.html');
    model().then(m => expect(m.kaynak).to.equal('repo'));
  });
  it('M4: hiçbir model yoksa oyun kurallarla sürer', () => {
    cy.intercept('https://huggingface.co/**', { forceNetworkError: true }); cy.intercept('**/model/**', { statusCode: 404 });
    basla(2); tereddut(6); cy.tick(10000);
    cy.get('[data-cy=model-durum]').should('contain', 'kurallarla'); cy.get('[data-cy=timer]').should('have.text', '50');
    cy.get('[data-cy=choice-1]').click(); cy.get('[data-cy=why]').should('be.visible');
  });
  it('Gölge: yayın yüzdesi 0 ise model hesaplar ama karışmaz', () => {
    cy.readFile('surum.json').then(s => cy.intercept('**/surum.json', { ...s, yayin_yuzdesi: 0 }));
    basla(2); tereddut(6); cy.tick(10000);
    cy.get('[data-cy=p]').should('exist'); cy.get('[data-cy=tutor-reply]').should('have.text', ''); cy.get('[data-cy=timer]').should('have.text', '50');
  });
});

describe('Veri toplama modu', () => {
  it('M5: tutor karışmaz, beş nöbet 15 geçerli satır üretir', () => {
    basla(1, '/index.html?veri=1'); tereddut(3); cy.tick(10000);
    cy.get('[data-cy=p]').should('not.exist'); cy.get('[data-cy=tutor-reply]').should('have.text', '');
    for (let n = 0; n < 5; n++) {
      for (let k = 0; k < 3; k++) { cy.get('[data-cy=choice-0]').click(); cy.get('[data-cy=next]').click(); }
      if (n < 4) cy.get('[data-cy=siradaki]').click();
    }
    cy.get('[data-cy=kayit]').invoke('val').then(v => {
      const s = v.split('\n').map(x => x.split(','));
      expect(s).to.have.length(15); expect(new Set(s.map(x => x[1])).size).to.equal(5);
      expect(s.every(x => x.length === 11)).to.equal(true);
      expect(s[0].slice(2, 9)).to.deep.equal(['1', '1', '1', '0', '0', '3', '0']);
      expect(s.map(x => x[10]).join('')).to.equal('100011110010101');
    });
  });
});
