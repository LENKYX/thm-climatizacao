/* THM — conteúdo gerenciado pelo painel de gestão.
   Lê do Supabase e atualiza a página; se falhar ou não houver conteúdo, o HTML estático permanece. */
(function () {
  'use strict';
  var SB = 'https://uzififnhdzfobynsbcgk.supabase.co/rest/v1';
  var KEY = 'sb_publishable_jtehBcXBxRt74KU9zW44Pw_hUi_-H2i';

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
})();
