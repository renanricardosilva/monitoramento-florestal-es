// Testa as regras do aplicativo sem abrir o navegador: node --test aplicativo/testes/logica.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const regras = html.split('/*LOGICA*/')[1].split('/*FIM*/')[0];
const app = new Function(regras + `
  return { ST, REG, MICR, etapas, historico, semente, leLote, concilia, resultados, territorio, vazio, valida };`)();
const base = [...app.semente(), ...app.historico()];

test('cada etapa do funil é a anterior menos os alertas que pararam nela', () => {
  const e = app.etapas(app.resultados(base, { per: 'todo' }).p.cont);
  assert.equal(e[0][1], base.length);
  for (let i = 1; i < e.length; i++) {
    const saiu = e[i][2].reduce((n, x) => n + x[0], 0);
    assert.equal(e[i][1], e[i - 1][1] - saiu, e[i][0]);
  }
});

test('os totais por território somam o total do estado', () => {
  const r = app.resultados(base, { per: 'todo' });
  const m = app.territorio(r.pubs, r.T);
  for (const nivel of ['mac:', 'mic:', 'mun:']) {
    const linhas = Object.keys(m).filter(k => k.startsWith(nivel));
    assert.equal(linhas.reduce((n, k) => n + m[k].n, 0), m.tot.n, nivel);
    assert.ok(Math.abs(linhas.reduce((n, k) => n + m[k].multa, 0) - m.tot.multa) < 0.01, nivel);
  }
});

test('os 78 municípios têm macrorregião e microrregião', () => {
  assert.equal(Object.keys(app.REG).length, 78);
  assert.equal(Object.keys(app.MICR).length, 78);
});

test('o período escolhido na barra limita alertas e multas', () => {
  const todo = app.resultados(base, { per: 'todo' });
  const mes = todo.emi.find(x => x.alertas > 0).m;
  const um = app.resultados(base, { per: 'livre', de: mes, ate: mes });
  assert.ok(um.total > 0 && um.total < todo.total);
  assert.ok(um.pubs.every(a => a.pub.startsWith(mes)));
  assert.ok(um.mes.every(x => x.m === mes));
});

test('o formulário recusa fiscalização antes da publicação do alerta', () => {
  const alerta = base.find(a => !a.rec);
  const r = { ...app.vazio(), dec: 'campo', uni: 'BPMA', env: alerta.pub, fisc: 'sim', dt: '2020-01-01', nf: '1', inf: 'nao' };
  assert.ok(app.valida(r, alerta, base).e.dt);
});

test('a fila recebe só desmatamento do ES que ainda não foi triado', () => {
  const relatorio = [
    'idt_alerta;tipo;cidade;area_ha;dat_public',
    '1;Desmatamento - Corte raso;Aracruz - ES;1.5;2026-10-01',
    '2;Queimada;Linhares - ES;3;2026-10-01',
    '3;Desmatamento - Corte raso;Aimorés - MG;2;2026-10-01',
    '4;Desmatamento - Degradação;Castelo - ES;1;2026-10-02'].join('\n');
  const c = app.concilia(relatorio, '', [], [4]);
  assert.deepEqual(c.fila.map(a => a.id), [1]);
});
