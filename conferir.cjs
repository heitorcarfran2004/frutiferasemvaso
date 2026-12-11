// Conferência da LP do Pomar no Vaso (adaptada do conferir da pergolados).
//   node conferir.cjs     -> index.html, promo.html e privacidade.html
// Confere: arquivos referenciados (inclusive os montados por script), ids, ícones, âncoras, marcações TROCAR,
// checkouts (placeholder ou pay.wiapy.com), pixel fora da página, UTMify, Cashflow, back redirect, preços,
// restos da pergolados, peso das imagens e o index montado a partir de _geracao (não editado à mão).
const fs = require('fs'), path = require('path'); process.chdir(__dirname);
let erros = 0, avisos = 0; const erro = m => { erros++; console.log('  ERRO: ' + m); }, aviso = m => { avisos++; console.log('  PENDENTE: ' + m); };
for (const ARQ of ['index.html', 'promo.html', 'privacidade.html']) {
  const h = fs.readFileSync(ARQ, 'utf8'), sc = h.replace(/<!--[\s\S]*?-->/g, '');
  console.log('\n== ' + ARQ);
  const refs = new Set();
  for (const m of sc.matchAll(/(?:src|href|poster)="((?:img|fonts)\/[^"']+)"/g)) refs.add(m[1]);
  for (const m of sc.matchAll(/url\((fonts\/[^)]+)\)/g)) refs.add(m[1]);
  // páginas montadas pelo script dos carrosséis
  const f1 = /var FILA1 = (\[[^;]+\]);/.exec(sc), f2 = /var FILA2 = (\[[^;]+\]);/.exec(sc);
  if (f1) JSON.parse(f1[1].replace(/'/g, '"')).forEach(f => refs.add('img/carrossel/' + f[0] + '-p1.webp'));
  if (f2) JSON.parse(f2[1].replace(/'/g, '"')).forEach(f => ['2', '3'].forEach(p => refs.add('img/carrossel/' + f[0] + '-p' + p + '.webp')));
  const falta = [...refs].filter(r => !fs.existsSync(r));
  console.log('arquivos referenciados:', refs.size, '| faltando:', falta.length ? falta : 'nenhum'); if (falta.length) erro('arquivo faltando');
  const ids = {}; for (const m of sc.matchAll(/ id="([^"]+)"/g)) ids[m[1]] = (ids[m[1]] || 0) + 1;
  const dup = Object.entries(ids).filter(([, v]) => v > 1); console.log('ids duplicados:', dup.length ? dup : 'nenhum'); if (dup.length) erro('id duplicado');
  const usos = [...new Set([...sc.matchAll(/href="#(i-[a-z]+)"/g)].map(m => m[1]))], sym = [...sc.matchAll(/symbol id="(i-[a-z]+)"/g)].map(m => m[1]);
  const semIco = usos.filter(u => !sym.includes(u)); console.log('ícones sem symbol:', semIco.length ? semIco : 'nenhum'); if (semIco.length) erro('ícone sem symbol');
  const ancoras = [...new Set([...sc.matchAll(/href="#([a-z][\w-]*)"/g)].map(m => m[1]))].filter(a => !a.startsWith('i-') && !ids[a]);
  console.log('âncoras sem destino:', ancoras.length ? ancoras : 'nenhuma'); if (ancoras.length) erro('âncora sem destino');
  const resto = (sc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1').match(/pergolad|ArqViva|carpinteiro|madeireiro|oCea8iL65Pu|sGVFCSLj5rB|IvqYGEHGYG/gi) || []);
  console.log('restos da pergolados:', resto.length ? [...new Set(resto)] : 'nenhum'); if (resto.length) erro('texto ou link da pergolados');
  const tr = h.split(/\r?\n/).map((l, i) => [i + 1, l]).filter(([, l]) => /TROCAR|'CHECKOUT_[A-Z]+'/.test(l));
  console.log('marcações TROCAR / placeholders de checkout:', tr.length ? '' : 'nenhuma'); tr.forEach(([n, l]) => { console.log('  linha ' + n + ': ' + l.trim().slice(0, 120)); });
  if (ARQ === 'privacidade.html') continue;
  const links = [...new Set(sc.replace(/(^|[^:])\/\/[^\n]*/g, '$1').match(/https:\/\/pay\.wiapy\.com\/[A-Za-z0-9_-]+/g) || [])];
  console.log('links de checkout reais (fora de comentário):', links.length ? links.join(' ') : 'nenhum');
  console.log('pixel da Meta ligado na página:', /fbq\('init', ?'\d+'\)|facebook\.com\/tr\?id=\d/.test(sc) ? 'SIM (não pode)' : 'não (ok, vai pela Cashflow)');
  if (/fbq\('init', ?'\d+'\)|facebook\.com\/tr\?id=\d/.test(sc)) erro('pixel da Meta na página');
  console.log('repasse de UTMs (UTMify):', /cdn\.utmify\.com\.br\/scripts\/utms\/latest\.js/.test(sc) ? 'ok' : 'FALTA'); if (!/utms\/latest\.js/.test(sc)) erro('sem UTMify');
  if (ARQ === 'index.html') {
    for (const k of ['CHECKOUT_BASICO', 'CHECKOUT_COMPLETO']) {
      const v = (new RegExp("window\\." + k + " = '([^']*)'").exec(h) || [])[1];
      if (v === undefined) erro('falta window.' + k);
      else if (/^https:\/\/pay\.wiapy\.com\//.test(v)) console.log(k + ':', v);
      else aviso(k + ' ainda é placeholder ("' + v + '"): o cadastrador cria o checkout na Wiapy');
    }
    const cf = /<script src="https:\/\/cashflow\.mentoriaprocesso\.com\/t\/p\.js\?w=[0-9a-f-]{36}&o=[0-9a-f-]{36}"/.test(sc);
    if (cf) console.log('cashflow: ok'); else aviso('script da Cashflow ainda não está no <head> (TROCAR-CASHFLOW): sem ele não há pixel');
    const sel = /a\[href\*="pay\.wiapy\.com"\]/.test(h); console.log('seletor do back redirect (pay.wiapy.com):', sel ? 'ok' : 'FALTA'); if (!sel) erro('sem seletor');
    const saida = /window\.LINK_SAIDA = '\/promo'/.test(h); console.log('back redirect para /promo:', saida ? 'ok' : 'FALTA'); if (!saida) erro('back redirect');
    const pr = /window\.PRECO = '17,90'/.test(h) && /window\.PRECO_COMPLETO = '27,90'/.test(h); console.log('preços 17,90 / 27,90:', pr ? 'ok' : 'CONFERIR'); if (!pr) erro('preço');
    // o index tem de ser o montado a partir de _geracao
    const A = p => fs.readFileSync(path.join('_geracao', p), 'utf8');
    const ok = h.includes(A('corpo.html').trim().slice(0, 4000)) && h.includes(A('extra.css').trim().slice(0, 400));
    console.log('index.html = montagem de _geracao:', ok ? 'ok' : 'NÃO (rode node _geracao/montar.cjs)'); if (!ok) erro('index desatualizado');
  } else {
    console.log('promo sem back redirect (evita loop):', /LINK_SAIDA|popstate/.test(sc) ? 'TEM (erro)' : 'ok'); if (/popstate/.test(sc)) erro('loop na promo');
    if (!/window\.CHECKOUT_PROMO = 'https:\/\/pay\.wiapy\.com\//.test(h)) aviso('CHECKOUT_PROMO ainda é placeholder (oferta de saída R$ 9,90 a criar na Wiapy)');
  }
}
// peso das imagens
console.log('\n== peso');
const tudo = []; (function anda(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? anda(p) : tudo.push([p.replace(/\\/g, '/'), fs.statSync(p).size]); } })('img');
const kb = n => Math.round(n / 1024) + ' KB';
console.log('img/ total:', kb(tudo.reduce((a, [, s]) => a + s, 0)), '| arquivos:', tudo.length);
const pesadas = tudo.filter(([p, s]) => s > 260 * 1024 && !p.endsWith('.mp4')); console.log('imagens acima de 260 KB:', pesadas.length ? pesadas.map(([p, s]) => p + ' ' + kb(s)) : 'nenhuma'); if (pesadas.length) erro('imagem pesada');
const v = tudo.filter(([p]) => p.endsWith('.mp4')); v.forEach(([p, s]) => { console.log('vídeo:', p, kb(s)); if (s > 900 * 1024) erro('vídeo pesado'); });
const idx = fs.readFileSync('index.html', 'utf8');
const acima = ['img/carrossel/01-p1.webp', 'img/carrossel/01-p2.webp', 'img/carrossel/01-p3.webp'].reduce((a, f) => a + fs.statSync(f).size, 0);
console.log('hero (3 páginas, carregam primeiro):', kb(acima), '| index.html:', kb(Buffer.byteLength(idx)));
console.log('\n' + (erros ? erros + ' ERRO(S)' : 'SEM ERROS') + (avisos ? ' · ' + avisos + ' PENDÊNCIA(S) (placeholders esperados)' : ''));
process.exit(erros ? 1 : 0);
