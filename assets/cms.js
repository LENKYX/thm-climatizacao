/* THM — conteúdo gerenciado pelo painel de gestão.
   Lê do Supabase e atualiza a página; se falhar ou não houver conteúdo, o HTML estático permanece. */
(function () {
  'use strict';
  var SB = 'https://uzififnhdzfobynsbcgk.supabase.co/rest/v1';
  var KEY = 'sb_publishable_jtehBcXBxRt74KU9zW44Pw_hUi_-H2i';

  /* ---------- abrir sempre no topo ---------- */
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) { /* ignora */ }
  var _hash = location.hash;
  if (_hash === '#avaliacoes') {
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignora */ }
    _hash = '';
    setTimeout(function () { popAval(); }, 700);
  }
  if (!_hash) { try { window.scrollTo(0, 0); } catch (e) { /* ignora */ } }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function q(path) {
    return fetch(SB + '/' + path, { headers: { apikey: KEY } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .catch(function () { return []; });
  }
  function ytId(u) {
    try {
      var x = new URL(u);
      if (x.hostname.indexOf('youtu.be') === 0) return x.pathname.slice(1).split('/')[0];
      var v = x.searchParams.get('v');
      if (v) return v;
      var m = x.pathname.match(/\/(shorts|embed)\/([\w-]+)/);
      if (m) return m[2];
    } catch (e) { /* link inválido */ }
    return null;
  }

  var PESSOA = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2"/></svg>';

  /* ---------- textos editáveis ---------- */
  q('site_textos?select=chave,valor').then(function (rows) {
    rows.forEach(function (r) {
      if (r.valor == null) return;
      document.querySelectorAll('[data-cms="' + r.chave + '"]').forEach(function (el) {
        el.innerHTML = r.valor;
      });
    });
  });

  /* ---------- equipe (home) ---------- */
  var eg = document.getElementById('eqGrid');
  if (eg) {
    q('site_equipe_publica?select=*&order=ordem.asc').then(function (rows) {
      if (!rows.length) return;
      eg.innerHTML = rows.map(function (m) {
        var av = m.foto
          ? '<div class="eq-avatar" style="padding:0;overflow:hidden"><img src="' + esc(m.foto) + '" alt="' + esc(m.nome || '') + '" style="width:100%;height:100%;object-fit:cover"></div>'
          : '<div class="eq-avatar" aria-hidden="true">' + PESSOA + '</div>';
        var tags = String(m.tags || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean);
        return '<article class="eq-card">' + av +
          '<div class="eq-body"><h3>' + esc(m.nome) + '</h3>' +
          (m.cargo ? '<span class="eq-role">' + esc(m.cargo) + '</span>' : '') +
          (m.bio ? '<p>' + esc(m.bio) + '</p>' : '') +
          (tags.length ? '<div class="eq-tags">' + tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
          '</div></article>';
      }).join('');
    });
  }

  /* ---------- galeria + vídeos (trabalhos) ---------- */
  var gal = document.querySelector('.galeria');
  if (gal) {
    q('site_trabalhos?select=*&ativo=eq.true&order=ordem.asc').then(function (rows) {
      if (!rows.length) return;
      gal.innerHTML = rows.map(function (f, i) {
        var alt = f.titulo || 'Trabalho de climatização da THM em Campo Grande';
        return '<a href="' + esc(f.arquivo) + '" target="_blank" rel="noopener" aria-label="Ver foto ' + (i + 1) + ' do trabalho da THM">' +
          '<img src="' + esc(f.arquivo) + '" alt="' + esc(alt) + '" loading="lazy"></a>';
      }).join('');
    });

    q('site_videos?select=*&ativo=eq.true&order=ordem.asc').then(function (rows) {
      var vids = rows.filter(function (v) { return ytId(v.url); });
      if (!vids.length) return;
      var sec = document.createElement('div');
      sec.style.marginTop = '30px';
      sec.innerHTML = '<div class="head"><span class="eyebrow">Vídeos</span><h2>Confira em vídeo</h2></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px">' +
        vids.map(function (v) {
          var id = ytId(v.url);
          return '<a href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener" style="position:relative;display:block;border-radius:14px;overflow:hidden;border:1px solid var(--line);background:#0b1f4b">' +
            '<img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="' + esc(v.titulo || 'Vídeo da THM') + '" loading="lazy" style="width:100%;display:block;opacity:.92">' +
            '<span style="position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-size:38px;text-shadow:0 2px 10px rgba(0,0,0,.5)">▶</span>' +
            (v.titulo ? '<span style="position:absolute;left:0;right:0;bottom:0;padding:22px 12px 10px;background:linear-gradient(transparent,rgba(11,31,75,.9));color:#fff;font-size:13.5px;font-weight:700">' + esc(v.titulo) + '</span>' : '') +
            '</a>';
        }).join('') + '</div>';
      gal.parentNode.insertBefore(sec, gal.nextSibling);
    });
  }

  /* ---------- vagas (trabalhe conosco) ---------- */
  var vg = document.getElementById('vagasGrid');
  if (vg) {
    q('site_vagas?select=*&ativo=eq.true&order=ordem.asc').then(function (rows) {
      if (!rows.length) return;
      vg.innerHTML = rows.map(function (v) {
        return '<div class="tr-vaga" data-vaga="' + esc(v.titulo) + '">' +
          (v.tag ? '<span class="tag">' + esc(v.tag) + '</span>' : '') +
          '<h3>' + esc(v.titulo) + '</h3>' +
          (v.descricao ? '<p>' + esc(v.descricao) + '</p>' : '') + '</div>';
      }).join('');
      var ftr = document.getElementById('formTrabalhe');
      var sel = ftr && ftr.querySelector('[name=vaga]');
      if (sel) {
        Array.prototype.slice.call(sel.options).forEach(function (o) { if (o.value !== '') o.remove(); });
        rows.forEach(function (v) {
          var o = document.createElement('option');
          o.textContent = v.titulo;
          sel.appendChild(o);
        });
        vg.querySelectorAll('.tr-vaga').forEach(function (v) {
          v.addEventListener('click', function () {
            sel.value = v.dataset.vaga;
            ftr.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        });
      }
    });
  }

  /* ================= POP-UPS: botões abrem em janelinha por cima ================= */
  var st = document.createElement('style');
  st.textContent = [
    '#pop{position:fixed;inset:0;z-index:99999;background:rgba(6,16,40,.62);display:flex;align-items:center;justify-content:center;padding:16px}',
    '#pop[hidden]{display:none}',
    '.pop-card{background:#fff;border-radius:20px;max-width:620px;width:100%;max-height:86vh;overflow:auto;padding:24px;position:relative;box-shadow:0 30px 80px rgba(0,0,0,.45)}',
    '.pop-x{position:absolute;top:12px;right:12px;border:0;background:#eef2fa;width:36px;height:36px;border-radius:50%;font-size:15px;cursor:pointer;color:#0b1f4b;font-weight:700}',
    '.pop-x:hover{background:#e2e9f7}',
    '.pop-tit{font-size:20px;font-weight:900;color:#0b1f4b;margin:0 44px 10px 0;line-height:1.3}',
    '.pop-txt{font-size:14.5px;color:#5b6478;line-height:1.6;margin:0}',
    '.pop-info{background:#f3f6fc;border:1px solid #e4eaf6;border-radius:12px;padding:12px 14px;margin:14px 0;font-size:15px;color:#101828;line-height:1.55}',
    '.pop-cta{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}',
    '.pop-card form.form{border:0;box-shadow:none;padding:0;background:transparent}',
    '.pop-card .orc{padding:0}'
  ].join('');
  document.head.appendChild(st);
  var pop = document.createElement('div');
  pop.id = 'pop';
  pop.hidden = true;
  pop.innerHTML = '<div class="pop-card"><button class="pop-x" type="button" data-popfecha aria-label="Fechar">✕</button><div id="popCorpo"></div></div>';
  document.body.appendChild(pop);
  var popCorpo = document.getElementById('popCorpo');
  var popAoFechar = null, popTrava = '', popEstado = false, popIgnora = 0;
  function escA(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }
  function abrePop(html, aoFechar) {
    fechaPop();
    popAoFechar = aoFechar || null;
    popCorpo.innerHTML = html;
    pop.hidden = false;
    popTrava = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    var c = pop.querySelector('.pop-card');
    if (c) c.scrollTop = 0;
    // o botão "voltar" do celular fecha o pop-up antes de sair da página
    try { if (!popEstado) { history.pushState({ thmPop: 1 }, ''); popEstado = true; } } catch (e) { /* ignora */ }
  }
  function fechaPop(semHist) {
    if (pop.hidden) return;
    pop.hidden = true;
    document.body.style.overflow = popTrava;
    if (popAoFechar) { try { popAoFechar(); } catch (e) { /* ignora */ } popAoFechar = null; }
    popCorpo.innerHTML = '';
    if (!semHist && popEstado) {
      popEstado = false;
      popIgnora++;
      try { history.back(); } catch (e) { popIgnora = Math.max(0, popIgnora - 1); }
    }
  }
  window.addEventListener('popstate', function () {
    if (popIgnora > 0) { popIgnora--; return; }
    if (pop.hidden) { popEstado = false; return; }
    popEstado = false;
    fechaPop(true);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !pop.hidden) fechaPop();
  });
  function popWhats(a) {
    var href = a.getAttribute('href') || '#';
    abrePop(
      '<div class="pop-tit">💬 WhatsApp — Central de vendas</div>' +
      '<p class="pop-txt">Fale direto com a equipe THM pelo WhatsApp. Respondemos rápido, de segunda a sexta, das 8h às 18h. Orçamento sem custo.</p>' +
      '<div class="pop-info">📞 <b>(67) 9819-7380</b><br><span style="font-size:13px;color:#5b6478">Campo Grande - MS e região</span></div>' +
      '<div class="pop-cta">' +
      '<a class="btn btn-wpp" href="' + escA(href) + '" target="_blank" rel="noopener">Continuar no WhatsApp →</a>' +
      '<button class="btn btn-ghost" type="button" data-popfecha>Agora não</button></div>'
    );
  }
  function popGoogle(a) {
    var href = a.getAttribute('href') || '#';
    var txt = (a.textContent || '').trim();
    var ehAval = /avalia/i.test(txt);
    var ehFoto = /foto/i.test(txt);
    var tit = ehFoto ? '📸 Fotos da THM' : ehAval ? '⭐ Avaliações da THM' : '📍 Como chegar até a THM';
    var corpo;
    if (ehAval || ehFoto) {
      corpo = '<div class="pop-info">⭐ <b>4,9 de 5,0</b> · <b>56 avaliações</b> no Google<br>' +
        '<span style="font-size:13.5px;color:#5b6478">Clientes reais de Campo Grande. As fotos e avaliações completas ficam no perfil oficial da empresa.</span></div>' +
        '<div class="pop-cta">' +
        '<a class="btn btn-red" href="' + escA(href) + '" target="_blank" rel="noopener">' + (ehFoto ? 'Ver fotos no Google' : 'Ver avaliações no Google') + ' →</a>' +
        '<a class="btn btn-ghost" href="trabalhos.html">Ver nossos trabalhos aqui</a></div>';
    } else {
      corpo = '<div class="pop-info">🏠 <b>Av. Duque de Caxias, 154</b> · Vila Planalto<br>Campo Grande - MS, 79100-400</div>' +
        '<div class="pop-cta"><a class="btn btn-red" href="' + escA(href) + '" target="_blank" rel="noopener">Abrir no Google Maps →</a></div>';
    }
    abrePop('<div class="pop-tit">' + tit + '</div>' + corpo);
  }
  function popAval() {
    abrePop(
      '<div class="pop-tit">⭐ Avaliações e fotos da THM</div>' +
      '<div class="pop-info">⭐ <b>4,9 de 5,0</b> · <b>56 avaliações</b> no Google<br>' +
      '<span style="font-size:13.5px;color:#5b6478">As avaliações e as fotos completas ficam no perfil oficial da empresa.</span></div>' +
      '<div class="pop-cta">' +
      '<a class="btn btn-red" href="https://maps.app.goo.gl/ZrUPCqcPPdvrSKs46" target="_blank" rel="noopener">Ver avaliações no Google →</a>' +
      '<a class="btn btn-ghost" href="trabalhos.html">Ver nossos trabalhos aqui</a></div>'
    );
  }
  function popOrcamento() {
    var form = document.getElementById('formOrcamento');
    if (!form) return false;
    var ref = document.createComment('orcamento');
    form.parentNode.insertBefore(ref, form);
    abrePop('<div id="popOrc"></div>', function () {
      if (ref.parentNode) { ref.parentNode.insertBefore(form, ref); ref.parentNode.removeChild(ref); }
    });
    document.getElementById('popOrc').appendChild(form);
    return true;
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-popfecha]')) { e.preventDefault(); fechaPop(); return; }
    if (t === pop) { fechaPop(); return; }
    var a = t.closest('a');
    if (!a || a.closest('#pop')) return;
    if (a.hasAttribute('data-direto')) return;
    var href = a.getAttribute('href') || '';
    if (/wa\.me\/\d/.test(href)) { e.preventDefault(); popWhats(a); return; }
    if (href.indexOf('google.com/maps') !== -1 || href.indexOf('maps.app.goo.gl') !== -1 || href.indexOf('goo.gl/maps') !== -1) { e.preventDefault(); popGoogle(a); return; }
    if (href === '#orcamento' || href === 'index.html#orcamento') {
      if (document.getElementById('formOrcamento')) { e.preventDefault(); popOrcamento(); }
      return;
    }
    if (href === '#avaliacoes' || /index\.html#avaliacoes$/.test(href)) { e.preventDefault(); popAval(); return; }
  }, false);
})();
