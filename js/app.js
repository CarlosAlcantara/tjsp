/* Estudos TJSP · Oficial de Justiça 2026
   Site estático: todo o progresso fica no localStorage do navegador. */
(function () {
'use strict';

const T = window.TEORIA, Q = window.QUESTOES, ARQ = window.ARQUIVOS;
const PROVA_DATA = '2027-03-14';
const CHAVE = 'tjspoj2026.v1';
const LETRAS = ['A', 'B', 'C', 'D', 'E'];
const PROVAS = [
  { sig: 'OJ 2024', nome: 'Oficial de Justiça 2024' },
  { sig: 'OJ 2023', nome: 'Oficial de Justiça 2023' },
  { sig: 'ESC 2025', nome: 'Escrevente 2025' },
  { sig: 'ESC 2024', nome: 'Escrevente 2024' },
  { sig: 'ESC 2021', nome: 'Escrevente 2021' },
];
const NOME_CURTO = { port: 'Português', penal: 'Penal', ppenal: 'Proc. Penal', cpc: 'Proc. Civil', const: 'Constitucional', adm: 'Administrativo', civil: 'Civil', legesp: 'Legislação Especial', atual: 'Atualidades e EPD', mat: 'Matemática e RL', info: 'Informática' };
const PESO = { port: 15, penal: 6, ppenal: 6, cpc: 6, const: 6, adm: 5, civil: 5, legesp: 6, atual: 3, mat: 7, info: 5 };

// ---------- índices ----------
const MAT = {}; const AULA = {}; const AULAS = [];
T.materias.forEach(m => {
  MAT[m.key] = m;
  m.aulas.forEach((a, i) => { a.mat = m.key; a.idx = i; AULA[a.id] = a; AULAS.push(a); });
});
const QID = {}; Q.q.forEach(q => { QID[q.id] = q; });
const qPorMat = k => Q.q.filter(q => q.m === k);

// ---------- estado ----------
function novoEstado() { return { aulas: {}, feitas: {}, hist: [], fix: {}, tarefas: {}, cfg: {}, sessao: null }; }
let S;
try { S = Object.assign(novoEstado(), JSON.parse(localStorage.getItem(CHAVE) || '{}')); } catch (e) { S = novoEstado(); }
if (!S.cfg.inicio) S.cfg.inicio = hojeISO();
function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) { alertaFalha(); } atualizaBadge(); }
let avisouFalha = false;
function alertaFalha() { if (!avisouFalha) { avisouFalha = true; console.warn('Não foi possível salvar no localStorage.'); } }

// ---------- utilidades ----------
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function hojeISO() { const d = new Date(); return iso(d); }
function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function dt(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
function addDias(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
const DSEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
function fmtData(d) { return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); }
function fmtDataHora(t) { const d = new Date(t); return fmtData(d) + '/' + d.getFullYear() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
function barra(p, fina) { return `<div class="barra${fina ? ' fina' : ''}" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>`; }
function embaralha(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function nomeArq(f) { return f.split('/').pop(); }
function diasAteProva() { return Math.ceil((dt(PROVA_DATA) - dt(hojeISO())) / 86400000); }
function provaNome(sig) { const p = PROVAS.find(x => x.sig === sig); return p ? p.nome : sig; }
const $app = document.getElementById('app');

// ---------- progresso ----------
function aulasFeitas(k) { return (k ? MAT[k].aulas : AULAS).filter(a => S.aulas[a.id]).length; }
function totalAulas(k) { return (k ? MAT[k].aulas : AULAS).length; }
function feitasLista(k) { return Object.keys(S.feitas).filter(id => QID[id] && (!k || QID[id].m === k)); }
function acertos(k) { return feitasLista(k).filter(id => S.feitas[id].ok).length; }
function atualizaBadge() { const b = document.getElementById('badgeFeitas'); if (b) b.textContent = feitasLista().length; }

function registraResposta(qid, letra) {
  const q = QID[qid]; if (!q) return null;
  const ok = letra === q.g;
  const ant = S.feitas[qid];
  S.feitas[qid] = { a: letra, ok, t: Date.now(), n: (ant ? ant.n : 0) + 1 };
  S.hist.push({ q: qid, a: letra, ok, t: Date.now() });
  if (S.hist.length > 5000) S.hist = S.hist.slice(-5000);
  salvar();
  return ok;
}

// ---------- menu ----------
function montaMenu() {
  const dl = document.getElementById('dropApostilas');
  const nomeAp = f => { const m = T.materias.find(x => f.endsWith(x.pdf)); return m ? m.nome : nomeArq(f).replace(/_/g, ' ').replace('.pdf', ''); };
  const nomePk = f => nomeArq(f).replace(/^Pack_\d+_/, '').replace('.pdf', '').replace(/_/g, ' ').replace('Lingua', 'Língua').replace('Legislacao', 'Legislação').replace('Matematica', 'Matemática').replace('Raciocinio Logico', 'Raciocínio Lógico').replace('Informatica', 'Informática');
  const ordem = T.materias.map(m => 'apostilas/' + m.pdf);
  const aps = ARQ.apostilas.slice().sort((a, b) => ordem.indexOf(a.f) - ordem.indexOf(b.f));
  dl.innerHTML = '<div class="sep">Apostilas (PDF)</div>' +
    aps.map(a => `<a href="${esc(a.f)}" download>${esc(nomeAp(a.f))}<small>${a.s}</small></a>`).join('') +
    '<div class="sep">Packs de questões (PDF, gabarito no fim)</div>' +
    ARQ.packs.map(a => `<a href="${esc(a.f)}" download>${esc(nomePk(a.f))}<small>${a.s}</small></a>`).join('') +
    `<div class="sep">Outros</div><a href="${esc(ARQ.edital.f)}" target="_blank" rel="noopener">Edital do concurso<small>${ARQ.edital.s}</small></a>` +
    `<a href="#/apostilas">Ver todos os downloads<small>→</small></a>`;
  const drop = dl.parentElement, btn = drop.querySelector('.drop-btn');
  btn.addEventListener('click', e => { e.stopPropagation(); const ab = drop.classList.toggle('aberto'); btn.setAttribute('aria-expanded', ab); });
  document.addEventListener('click', e => { if (!drop.contains(e.target)) { drop.classList.remove('aberto'); btn.setAttribute('aria-expanded', 'false'); } });
  const mb = document.getElementById('menuBtn'), menu = document.getElementById('menu');
  mb.addEventListener('click', () => { const ab = menu.classList.toggle('aberto'); mb.setAttribute('aria-expanded', ab); });
  menu.addEventListener('click', e => { if (e.target.tagName === 'A') { menu.classList.remove('aberto'); drop.classList.remove('aberto'); } });
}

// ---------- modal ----------
const $modal = document.getElementById('modal');
function abreModal(html, apos) { document.getElementById('modalBody').innerHTML = html; $modal.hidden = false; if (apos) apos(document.getElementById('modalBody')); }
function fechaModal() { $modal.hidden = true; document.getElementById('modalBody').innerHTML = ''; }
document.getElementById('modalX').addEventListener('click', fechaModal);
$modal.addEventListener('click', e => { if (e.target === $modal) fechaModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$modal.hidden) fechaModal(); });

// ---------- cronograma ----------
function ordemAulas() {
  const keys = T.materias.map(m => m.key), feito = {}, out = [];
  keys.forEach(k => feito[k] = 0);
  while (out.length < AULAS.length) {
    let best = null, bv = Infinity;
    keys.forEach(k => {
      const tot = MAT[k].aulas.length; if (feito[k] >= tot) return;
      const v = feito[k] / tot - PESO[k] / 10000;
      if (v < bv) { bv = v; best = k; }
    });
    out.push(MAT[best].aulas[feito[best]]); feito[best]++;
  }
  return out;
}
const REVISAO = [
  { t: 'Simulado: prova completa de Oficial de Justiça 2024 (100 questões, cronometre 4h30)', tipo: 'sim', link: '#/questoes?prova=OJ%202024' },
  { t: 'Corrigir o simulado: releia as aulas dos temas que você errou', tipo: 'rev', link: '#/feitas' },
  { t: 'Revisão de Língua Portuguesa: quadros e pegadinhas das 9 aulas + 15 questões', tipo: 'rev', link: '#/questoes?m=port&n=15' },
  { t: 'Discursivas: escreva 2 respostas a partir dos modelos das apostilas (parte final de cada apostila)', tipo: 'rev', link: '#/apostilas' },
  { t: 'Simulado: prova completa de Oficial de Justiça 2023 (100 questões)', tipo: 'sim', link: '#/questoes?prova=OJ%202023' },
  { t: 'Refazer as questões que você errou', tipo: 'rev', link: '#/feitas' },
  { t: 'Revisão leve do Bloco III: Atualidades, EPD, Matemática e Informática', tipo: 'rev', link: '#/teoria' },
  { t: 'Simulado: Escrevente 2025 (70 questões, mesmo formato de 70 objetivas)', tipo: 'sim', link: '#/questoes?prova=ESC%202025' },
  { t: 'Revisão: Direito Penal e Processual Penal (pegadinhas) + 20 questões', tipo: 'rev', link: '#/questoes?m=penal,ppenal&n=20' },
  { t: 'Revisão: Processo Civil e Normas da Corregedoria (oficial de justiça) + 20 questões', tipo: 'rev', link: '#/questoes?m=cpc,legesp&n=20' },
  { t: 'Revisão: Constitucional, Administrativo e Civil + 20 questões', tipo: 'rev', link: '#/questoes?m=const,adm,civil&n=20' },
  { t: 'Refazer as questões erradas e reler os destaques da lei seca', tipo: 'rev', link: '#/feitas' },
  { t: 'Revisão leve: só quadros e pegadinhas. Descanse à noite e separe documento e caneta preta', tipo: 'rev', link: '#/teoria' },
];
function gerarCronograma() {
  const prova = dt(PROVA_DATA);
  let ini = dt(S.cfg.inicio || hojeISO());
  if (ini >= prova) ini = addDias(prova, -1);
  const totalDias = Math.round((prova - ini) / 86400000);
  const nRev = Math.max(0, Math.min(REVISAO.length, Math.floor(totalDias * 0.17)));
  const revIni = addDias(prova, -nRev);
  const folgaDomingo = S.cfg.domingo !== 'estudo';
  const dias = [];
  for (let d = new Date(ini); d < revIni; d = addDias(d, 1)) dias.push(new Date(d));
  const estudo = dias.filter((d, i) => !(folgaDomingo && d.getDay() === 0 && i > 0));
  const ordem = ordemAulas(), N = ordem.length, E = Math.max(1, estudo.length);
  const plano = new Map();
  estudo.forEach((d, i) => {
    const a0 = Math.round(i * N / E), a1 = Math.round((i + 1) * N / E);
    plano.set(iso(d), ordem.slice(a0, a1));
  });
  const out = [];
  let semanaMats = new Set();
  dias.forEach(d => {
    const k = iso(d), itens = [];
    if (plano.has(k)) {
      const aulas = plano.get(k);
      aulas.forEach(a => { itens.push({ tipo: 'aula', aula: a.id }); semanaMats.add(a.mat); });
      const ms = [...new Set(aulas.map(a => a.mat))];
      if (ms.length) itens.push({ tipo: 'q', t: `10 questões de ${ms.map(m => NOME_CURTO[m]).join(' e ')}`, link: `#/questoes?m=${ms.join(',')}&n=10`, id: 'q-' + k });
    } else {
      const ms = [...semanaMats];
      itens.push({ tipo: 'rev', t: 'Revisão da semana: releia quadros e pegadinhas das aulas estudadas', link: '#/teoria', id: 'r-' + k });
      if (ms.length) itens.push({ tipo: 'q', t: `20 questões das matérias da semana`, link: `#/questoes?m=${ms.join(',')}&n=20`, id: 'q-' + k });
    }
    if (d.getDay() === 0) semanaMats = new Set();
    out.push({ d, itens });
  });
  const revDias = [];
  for (let d = new Date(revIni); d < prova; d = addDias(d, 1)) revDias.push(new Date(d));
  const tarefas = revDias.length >= REVISAO.length ? REVISAO : REVISAO.slice(0, revDias.length - 1).concat(REVISAO.slice(-1));
  revDias.forEach((d, i) => { const r = tarefas[i] || REVISAO[REVISAO.length - 1]; out.push({ d, itens: [{ tipo: r.tipo, t: r.t, link: r.link, id: 'f-' + iso(d) }] }); });
  out.push({ d: prova, itens: [{ tipo: 'sim', t: 'DIA DA PROVA: 70 objetivas + 2 discursivas, período vespertino, 5 horas. Boa prova!', id: 'prova' }] });
  return out;
}
function itemFeito(it) { return it.tipo === 'aula' ? !!S.aulas[it.aula] : !!S.tarefas[it.id]; }
function htmlItem(it) {
  const ok = itemFeito(it);
  const tag = { aula: '<span class="tag">Aula</span>', q: '<span class="tag">Questões</span>', rev: '<span class="tag rev">Revisão</span>', sim: '<span class="tag sim">Simulado</span>' }[it.tipo];
  let corpo;
  if (it.tipo === 'aula') { const a = AULA[it.aula]; corpo = `${tag}<a href="#/aula/${a.id}">${esc(NOME_CURTO[a.mat])}: ${esc(a.titulo)}</a>`; }
  else corpo = `${tag}${it.link ? `<a href="${it.link}">${esc(it.t)}</a>` : `<span class="t">${esc(it.t)}</span>`}`;
  const key = it.tipo === 'aula' ? 'a:' + it.aula : 't:' + it.id;
  return `<li class="${ok ? 'ok' : ''}"><button class="chk" data-chk="${esc(key)}" aria-label="Marcar como feito" style="background:${ok ? '' : '#fff'}">${ok ? '✓' : ''}</button><div>${corpo}</div></li>`;
}
function htmlDia(x) {
  const hoje = iso(x.d) === hojeISO();
  return `<div class="dia${hoje ? ' hoje' : ''}"><div class="data">${DSEM[x.d.getDay()]}, ${fmtData(x.d)}${hoje ? '<small>hoje</small>' : ''}</div><ul>${x.itens.map(htmlItem).join('')}</ul></div>`;
}
function semanas(cron) {
  const ws = []; let cur = null;
  cron.forEach(x => {
    const seg = addDias(x.d, -((x.d.getDay() + 6) % 7)); const k = iso(seg);
    if (!cur || cur.k !== k) { cur = { k, seg, dias: [] }; ws.push(cur); }
    cur.dias.push(x);
  });
  return ws;
}
function ligaChecks(raiz, rerender) {
  raiz.querySelectorAll('[data-chk]').forEach(b => b.addEventListener('click', () => {
    const [tp, id] = [b.dataset.chk.slice(0, 1), b.dataset.chk.slice(2)];
    if (tp === 'a') { if (S.aulas[id]) delete S.aulas[id]; else S.aulas[id] = Date.now(); }
    else { if (S.tarefas[id]) delete S.tarefas[id]; else S.tarefas[id] = Date.now(); }
    salvar(); rerender();
  }));
}

// ---------- páginas ----------
function blocoProgresso(detalhe) {
  const fa = aulasFeitas(), ta = totalAulas(), p = pct(fa, ta);
  const nf = feitasLista().length, na = acertos();
  let h = `<div class="card"><div class="barra-rot"><h2 style="margin:0">Progresso do conteúdo</h2><b>${p}%</b></div>${barra(p)}
  <div class="stats"><div><b>${fa}/${ta}</b>aulas estudadas</div><div><b>${nf}</b>questões feitas</div><div><b>${nf ? pct(na, nf) + '%' : '—'}</b>de acertos</div><div><b>${Math.max(0, diasAteProva())}</b>dias até a prova</div></div>`;
  h += `<div class="mats-prog">` + T.materias.map(m => { const f = aulasFeitas(m.key), t = totalAulas(m.key); return `<a href="#/teoria/${m.key}"><div class="r"><span>${esc(NOME_CURTO[m.key])}</span><span class="muted">${f}/${t}</span></div>${barra(pct(f, t), true)}</a>`; }).join('') + `</div>`;
  if (detalhe) h += '';
  return h + '</div>';
}
function pgInicio() {
  const cron = gerarCronograma(), hoje = dt(hojeISO());
  let i0 = cron.findIndex(x => x.d >= hoje); if (i0 < 0) i0 = cron.length - 1;
  const prox7 = cron.slice(i0, i0 + 7);
  const d = diasAteProva();
  $app.innerHTML = `
  <div class="hero"><div><h1>Concurso TJSP · Oficial de Justiça 2026</h1><div class="muted">VUNESP · 70 objetivas + 2 discursivas · prova em 14/03/2027</div></div>
  <div class="contagem"><b>${Math.max(0, d)}</b><small>dias para a prova</small></div></div>
  <div class="tiles">
    <a class="tile teoria" href="#/teoria"><div class="ic">📘</div><b>Teoria</b><span>${totalAulas()} aulas curtas, cada uma com questão de fixação</span></a>
    <a class="tile questoes" href="#/questoes"><div class="ic">✍️</div><b>Questões</b><span>${Q.q.length} questões oficiais do TJSP: escolha o tema e a quantidade</span></a>
  </div>
  ${blocoProgresso()}
  <div class="card"><div class="barra-rot"><h2 style="margin:0">Cronograma: próximos 7 dias</h2><a href="#/cronograma">Ver cronograma completo →</a></div>
  <div class="semana" style="margin-top:12px">${prox7.map(htmlDia).join('')}</div></div>`;
  ligaChecks($app, pgInicio);
}

function pgApostilas() {
  const nomeAp = f => { const m = T.materias.find(x => f.endsWith(x.pdf)); return m ? m.nome : nomeArq(f); };
  $app.innerHTML = `<h1>Downloads</h1>
  <h2>Apostilas (teoria + lei seca + questões comentadas + discursivas)</h2><div class="downloads">${T.materias.map(m => { const a = ARQ.apostilas.find(x => x.f.endsWith(m.pdf)); return a ? `<a href="${esc(a.f)}" download>📄 ${esc(nomeAp(a.f))}<small>${a.s}</small></a>` : ''; }).join('')}</div>
  <h2>Packs de questões por matéria (cadernos originais, gabarito no fim)</h2><div class="downloads">${ARQ.packs.map(a => `<a href="${esc(a.f)}" download>🗂️ ${esc(nomeArq(a.f).replace('.pdf', '').replace(/_/g, ' '))}<small>${a.s}</small></a>`).join('')}</div>
  <h2>Edital</h2><div class="downloads"><a href="${esc(ARQ.edital.f)}" target="_blank" rel="noopener">📜 Edital TJSP Oficial de Justiça 2026<small>${ARQ.edital.s}</small></a></div>`;
}

function pgTeoria() {
  const prox = ordemAulas().find(a => !S.aulas[a.id]);
  $app.innerHTML = `<h1>Teoria</h1><p class="muted">Aulas curtas tiradas das apostilas: visão geral, pontos-chave, pegadinhas da VUNESP e uma questão de fixação. A lei seca completa está na apostila de cada matéria (menu Apostilas).</p>
  ${prox ? `<div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><div class="muted">Próxima aula sugerida</div><b>${esc(NOME_CURTO[prox.mat])}: ${esc(prox.titulo)}</b></div><a class="btn" href="#/aula/${prox.id}">Continuar →</a></div>` : '<div class="card">🎉 Você concluiu todas as aulas! Agora é revisão e questões.</div>'}
  <div class="grade">${T.materias.map(m => { const f = aulasFeitas(m.key), t = totalAulas(m.key); return `<a class="mat-card" href="#/teoria/${m.key}"><small>${esc(m.bloco)}</small><b>${esc(m.nome)}</b><small>${t} aulas · ${qPorMat(m.key).length} questões no banco</small>${barra(pct(f, t), true)}<small>${f} de ${t} estudadas</small></a>`; }).join('')}</div>`;
}

function pgMateria(k) {
  const m = MAT[k]; if (!m) return pg404();
  const ce = (T.ce || {})[k];
  $app.innerHTML = `<div class="migalha"><a href="#/teoria">Teoria</a> › ${esc(m.nome)}</div><h1>${esc(m.nome)}</h1>
  <div class="linha-btns" style="margin:-4px 0 18px"><a class="btn sec peq" href="apostilas/${esc(m.pdf)}" download>📄 Baixar a apostila</a><a class="btn sec peq" href="#/questoes?m=${k}&n=10">✍️ 10 questões desta matéria</a></div>
  <ol class="lista-aulas">${m.aulas.map((a, i) => `<li class="${S.aulas[a.id] ? 'feita' : ''}"><a href="#/aula/${a.id}"><span class="num">${S.aulas[a.id] ? '✓' : i + 1}</span><span><b>${esc(a.titulo)}</b><small>${esc(a.arts || '')}</small></span></a></li>`).join('')}</ol>
  ${ce ? `<div class="card"><h2 style="margin-top:0">Treino rápido: certo ou errado</h2><p class="muted">Clique em Certo ou Errado em cada afirmação.</p><div id="ce">${ce.map((c, i) => `<div class="qbox" data-ce="${i}"><p style="margin:0 0 8px">${esc(c[0])}</p><div class="linha-btns" style="margin:0"><button class="btn sec peq" data-v="1">Certo</button><button class="btn sec peq" data-v="0">Errado</button></div><div class="fb"></div></div>`).join('')}</div></div>` : ''}`;
  $app.querySelectorAll('[data-ce]').forEach(div => {
    const c = ce[+div.dataset.ce];
    div.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      const ok = (b.dataset.v === '1') === !!c[1];
      div.querySelector('.fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'erro'}"><b>${ok ? 'Acertou!' : 'Errou.'}</b> A afirmação está <b>${c[1] ? 'CERTA' : 'ERRADA'}</b>. ${c[2] || ''}</div>`;
      div.querySelectorAll('button').forEach(x => x.disabled = true);
    }));
  });
}

function htmlFix(a, i, f) {
  const st = S.fix[a.id + ':' + i];
  const en = f.html ? f.enun : esc(f.enun);
  return `<div class="qbox" data-fix="${i}"><span class="qh">${esc(f.origem)}</span><p>${en}</p>
  <ul class="alts">${f.alts.map((t, j) => { let c = ''; if (st) { if (LETRAS[j] === f.gab) c = ' certa'; else if (LETRAS[j] === st.a) c = ' errada'; } return `<li><button class="alt${c}" data-l="${LETRAS[j]}"${st ? ' disabled' : ''}><b>(${LETRAS[j]})</b><span>${esc(t)}</span></button></li>`; }).join('')}</ul>
  <div class="fb">${st ? fbFix(f, st.a) : ''}</div></div>`;
}
function fbFix(f, a) {
  const ok = a === f.gab;
  return `<div class="feedback ${ok ? 'ok' : 'erro'}"><b>${ok ? 'Acertou!' : 'Errou.'}</b> Gabarito: <b>${f.gab}</b>. ${f.com}</div><button class="btn sec peq" data-refazer style="margin-top:8px">Tentar de novo</button>`;
}
function pgAula(id) {
  const a = AULA[id]; if (!a) return pg404();
  const m = MAT[a.mat], ant = m.aulas[a.idx - 1], prox = m.aulas[a.idx + 1];
  const feita = !!S.aulas[id];
  $app.innerHTML = `<div class="migalha"><a href="#/teoria">Teoria</a> › <a href="#/teoria/${m.key}">${esc(m.nome)}</a> › Aula ${a.idx + 1}</div>
  <article class="aula conteudo">
    <h1>${esc(a.titulo)}</h1>${a.arts ? `<p class="arts">${esc(a.arts)}</p>` : ''}
    <h2>Visão geral</h2>${a.intro}
    <h2>${esc(a.tpontos || 'Pontos-chave')}</h2>${a.pontos}
    ${a.peg.length ? `<h2>Pegadinhas da VUNESP</h2><ul class="peg">${a.peg.map(p => `<li>${p}</li>`).join('')}</ul>` : ''}
    <p class="muted" style="margin-top:14px">📄 A lei seca completa deste tema está na <a href="apostilas/${esc(m.pdf)}" download>apostila de ${esc(m.nome)}</a>.</p>
    <h2>Questão de fixação</h2>
    ${htmlFix(a, 0, a.fix[0])}
    ${a.fix.length > 1 ? `<details><summary style="cursor:pointer;font-weight:600;color:var(--azul)">Mais ${a.fix.length - 1} questão(ões) deste tema</summary>${a.fix.slice(1).map((f, i) => htmlFix(a, i + 1, f)).join('')}</details>` : ''}
    <div class="linha-btns"><button class="btn ${feita ? 'sec' : 'ouro'}" id="btnFeita">${feita ? '✓ Aula estudada (desmarcar)' : 'Marcar aula como estudada'}</button></div>
    <div class="nav-aula">${ant ? `<a class="btn sec" href="#/aula/${ant.id}">← ${esc(ant.titulo)}</a>` : '<span></span>'}${prox ? `<a class="btn" href="#/aula/${prox.id}">${esc(prox.titulo)} →</a>` : `<a class="btn" href="#/teoria">Voltar às matérias</a>`}</div>
  </article>`;
  embrulhaTabelas($app);
  $app.querySelector('#btnFeita').addEventListener('click', () => { if (S.aulas[id]) delete S.aulas[id]; else S.aulas[id] = Date.now(); salvar(); pgAula(id); });
  $app.querySelectorAll('[data-fix]').forEach(div => ligaFix(a, +div.dataset.fix, div));
}
function ligaFix(a, i, div) {
  const f = a.fix[i];
  div.querySelectorAll('.alt').forEach(b => b.addEventListener('click', () => {
    const l = b.dataset.l;
    S.fix[a.id + ':' + i] = { a: l, ok: l === f.gab, t: Date.now() };
    if (f.qid && QID[f.qid]) registraResposta(f.qid, l); else salvar();
    if (i === 0 && !S.aulas[a.id]) { S.aulas[a.id] = Date.now(); salvar(); const bt = document.getElementById('btnFeita'); if (bt) { bt.className = 'btn sec'; bt.textContent = '✓ Aula estudada (desmarcar)'; } }
    const novo = document.createElement('div'); novo.innerHTML = htmlFix(a, i, f);
    const nd = novo.firstElementChild; div.replaceWith(nd); ligaFix(a, i, nd);
  }));
  const r = div.querySelector('[data-refazer]');
  if (r) r.addEventListener('click', () => { delete S.fix[a.id + ':' + i]; salvar(); const novo = document.createElement('div'); novo.innerHTML = htmlFix(a, i, f); const nd = novo.firstElementChild; div.replaceWith(nd); ligaFix(a, i, nd); });
}
function embrulhaTabelas(raiz) { raiz.querySelectorAll('table.quadro').forEach(t => { if (!t.parentElement.classList.contains('tab-wrap')) { const w = document.createElement('div'); w.className = 'tab-wrap'; t.replaceWith(w); w.appendChild(t); } }); }

// ---------- questões: montagem ----------
function parseQuery(qs) { const o = {}; (qs || '').split('&').forEach(p => { if (!p) return; const [k, v] = p.split('='); o[decodeURIComponent(k)] = decodeURIComponent(v || ''); }); return o; }
let cfgQ = null;
function pgQuestoes(qs) {
  const par = parseQuery(qs);
  if (!cfgQ) cfgQ = { mats: [], n: 10, filtro: 'ineditas', origem: 'todas', modo: 'tema', prova: 'OJ 2024', correcao: 'imediata' };
  if (par.m) { cfgQ.mats = par.m.split(',').filter(k => MAT[k]); cfgQ.modo = 'tema'; }
  if (par.n) cfgQ.n = Math.max(1, +par.n || 10);
  if (par.prova) { cfgQ.modo = 'prova'; cfgQ.prova = par.prova; }
  if (qs) { history.replaceState(null, '', '#/questoes'); }
  const sessaoAberta = S.sessao && S.sessao.i < S.sessao.ids.length;
  render();
  function pool() {
    let p = Q.q.filter(q => cfgQ.mats.includes(q.m));
    if (cfgQ.origem === 'oj') p = p.filter(q => q.p.startsWith('OJ'));
    if (cfgQ.filtro === 'ineditas') p = p.filter(q => !S.feitas[q.id]);
    if (cfgQ.filtro === 'erradas') p = p.filter(q => S.feitas[q.id] && !S.feitas[q.id].ok);
    return p;
  }
  function render() {
    const disp = pool().length;
    const contaMat = k => { let p = qPorMat(k); if (cfgQ.origem === 'oj') p = p.filter(q => q.p.startsWith('OJ')); const fe = p.filter(q => S.feitas[q.id]).length; return `${p.length - fe}/${p.length}`; };
    $app.innerHTML = `<h1>Questões</h1>
    ${sessaoAberta ? `<div class="aviso" style="margin-bottom:16px">Você tem uma sessão em andamento (${S.sessao.i}/${S.sessao.ids.length}). <a href="#/sessao">Continuar</a></div>` : ''}
    <div class="chips" style="margin-bottom:6px"><button class="chip ${cfgQ.modo === 'tema' ? 'on' : ''}" data-modo="tema">Por tema</button><button class="chip ${cfgQ.modo === 'prova' ? 'on' : ''}" data-modo="prova">Simulado: prova completa</button></div>
    <div class="card">${cfgQ.modo === 'tema' ? `
      <div class="campo"><span class="rot">1. Escolha o(s) tema(s)</span><div class="chips">${T.materias.map(m => `<button class="chip ${cfgQ.mats.includes(m.key) ? 'on' : ''}" data-mat="${m.key}">${esc(NOME_CURTO[m.key])}<small>${contaMat(m.key)}</small></button>`).join('')}</div>
      <div class="linha-btns" style="margin-top:8px"><button class="btn sec peq" id="todas">Marcar todas</button><button class="btn sec peq" id="nenhuma">Limpar</button></div><p class="muted" style="font-size:.85rem;margin:.6em 0 0">O número ao lado de cada tema mostra inéditas/total.</p></div>
      <div class="campo"><span class="rot">2. Quais questões?</span><div class="radio-l">${[['ineditas', 'Só as que ainda não fiz'], ['todas', 'Todas'], ['erradas', 'Só as que errei']].map(([v, t]) => `<button class="chip ${cfgQ.filtro === v ? 'on' : ''}" data-filtro="${v}">${t}</button>`).join('')}</div>
      <div class="radio-l" style="margin-top:8px">${[['todas', 'Todas as provas (OJ e Escrevente)'], ['oj', 'Só provas de Oficial de Justiça']].map(([v, t]) => `<button class="chip ${cfgQ.origem === v ? 'on' : ''}" data-origem="${v}">${t}</button>`).join('')}</div></div>
      <div class="campo"><label for="qtd">3. Quantidade</label><div class="radio-l" style="align-items:center"><input type="number" id="qtd" min="1" max="${Math.max(1, disp)}" value="${Math.min(cfgQ.n, Math.max(1, disp))}" style="width:90px">${[5, 10, 20, 30].map(n => `<button class="chip" data-n="${n}">${n}</button>`).join('')}<span class="muted">${disp} disponíveis</span></div></div>
      <div class="linha-btns"><button class="btn ouro" id="iniciar" ${disp ? '' : 'disabled'}>Começar ▶</button></div>`
      : `
      <div class="campo"><label for="selProva">Prova</label><select id="selProva">${PROVAS.map(p => `<option value="${p.sig}" ${cfgQ.prova === p.sig ? 'selected' : ''}>${p.nome} (${Q.q.filter(q => q.p === p.sig).length} questões)</option>`).join('')}</select></div>
      <div class="campo"><span class="rot">Correção</span><div class="radio-l">${[['imediata', 'Mostrar gabarito a cada questão'], ['final', 'Só no final, como na prova']].map(([v, t]) => `<button class="chip ${cfgQ.correcao === v ? 'on' : ''}" data-corr="${v}">${t}</button>`).join('')}</div></div>
      <p class="muted">As questões aparecem na ordem do caderno original. Questões anuladas ficam de fora.</p>
      <div class="linha-btns"><button class="btn ouro" id="iniciarProva">Começar simulado ▶</button></div>`}
    </div>`;
    $app.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => { cfgQ.modo = b.dataset.modo; render(); });
    $app.querySelectorAll('[data-mat]').forEach(b => b.onclick = () => { const k = b.dataset.mat; cfgQ.mats = cfgQ.mats.includes(k) ? cfgQ.mats.filter(x => x !== k) : cfgQ.mats.concat(k); render(); });
    $app.querySelectorAll('[data-filtro]').forEach(b => b.onclick = () => { cfgQ.filtro = b.dataset.filtro; render(); });
    $app.querySelectorAll('[data-origem]').forEach(b => b.onclick = () => { cfgQ.origem = b.dataset.origem; render(); });
    $app.querySelectorAll('[data-corr]').forEach(b => b.onclick = () => { cfgQ.correcao = b.dataset.corr; render(); });
    $app.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { cfgQ.n = +b.dataset.n; render(); });
    const qtd = $app.querySelector('#qtd'); if (qtd) qtd.onchange = () => { cfgQ.n = Math.max(1, +qtd.value || 1); };
    const sp = $app.querySelector('#selProva'); if (sp) sp.onchange = () => { cfgQ.prova = sp.value; };
    const t = $app.querySelector('#todas'); if (t) t.onclick = () => { cfgQ.mats = T.materias.map(m => m.key); render(); };
    const nn = $app.querySelector('#nenhuma'); if (nn) nn.onclick = () => { cfgQ.mats = []; render(); };
    const ini = $app.querySelector('#iniciar');
    if (ini) ini.onclick = () => {
      if (qtd) cfgQ.n = Math.max(1, +qtd.value || 1);
      const ids = embaralha(pool()).slice(0, cfgQ.n).map(q => q.id);
      if (!ids.length) return;
      const titulo = cfgQ.mats.length === T.materias.length ? 'Todas as matérias' : cfgQ.mats.map(k => NOME_CURTO[k]).join(', ');
      iniciaSessao(ids, titulo, 'imediata');
    };
    const ip = $app.querySelector('#iniciarProva');
    if (ip) ip.onclick = () => { const ids = Q.q.filter(q => q.p === cfgQ.prova).sort((a, b) => a.n - b.n).map(q => q.id); iniciaSessao(ids, 'Simulado ' + provaNome(cfgQ.prova), cfgQ.correcao); };
  }
}
function iniciaSessao(ids, titulo, correcao) {
  S.sessao = { ids, i: 0, resp: {}, titulo, correcao, t: Date.now(), conf: false };
  salvar(); location.hash = '#/sessao';
}

function recorte(o, alt) {
  const [src, y, H, W] = o.sp;
  const posY = H > o.h ? (100 * y / (H - o.h)) : 0;
  return `<div class="qimg" role="img" aria-label="${esc(alt)}" style="width:${o.w}px;aspect-ratio:${o.w}/${o.h};background-image:url('${src}');background-size:${(100 * W / o.w).toFixed(4)}% auto;background-position:0 ${posY.toFixed(4)}%"></div>`;
}
function htmlImgQuestao(q, abreTexto) {
  let h = '';
  if (q.t && Q.textos[q.t]) { const tx = Q.textos[q.t]; h += `<details class="texto"${abreTexto ? ' open' : ''}><summary>📖 Texto de apoio</summary><div class="qimg-wrap">${recorte(tx, 'Texto de apoio da questão')}</div></details>`; }
  h += `<div class="qimg-wrap">${recorte(q, 'Questão ' + q.n + ' da prova ' + provaNome(q.p))}</div>`;
  return h;
}
function pgSessao() {
  const s = S.sessao;
  if (!s) { location.hash = '#/questoes'; return; }
  if (s.i >= s.ids.length) return pgResumo();
  const q = QID[s.ids[s.i]];
  if (!q) { s.i++; salvar(); return pgSessao(); }
  const resp = s.resp[q.id];
  const mostrar = s.conf && s.correcao === 'imediata';
  const textoAnterior = s.i > 0 && QID[s.ids[s.i - 1]] && QID[s.ids[s.i - 1]].t === q.t;
  const jaFeita = S.feitas[q.id] && !s.conf;
  $app.innerHTML = `<div class="sessao-topo"><div><b style="color:var(--azul)">${esc(s.titulo)}</b><div class="muted">Questão ${s.i + 1} de ${s.ids.length}</div></div><button class="btn sec peq" id="encerrar">Encerrar sessão</button></div>
  ${barra(pct(s.i, s.ids.length), true)}
  <div class="qbox"><span class="qh">${esc(provaNome(q.p))} · Questão ${q.n} · ${esc(q.s)}</span>${jaFeita ? ` <span class="tag rev">já feita em ${fmtData(new Date(S.feitas[q.id].t))}: ${S.feitas[q.id].ok ? 'acertou' : 'errou'}</span>` : ''}
  ${htmlImgQuestao(q, !textoAnterior)}
  <div class="letras">${LETRAS.map(l => { let c = ''; if (resp === l) c = ' sel'; if (mostrar) { if (l === q.g) c = ' certa'; else if (l === resp) c = ' errada'; } return `<button class="letra${c}" data-l="${l}" ${s.conf ? 'disabled' : ''} aria-label="Alternativa ${l}">${l}</button>`; }).join('')}</div>
  <div id="fb">${mostrar ? fbQuestao(q, resp) : ''}</div>
  <div class="linha-btns">${s.conf ? `<button class="btn" id="prox">${s.i + 1 < s.ids.length ? 'Próxima →' : 'Ver resultado'}</button>` : `<button class="btn ouro" id="conf" ${resp ? '' : 'disabled'}>Responder</button><button class="btn sec" id="pular">Pular</button>`}</div></div>`;
  $app.querySelectorAll('.letra').forEach(b => b.onclick = () => { s.resp[q.id] = b.dataset.l; salvar(); pgSessao(); });
  const c = $app.querySelector('#conf'); if (c) c.onclick = () => { registraResposta(q.id, s.resp[q.id]); s.conf = true; salvar(); if (s.correcao === 'final') { s.i++; s.conf = false; salvar(); } pgSessao(); window.scrollTo({ top: s.correcao === 'final' ? 0 : window.scrollY }); };
  const p = $app.querySelector('#prox'); if (p) p.onclick = () => { s.i++; s.conf = false; salvar(); pgSessao(); window.scrollTo(0, 0); };
  const pu = $app.querySelector('#pular'); if (pu) pu.onclick = () => { delete s.resp[q.id]; s.i++; s.conf = false; salvar(); pgSessao(); window.scrollTo(0, 0); };
  $app.querySelector('#encerrar').onclick = () => { s.ids = s.ids.slice(0, s.i + (s.conf ? 1 : 0)); s.i = s.ids.length; salvar(); pgSessao(); };
}
function fbQuestao(q, resp) {
  const ok = resp === q.g;
  return `<div class="feedback ${ok ? 'ok' : 'erro'}"><b>${ok ? 'Acertou!' : 'Errou.'}</b> ${resp ? `Você marcou <b>${resp}</b>. ` : ''}Gabarito oficial: <b>${q.g}</b>.${q.c ? `<div style="margin-top:6px">${q.c}</div>` : ''}${aulaRelacionada(q)}</div>`;
}
function aulaRelacionada(q) {
  for (const a of MAT[q.m].aulas) if (a.fix.some(f => f.qid === q.id)) return `<div style="margin-top:6px">📘 Aula relacionada: <a href="#/aula/${a.id}">${esc(a.titulo)}</a></div>`;
  return '';
}
function pgResumo() {
  const s = S.sessao;
  const resp = s.ids.filter(id => s.resp[id]);
  const ac = resp.filter(id => s.resp[id] === QID[id].g).length;
  $app.innerHTML = `<h1>Resultado</h1><div class="card"><div class="muted">${esc(s.titulo)}</div><div class="resumo-num">${ac}/${resp.length}</div><div>acertos (${pct(ac, resp.length)}%)${s.ids.length > resp.length ? ` · ${s.ids.length - resp.length} pulada(s)` : ''}</div>
  <div class="linha-btns"><a class="btn ouro" href="#/questoes">Nova sessão</a>${resp.some(id => s.resp[id] !== QID[id].g) ? '<button class="btn sec" id="refazerErr">Refazer as que errei</button>' : ''}<a class="btn sec" href="#/feitas">Questões já feitas</a></div></div>
  <table class="tabela"><thead><tr><th>#</th><th>Questão</th><th>Tema</th><th>Sua</th><th>Gab.</th><th></th></tr></thead><tbody>${s.ids.map((id, i) => { const q = QID[id], r = s.resp[id]; return `<tr class="click" data-q="${id}"><td>${i + 1}</td><td>${esc(q.p)} · Q${q.n}</td><td>${esc(NOME_CURTO[q.m])}</td><td>${r || '—'}</td><td>${q.g}</td><td>${r ? (r === q.g ? '<span class="ok-t">✓</span>' : '<span class="erro-t">✗</span>') : ''}</td></tr>`; }).join('')}</tbody></table>`;
  ligaRevisao($app);
  const re = $app.querySelector('#refazerErr'); if (re) re.onclick = () => iniciaSessao(resp.filter(id => s.resp[id] !== QID[id].g), 'Refazer erradas', 'imediata');
}
function ligaRevisao(raiz) {
  raiz.querySelectorAll('tr[data-q]').forEach(tr => tr.onclick = () => {
    const q = QID[tr.dataset.q], f = S.feitas[q.id];
    abreModal(`<span class="qh">${esc(provaNome(q.p))} · Questão ${q.n} · ${esc(q.s)}</span>${htmlImgQuestao(q, true)}
      ${f ? fbQuestao(q, f.a) + `<p class="muted" style="font-size:.85rem">Respondida ${f.n} vez(es); última em ${fmtDataHora(f.t)}.</p>` : `<div class="feedback ok">Gabarito oficial: <b>${q.g}</b>.${q.c ? '<div>' + q.c + '</div>' : ''}</div>`}
      <div class="linha-btns"><button class="btn" id="refazerUma">Refazer esta questão</button></div>`, b => {
      b.querySelector('#refazerUma').onclick = () => { fechaModal(); iniciaSessao([q.id], 'Refazer questão', 'imediata'); };
    });
  });
}

// ---------- questões já feitas ----------
let filtroFeitas = { m: '', r: '' };
function pgFeitas() {
  const todas = feitasLista();
  let lista = todas.filter(id => (!filtroFeitas.m || QID[id].m === filtroFeitas.m) && (!filtroFeitas.r || (filtroFeitas.r === 'ok') === S.feitas[id].ok));
  lista.sort((a, b) => S.feitas[b].t - S.feitas[a].t);
  const errFiltro = lista.filter(id => !S.feitas[id].ok);
  $app.innerHTML = `<h1>Questões já feitas</h1>
  <div class="card"><div class="stats" style="margin-top:0"><div><b>${todas.length}/${Q.q.length}</b>questões feitas</div><div><b>${acertos()}</b>acertos</div><div><b>${todas.length - acertos()}</b>erros</div><div><b>${todas.length ? pct(acertos(), todas.length) + '%' : '—'}</b>aproveitamento</div></div>
  <div class="tab-wrap"><table class="tabela" style="margin-top:12px"><thead><tr><th>Matéria</th><th>Feitas</th><th>Acertos</th><th style="width:30%">Aproveitamento</th></tr></thead><tbody>${T.materias.map(m => { const f = feitasLista(m.key).length, a = acertos(m.key), tot = qPorMat(m.key).length; return `<tr><td>${esc(NOME_CURTO[m.key])}</td><td>${f}/${tot}</td><td>${a}</td><td>${f ? barra(pct(a, f), true) + `<small class="muted">${pct(a, f)}%</small>` : '<span class="muted">—</span>'}</td></tr>`; }).join('')}</tbody></table></div></div>
  <div class="card"><div class="cron-cfg"><label>Matéria<select id="fm"><option value="">Todas</option>${T.materias.map(m => `<option value="${m.key}" ${filtroFeitas.m === m.key ? 'selected' : ''}>${esc(NOME_CURTO[m.key])}</option>`).join('')}</select></label>
  <label>Resultado<select id="fr"><option value="">Todos</option><option value="ok" ${filtroFeitas.r === 'ok' ? 'selected' : ''}>Acertos</option><option value="erro" ${filtroFeitas.r === 'erro' ? 'selected' : ''}>Erros</option></select></label>
  <button class="btn ouro" id="refErr" ${errFiltro.length ? '' : 'disabled'}>Refazer as ${errFiltro.length} erradas</button><button class="btn sec" id="limpar" ${todas.length ? '' : 'disabled'}>Apagar histórico</button></div>
  ${lista.length ? `<div class="tab-wrap"><table class="tabela" style="margin-top:14px"><thead><tr><th>Quando</th><th>Questão</th><th>Matéria</th><th>Sua</th><th>Gab.</th><th></th></tr></thead><tbody>${lista.map(id => { const q = QID[id], f = S.feitas[id]; return `<tr class="click" data-q="${id}"><td>${fmtDataHora(f.t)}</td><td>${esc(q.p)} · Q${q.n}</td><td>${esc(NOME_CURTO[q.m])}</td><td>${f.a}</td><td>${q.g}</td><td>${f.ok ? '<span class="ok-t">✓</span>' : '<span class="erro-t">✗</span>'}</td></tr>`; }).join('')}</tbody></table></div><p class="muted" style="font-size:.85rem">Clique numa linha para rever a questão.</p>` : '<p class="muted" style="margin-top:14px">Nenhuma questão por aqui ainda. <a href="#/questoes">Começar a resolver</a>.</p>'}</div>`;
  $app.querySelector('#fm').onchange = e => { filtroFeitas.m = e.target.value; pgFeitas(); };
  $app.querySelector('#fr').onchange = e => { filtroFeitas.r = e.target.value; pgFeitas(); };
  $app.querySelector('#refErr').onclick = () => iniciaSessao(embaralha(errFiltro), 'Refazer erradas', 'imediata');
  $app.querySelector('#limpar').onclick = () => { if (confirm('Apagar o histórico de questões feitas? As aulas estudadas continuam marcadas.')) { S.feitas = {}; S.hist = []; salvar(); pgFeitas(); } };
  ligaRevisao($app);
}

// ---------- cronograma completo ----------
function pgCronograma() {
  const cron = gerarCronograma(), ws = semanas(cron), hoje = hojeISO();
  const tot = cron.reduce((n, x) => n + x.itens.length, 0), ok = cron.reduce((n, x) => n + x.itens.filter(itemFeito).length, 0);
  $app.innerHTML = `<h1>Cronograma de estudos</h1>
  <p class="muted">Feito a partir do edital (prova objetiva e discursiva em 14/03/2027): as ${totalAulas()} aulas das 11 matérias do Anexo VIII distribuídas até duas semanas antes da prova, intercalando as matérias e dando mais espaço a Português e ao Bloco II, que pesam mais. As duas últimas semanas são de simulados e revisão. Marque cada item ao concluir; marcar uma aula aqui também conta no progresso.</p>
  <div class="card"><div class="cron-cfg"><label>Início do cronograma<input type="date" id="ini" value="${esc(S.cfg.inicio)}" max="${PROVA_DATA}"></label>
  <label>Domingo<select id="dom"><option value="rev" ${S.cfg.domingo !== 'estudo' ? 'selected' : ''}>Revisão e questões</option><option value="estudo" ${S.cfg.domingo === 'estudo' ? 'selected' : ''}>Aulas novas também</option></select></label>
  <button class="btn sec" id="hoje">Recomeçar a partir de hoje</button></div>
  <div style="margin-top:14px"><div class="barra-rot"><span>Itens do cronograma concluídos</span><b>${pct(ok, tot)}%</b></div>${barra(pct(ok, tot))}</div></div>
  ${ws.map(w => { const atual = w.dias.some(x => iso(x.d) === hoje); const f = w.dias.reduce((n, x) => n + x.itens.filter(itemFeito).length, 0), t = w.dias.reduce((n, x) => n + x.itens.length, 0); return `<details class="semana${atual ? ' atual' : ''}" ${atual ? 'open' : ''}><summary><span>Semana de ${fmtData(w.seg)}${atual ? ' · esta semana' : ''}</span><span class="muted">${f}/${t}</span></summary>${w.dias.map(htmlDia).join('')}</details>`; }).join('')}`;
  $app.querySelector('#ini').onchange = e => { if (e.target.value) { S.cfg.inicio = e.target.value; salvar(); pgCronograma(); } };
  $app.querySelector('#dom').onchange = e => { S.cfg.domingo = e.target.value; salvar(); pgCronograma(); };
  $app.querySelector('#hoje').onclick = () => { S.cfg.inicio = hojeISO(); salvar(); pgCronograma(); };
  ligaChecks($app, () => { const abertas = [...$app.querySelectorAll('details.semana')].map(d => d.open); pgCronograma(); $app.querySelectorAll('details.semana').forEach((d, i) => d.open = abertas[i]); });
}

// ---------- progresso e backup ----------
function pgProgresso() {
  $app.innerHTML = `<h1>Meu progresso</h1>${blocoProgresso(true)}
  <div class="card"><h2 style="margin-top:0">Backup</h2><p>O progresso fica salvo só neste navegador (localStorage). Para levar para outro aparelho ou não perder ao limpar o navegador, baixe um backup e importe do outro lado.</p>
  <div class="linha-btns"><button class="btn" id="exp">⬇ Baixar backup</button><label class="btn sec" style="cursor:pointer">⬆ Importar backup<input type="file" id="imp" accept="application/json,.json" hidden></label><button class="btn sec" id="zerar">Zerar tudo</button></div><p id="msg" class="muted"></p></div>`;
  $app.querySelector('#exp').onclick = () => {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `progresso-tjsp-oj-${hojeISO()}.json`; document.body.appendChild(a); a.click(); a.remove();
  };
  $app.querySelector('#imp').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { try { const d = JSON.parse(r.result); if (typeof d !== 'object' || !d.aulas || !d.feitas) throw 0; S = Object.assign(novoEstado(), d); salvar(); pgProgresso(); document.getElementById('msg').textContent = 'Backup importado.'; } catch (x) { document.getElementById('msg').textContent = 'Arquivo inválido.'; } };
    r.readAsText(f);
  };
  $app.querySelector('#zerar').onclick = () => { if (confirm('Apagar todo o progresso (aulas, questões e cronograma)?')) { S = novoEstado(); S.cfg.inicio = hojeISO(); salvar(); pgProgresso(); } };
}
function pg404() { $app.innerHTML = '<h1>Página não encontrada</h1><p><a href="#/">Voltar ao início</a></p>'; }

// ---------- roteador ----------
function rota() {
  const h = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = h.split('?');
  const p = path.split('/').filter(Boolean);
  fechaModal();
  document.querySelectorAll('.menu>a').forEach(a => a.classList.toggle('ativo', a.getAttribute('href') === '#/' + (p[0] || '')));
  if (!p.length) pgInicio();
  else if (p[0] === 'teoria' && p[1]) pgMateria(p[1]);
  else if (p[0] === 'teoria') pgTeoria();
  else if (p[0] === 'aula') pgAula(p[1]);
  else if (p[0] === 'questoes') pgQuestoes(qs);
  else if (p[0] === 'sessao') pgSessao();
  else if (p[0] === 'feitas') pgFeitas();
  else if (p[0] === 'cronograma') pgCronograma();
  else if (p[0] === 'progresso') pgProgresso();
  else if (p[0] === 'apostilas') pgApostilas();
  else pg404();
  if (!(p[0] === 'questoes' && qs)) window.scrollTo(0, 0);
}
montaMenu(); salvar(); window.addEventListener('hashchange', rota); rota();
})();
