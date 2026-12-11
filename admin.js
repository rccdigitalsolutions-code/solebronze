/* =====================================================================
   SOL BRONZE & BELEZA — admin.js
   Painel administrativo completo (localStorage + backup JSON).
   ===================================================================== */
(function () {
  'use strict';

  var data = SB.load();
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ------------------------------------------------------------------
     Utilitários
   ------------------------------------------------------------------ */
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, 3200);
  }

  function persist() { SB.save(data); }

  function esc(v) { return SB.esc(v); }

  function categoryName(id) {
    var c = data.categories.filter(function (x) { return x.id === id; })[0];
    return c ? c.name : '—';
  }

  function statusClass(st) {
    if (['Confirmado', 'Concluído'].indexOf(st) >= 0) return 'badge--ok';
    if (st === 'Pendente' || st === 'Aguardando confirmação') return 'badge--warn';
    if (st === 'Cancelado') return 'badge--off';
    return 'badge--mute';
  }

  function mergeDefaults(base, extra) {
    Object.keys(extra || {}).forEach(function (k) {
      var v = extra[k];
      if (v && typeof v === 'object' && !Array.isArray(v) &&
          base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
        mergeDefaults(base[k], v);
      } else if (v !== undefined) {
        base[k] = v;
      }
    });
    return base;
  }

  /* ==================================================================
     LOGIN
     ================================================================== */
  function initLogin() {
    if (SB.getSession()) { showApp(); return; }
    $('#loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var u = $('#loginUser').value.trim();
      var p = $('#loginPass').value;
      if (u === SB.CREDENTIALS.user && p === SB.CREDENTIALS.pass) {
        SB.setSession(true);
        $('#loginError').hidden = true;
        showApp();
      } else {
        $('#loginError').hidden = false;
      }
    });
    $('#btnLogout').addEventListener('click', function () {
      SB.setSession(false);
      location.reload();
    });
  }

  function showApp() {
    $('#loginScreen').hidden = true;
    $('#adminApp').hidden = false;
    initApp();
  }

  /* ==================================================================
     MODAL GENÉRICO
     ================================================================== */
  var modalSubmit = null;

  function openModal(title, html, onSubmit, onOpen) {
    $('#modalTitle').textContent = title;
    $('#modalForm').innerHTML = html;
    modalSubmit = onSubmit;
    $('#modal').hidden = false;
    document.body.style.overflow = 'hidden';
    bindImageFields($('#modalForm'));
    bindChips($('#modalForm'));
    if (typeof onOpen === 'function') onOpen($('#modalForm'));
  }

  function closeModal() {
    $('#modal').hidden = true;
    document.body.style.overflow = '';
    modalSubmit = null;
    $('#modalForm').innerHTML = '';
  }

  function initModal() {
    $$('[data-modal-close]').forEach(function (b) { b.addEventListener('click', closeModal); });
    $('#modal').addEventListener('click', function (e) { if (e.target === $('#modal')) closeModal(); });
    $('#modalForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!modalSubmit) return;
      var ok = modalSubmit(new FormData(e.target), e.target);
      if (ok !== false) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('#modal').hidden) closeModal();
    });
  }

  /* ------------------------------------------------------------------
     Campo de imagem (upload + URL + pré-visualização)
   ------------------------------------------------------------------ */
  function singleImageField(name, label, value, fallback, emptyText) {
    var src = value || '';
    var fb = fallback === undefined ? 'assets/hero.svg' : fallback;
    var previewSrc = src || fb;
    return '<div class="imgfield" data-imgfield="' + name + '" data-mode="single" data-value="' + esc(src) + '">' +
      '<span>' + esc(label || 'Imagem') + '</span>' +
      '<img class="imgfield__preview"' + (previewSrc ? ' src="' + esc(previewSrc) + '"' : ' hidden') +
      ' alt="Pré-visualização">' +
      (emptyText ? '<p class="imgfield__hint" data-empty-hint' + (src ? ' hidden' : '') + '>' + esc(emptyText) + '</p>' : '') +
      '<div class="imgfield__row">' +
      '<input type="file" accept="image/*" data-imgfile title="Enviar do computador/celular">' +
      '<input type="url" data-imgurl placeholder="https://exemplo.com/imagem.jpg" value="' + esc(src) + '">' +
      '</div>' +
      '<p class="imgfield__hint">Opção 1: enviar arquivo. Opção 2: colar o endereço (URL) da imagem na web.</p>' +
      '</div>';
  }

  function multiImageField(name, label, values) {
    var list = (values || []).slice();
    return '<div class="imgfield" data-imgfield="' + name + '" data-mode="multi" data-value=\'' + esc(JSON.stringify(list)) + '\'>' +
      '<span>' + esc(label || 'Imagens') + '</span>' +
      '<div class="imgfield__gallery" data-gallery style="display:flex;gap:8px;flex-wrap:wrap"></div>' +
      '<div class="imgfield__row imgfield__row--3">' +
      '<input type="file" accept="image/*" data-imgfile multiple title="Enviar do computador/celular">' +
      '<input type="url" data-imgurl placeholder="https://exemplo.com/imagem.jpg">' +
      '<button type="button" class="btn btn--ghost btn--sm" data-addurl>ADICIONAR URL</button>' +
      '</div>' +
      '<p class="imgfield__hint">Opção 1: enviar arquivo. Opção 2: cole o endereço (URL) da imagem e clique em ADICIONAR URL (ou pressione Enter). A primeira imagem é a principal.</p>' +
      '</div>';
  }

  function bindImageFields(root) {
    $$('.imgfield', root).forEach(function (field) {
      var mode = field.dataset.mode;
      var gallery = $('[data-gallery]', field);
      var preview = $('.imgfield__preview', field);

      function refresh() {
        if (mode === 'multi' && gallery) {
          var arr = JSON.parse(field.dataset.value || '[]');
          gallery.innerHTML = arr.length ? arr.map(function (src, i) {
            return '<div style="position:relative;width:86px">' +
              '<img src="' + esc(src) + '" style="width:86px;height:66px;object-fit:cover;border:1px solid rgba(214,166,75,.4)">' +
              '<button type="button" data-delimg="' + i + '" style="position:absolute;top:2px;right:2px;background:#000a;color:#ef9d90;border:0;cursor:pointer;font-size:12px">✕</button></div>';
          }).join('') : '<p class="imgfield__hint">Nenhuma imagem adicionada.</p>';
        }
      }

      refresh();

      function applySingle(value) {
        field.dataset.value = value || '';
        var hint = $('[data-empty-hint]', field);
        if (preview) {
          if (value) {
            preview.src = value;
            preview.hidden = false;
          } else {
            preview.hidden = true;
            preview.removeAttribute('src');
          }
        }
        if (hint) hint.hidden = !!value;
      }

      var fileInput = $('[data-imgfile]', field);
      if (fileInput) {
        fileInput.addEventListener('change', function () {
          var files = Array.prototype.slice.call(fileInput.files || []);
          if (!files.length) return;
          files.forEach(function (f) {
            SB.fileToDataURL(f, function (err, url) {
              if (err) { toast('Falha ao ler a imagem.'); return; }
              if (mode === 'single') {
                applySingle(url);
                var urlInput = $('[data-imgurl]', field);
                if (urlInput) urlInput.value = '';
              } else {
                var arr = JSON.parse(field.dataset.value || '[]');
                arr.push(url);
                field.dataset.value = JSON.stringify(arr);
                refresh();
              }
              toast('Imagem carregada com sucesso.');
            });
          });
          fileInput.value = '';
        });
      }

      var urlInput = $('[data-imgurl]', field);
      if (urlInput && mode === 'single') {
        urlInput.addEventListener('input', function () {
          applySingle(urlInput.value.trim());
        });
        urlInput.addEventListener('change', function () {
          var v = urlInput.value.trim();
          if (!v) return;
          var probe = new Image();
          probe.onerror = function () {
            toast('Não foi possível carregar a imagem desta URL. Verifique o endereço.');
          };
          probe.src = v;
        });
      } else if (urlInput && mode === 'multi') {
        var addBtn = $('[data-addurl]', field);

        function addFromUrl() {
          var v = urlInput.value.trim();
          if (!v) return;
          urlInput.value = '';
          var probe = new Image();
          probe.onload = function () {
            var arr = JSON.parse(field.dataset.value || '[]');
            arr.push(v);
            field.dataset.value = JSON.stringify(arr);
            refresh();
            toast('Imagem adicionada por URL.');
          };
          probe.onerror = function () {
            urlInput.value = v;
            toast('Não foi possível carregar a imagem desta URL. Verifique o endereço.');
          };
          probe.src = v;
        }

        if (addBtn) {
          addBtn.addEventListener('click', function (e) { e.preventDefault(); addFromUrl(); });
        }
        urlInput.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') { e.preventDefault(); addFromUrl(); }
        });
        urlInput.addEventListener('blur', function () {
          if (urlInput.value.trim()) addFromUrl();
        });
      }

      if (gallery) {
        gallery.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-delimg]');
          if (!btn) return;
          var arr = JSON.parse(field.dataset.value || '[]');
          arr.splice(Number(btn.dataset.delimg), 1);
          field.dataset.value = JSON.stringify(arr);
          refresh();
        });
      }
    });
  }

  function readImages(form) {
    var out = {};
    $$('.imgfield', form).forEach(function (f) {
      out[f.dataset.imgfield] = f.dataset.mode === 'multi'
        ? JSON.parse(f.dataset.value || '[]')
        : (f.dataset.value || '');
    });
    return out;
  }

  /* ------------------------------------------------------------------
     Editor de chips (tamanhos, cores)
   ------------------------------------------------------------------ */
  function chipsField(name, label, values) {
    return '<div class="field" data-chips="' + name + '" data-value=\'' + esc(JSON.stringify(values || [])) + '\'>' +
      '<span>' + esc(label) + '</span>' +
      '<div class="chips-editor" data-chips-list></div>' +
      '<input type="text" data-chips-input placeholder="Digite e pressione Enter para adicionar">' +
      '</div>';
  }

  function bindChips(root) {
    $$('[data-chips]', root).forEach(function (field) {
      function refresh() {
        var arr = JSON.parse(field.dataset.value || '[]');
        $('[data-chips-list]', field).innerHTML = arr.map(function (v, i) {
          return '<span class="chip">' + esc(v) + ' <button type="button" data-chip-del="' + i + '">✕</button></span>';
        }).join('') || '<span class="imgfield__hint">Nenhum item adicionado.</span>';
      }
      refresh();
      $('[data-chips-input]', field).addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        var v = e.target.value.trim();
        if (!v) return;
        var arr = JSON.parse(field.dataset.value || '[]');
        if (arr.indexOf(v) < 0) arr.push(v);
        field.dataset.value = JSON.stringify(arr);
        e.target.value = '';
        refresh();
      });
      $('[data-chips-list]', field).addEventListener('click', function (e) {
        var btn = e.target.closest('[data-chip-del]');
        if (!btn) return;
        var arr = JSON.parse(field.dataset.value || '[]');
        arr.splice(Number(btn.dataset.chipDel), 1);
        field.dataset.value = JSON.stringify(arr);
        refresh();
      });
    });
  }

  function readChips(form) {
    var out = {};
    $$('[data-chips]', form).forEach(function (f) {
      out[f.dataset.chips] = JSON.parse(f.dataset.value || '[]');
    });
    return out;
  }

  /* ==================================================================
     NAVEGAÇÃO ENTRE VIEWS
     ================================================================== */
  var viewTitles = {
    dashboard: 'Dashboard',
    banners: 'Banners',
    images: 'Imagens',
    products: 'Produtos e categorias',
    services: 'Serviços',
    apptBronze: 'Agenda de bronzeamento',
    apptNails: 'Agenda de manicure/pedicure',
    orders: 'Pedidos',
    testimonials: 'Avaliações',
    settings: 'Configurações',
    backup: 'Backup e restauração'
  };

  function goView(view) {
    data = SB.reload();
    $$('.nav-item').forEach(function (b) { b.classList.toggle('is-active', b.dataset.view === view); });
    $$('.view').forEach(function (v) { v.hidden = v.dataset.view !== view; });
    $('#viewTitle').textContent = viewTitles[view] || view;
    $('#sidebar').classList.remove('is-open');
    renderView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderView(view) {
    ({
      dashboard: renderDashboard,
      banners: renderBanners,
      images: renderImages,
      products: renderProductsView,
      services: renderServicesView,
      apptBronze: function () { renderAppointments('bronze'); },
      apptNails: function () { renderAppointments('nails'); },
      orders: renderOrders,
      testimonials: renderTestimonials,
      settings: renderSettings,
      backup: renderBackupInfo
    }[view] || function () {})();
  }

  /* ==================================================================
     DASHBOARD
     ================================================================== */
  function renderDashboard() {
    var pendingBronze = data.appointmentsBronze.filter(function (a) { return a.status === 'Pendente'; }).length;
    var pendingNails = data.appointmentsNails.filter(function (a) { return a.status === 'Pendente'; }).length;
    var pendingOrders = data.orders.filter(function (o) { return o.status === 'Aguardando confirmação'; }).length;

    var stats = [
      [data.products.length, 'Produtos'],
      [data.categories.length, 'Categorias'],
      [data.orders.length, 'Pedidos registrados'],
      [data.appointmentsBronze.length, 'Agendamentos de bronzeamento'],
      [data.appointmentsNails.filter(function (a) { return /manicure/i.test(a.service); }).length, 'Agendamentos de manicure'],
      [data.appointmentsNails.filter(function (a) { return /pedicure/i.test(a.service) && !/manicure/i.test(a.service); }).length, 'Agendamentos de pedicure'],
      [data.banners.length, 'Banners'],
      [data.gallery.length, 'Fotografias'],
      [data.services.length, 'Serviços'],
      [data.testimonials.length, 'Depoimentos'],
      [pendingBronze + pendingNails, 'Solicitações pendentes'],
      [pendingOrders, 'Pedidos aguardando']
    ];

    $('#statsGrid').innerHTML = stats.map(function (s) {
      return '<div class="stat"><b>' + s[0] + '</b><span>' + esc(s[1]) + '</span></div>';
    }).join('');
  }

  /* ==================================================================
     BANNERS
     ================================================================== */
  function renderBanners() {
    var list = SB.sortByOrder(data.banners);
    $('#bannersList').innerHTML = list.length ? list.map(function (b) {
      return '<div class="row" data-id="' + b.id + '">' +
        '<img class="row__thumb" src="' + esc(b.image || 'assets/hero.svg') + '" alt="">' +
        '<div><p class="row__title">' + esc(b.title) + '</p>' +
        '<p class="row__meta"><span>' + esc(b.subtitle) + '</span>' +
        '<span>Botão 1: ' + esc(b.btn1Text) + '</span>' +
        '<span class="badge ' + (b.active ? 'badge--ok' : 'badge--off') + '">' + (b.active ? 'Ativo' : 'Inativo') + '</span>' +
        '<span>Ordem: ' + (b.order || 0) + '</span></p></div>' +
        '<div class="row__actions">' +
        '<button class="btn btn--ghost btn--sm" data-edit>' + (b.active ? 'Desativar' : 'Ativar') + '</button>' +
        '<button class="btn btn--gold btn--sm" data-edit-banner>Editar</button>' +
        '<button class="btn btn--danger btn--sm" data-del>Excluir</button>' +
        '</div></div>';
    }).join('') : '<p class="empty">Nenhum banner cadastrado.</p>';

    $('#bannersList').onclick = function (e) {
      var row = e.target.closest('[data-id]');
      if (!row) return;
      var b = data.banners.filter(function (x) { return x.id === row.dataset.id; })[0];
      if (!b) return;

      if (e.target.closest('[data-del]')) {
        if (confirm('Excluir este banner?')) {
          data.banners = data.banners.filter(function (x) { return x.id !== b.id; });
          persist(); renderBanners(); toast('Banner excluído.');
        }
        return;
      }
      if (e.target.matches('[data-edit]') && !e.target.hasAttribute('data-edit-banner')) {
        b.active = !b.active; persist(); renderBanners();
        toast(b.active ? 'Banner ativado.' : 'Banner desativado.');
        return;
      }
      if (e.target.closest('[data-edit-banner]')) editBanner(b);
    };
  }

  function bannerForm(b) {
    b = b || { title: '', subtitle: '', btn1Text: 'CONHEÇA NOSSOS SERVIÇOS', btn1Link: '#servicos',
      btn2Text: 'AGENDE SEU HORÁRIO', btn2Link: '#agendamentos', image: '', active: true, order: data.banners.length };
    return '<label class="field"><span>Título</span><input name="title" required value="' + esc(b.title) + '"></label>' +
      '<label class="field"><span>Subtítulo</span><textarea name="subtitle" rows="2">' + esc(b.subtitle) + '</textarea></label>' +
      '<div class="grid2">' +
      '<label class="field"><span>Texto do botão 1</span><input name="btn1Text" value="' + esc(b.btn1Text) + '"></label>' +
      '<label class="field"><span>Destino do botão 1</span><input name="btn1Link" placeholder="#servicos ou https://..." value="' + esc(b.btn1Link) + '"></label>' +
      '<label class="field"><span>Texto do botão 2</span><input name="btn2Text" value="' + esc(b.btn2Text) + '"></label>' +
      '<label class="field"><span>Destino do botão 2</span><input name="btn2Link" placeholder="#agendamentos" value="' + esc(b.btn2Link) + '"></label>' +
      '<label class="field"><span>Ordem de exibição</span><input type="number" name="order" value="' + (b.order || 0) + '"></label>' +
      '<label class="field field--check"><input type="checkbox" name="active"' + (b.active ? ' checked' : '') + '><span>Banner ativo</span></label>' +
      '</div>' +
      singleImageField('image', 'Fotografia do banner', b.image);
  }

  function editBanner(existing) {
    openModal(existing ? 'Editar banner' : 'Novo banner', bannerForm(existing), function (fd, form) {
      var img = readImages(form).image;
      var target = existing || { id: SB.uid('bn') };
      target.title = fd.get('title');
      target.subtitle = fd.get('subtitle');
      target.btn1Text = fd.get('btn1Text');
      target.btn1Link = fd.get('btn1Link');
      target.btn2Text = fd.get('btn2Text');
      target.btn2Link = fd.get('btn2Link');
      target.order = Number(fd.get('order')) || 0;
      target.active = !!fd.get('active');
      target.image = img || target.image || 'assets/hero.svg';
      if (!existing) data.banners.push(target);
      persist(); renderBanners(); toast('Banner salvo.');
    });
  }

  /* ==================================================================
     IMAGENS (GALERIA)
   ================================================================== */
  function renderImages() {
    var list = SB.sortByOrder(data.gallery);
    $('#imagesList').innerHTML = list.length ? list.map(function (g) {
      return '<div class="card-tile" data-id="' + g.id + '">' +
        '<img src="' + esc(g.image) + '" alt="' + esc(g.caption) + '" loading="lazy">' +
        '<div class="card-tile__body"><h4>' + esc(g.caption || 'Sem título') + '</h4>' +
        '<p>Categoria: ' + esc(g.category || '—') + '</p>' +
        '<div class="card-tile__actions">' +
        '<button class="btn btn--gold btn--sm" data-edit>Editar</button>' +
        '<button class="btn btn--danger btn--sm" data-del>Excluir</button></div></div></div>';
    }).join('') : '<p class="empty">Nenhuma imagem cadastrada.</p>';

    $('#imagesList').onclick = function (e) {
      var tile = e.target.closest('[data-id]');
      if (!tile) return;
      var g = data.gallery.filter(function (x) { return x.id === tile.dataset.id; })[0];
      if (!g) return;
      if (e.target.closest('[data-del]')) {
        if (confirm('Excluir esta imagem da galeria?')) {
          data.gallery = data.gallery.filter(function (x) { return x.id !== g.id; });
          persist(); renderImages(); toast('Imagem excluída.');
        }
      } else if (e.target.closest('[data-edit]')) {
        editImage(g);
      }
    };
  }

  function editImage(existing) {
    var g = existing || { caption: '', category: 'Bronzeamento', image: '', order: data.gallery.length };
    openModal(existing ? 'Editar imagem' : 'Nova imagem',
      '<label class="field"><span>Legenda</span><input name="caption" value="' + esc(g.caption) + '" placeholder="Ex.: Bronzeamento"></label>' +
      '<div class="grid2">' +
      '<label class="field"><span>Categoria</span><input name="category" value="' + esc(g.category) + '" placeholder="Bronzeamento, Unhas, Moda praia..."></label>' +
      '<label class="field"><span>Ordem</span><input type="number" name="order" value="' + (g.order || 0) + '"></label>' +
      '</div>' +
      singleImageField('image', 'Fotografia', g.image),
      function (fd, form) {
        var img = readImages(form).image;
        var t = existing || { id: SB.uid('gl') };
        t.caption = fd.get('caption');
        t.category = fd.get('category');
        t.order = Number(fd.get('order')) || 0;
        t.image = img || t.image || 'assets/gallery-1.svg';
        if (!existing) data.gallery.push(t);
        persist(); renderImages(); toast('Imagem salva.');
      });
  }

  /* ==================================================================
     CATEGORIAS E PRODUTOS
   ================================================================== */
  function renderProductsView() {
    var cats = SB.sortByOrder(data.categories);
    $('#categoriesList').innerHTML = cats.length ? cats.map(function (c) {
      var count = data.products.filter(function (p) { return p.categoryId === c.id; }).length;
      return '<div class="row" data-id="' + c.id + '" style="grid-template-columns:1fr auto">' +
        '<div><p class="row__title">' + esc(c.name) + '</p>' +
        '<p class="row__meta"><span>' + count + ' produto(s)</span>' +
        '<span class="badge ' + (c.active ? 'badge--ok' : 'badge--off') + '">' + (c.active ? 'Ativa' : 'Inativa') + '</span></p></div>' +
        '<div class="row__actions">' +
        '<button class="btn btn--ghost btn--sm" data-toggle>' + (c.active ? 'Desativar' : 'Ativar') + '</button>' +
        '<button class="btn btn--gold btn--sm" data-edit>Editar</button>' +
        '<button class="btn btn--danger btn--sm" data-del>Excluir</button></div></div>';
    }).join('') : '<p class="empty">Nenhuma categoria cadastrada.</p>';

    $('#categoriesList').onclick = function (e) {
      var row = e.target.closest('[data-id]');
      if (!row) return;
      var c = data.categories.filter(function (x) { return x.id === row.dataset.id; })[0];
      if (!c) return;
      if (e.target.closest('[data-del]')) {
        var used = data.products.filter(function (p) { return p.categoryId === c.id; }).length;
        if (used) { toast('Existem ' + used + ' produto(s) nesta categoria. Mova-os antes de excluir.'); return; }
        if (confirm('Excluir a categoria "' + c.name + '"?')) {
          data.categories = data.categories.filter(function (x) { return x.id !== c.id; });
          persist(); renderProductsView(); toast('Categoria excluída.');
        }
      } else if (e.target.closest('[data-toggle]')) {
        c.active = !c.active; persist(); renderProductsView();
      } else if (e.target.closest('[data-edit]')) {
        openModal('Editar categoria',
          '<label class="field"><span>Nome da categoria</span><input name="name" required value="' + esc(c.name) + '"></label>' +
          '<div class="grid2">' +
          '<label class="field"><span>Ordem</span><input type="number" name="order" value="' + (c.order || 0) + '"></label>' +
          '<label class="field field--check"><input type="checkbox" name="active"' + (c.active ? ' checked' : '') + '><span>Categoria ativa</span></label>' +
          '</div>',
          function (fd) {
            c.name = fd.get('name');
            c.order = Number(fd.get('order')) || 0;
            c.active = !!fd.get('active');
            persist(); renderProductsView(); toast('Categoria salva.');
          });
      }
    };

    var prods = SB.sortByOrder(data.products);
    $('#productsList').innerHTML = prods.length ? prods.map(function (p) {
      return '<div class="row" data-id="' + p.id + '">' +
        '<img class="row__thumb row__thumb--tall" src="' + esc((p.images && p.images[0]) || 'assets/product-1.svg') + '" alt="">' +
        '<div><p class="row__title">' + esc(p.name) + '</p>' +
        '<p class="row__meta">' +
        '<span>Cód.: ' + esc(p.code || '—') + '</span>' +
        '<span>' + esc(categoryName(p.categoryId)) + '</span>' +
        '<span>Preço: ' + SB.money(p.price) + '</span>' +
        (Number(p.promoPrice) > 0 ? '<span>Promoção: ' + SB.money(p.promoPrice) + '</span>' : '') +
        '<span>Estoque: ' + Number(p.stock || 0) + '</span>' +
        '<span class="badge ' + (p.active ? 'badge--ok' : 'badge--off') + '">' + (p.active ? 'Ativo' : 'Inativo') + '</span>' +
        (p.featured ? '<span class="badge badge--warn">Destaque</span>' : '') +
        '</p></div>' +
        '<div class="row__actions">' +
        '<button class="btn btn--ghost btn--sm" data-toggle>' + (p.active ? 'Desativar' : 'Ativar') + '</button>' +
        '<button class="btn btn--gold btn--sm" data-edit>Editar</button>' +
        '<button class="btn btn--danger btn--sm" data-del>Excluir</button></div></div>';
    }).join('') : '<p class="empty">Nenhum produto cadastrado.</p>';

    $('#productsList').onclick = function (e) {
      var row = e.target.closest('[data-id]');
      if (!row) return;
      var p = data.products.filter(function (x) { return x.id === row.dataset.id; })[0];
      if (!p) return;
      if (e.target.closest('[data-del]')) {
        if (confirm('Excluir o produto "' + p.name + '"?')) {
          data.products = data.products.filter(function (x) { return x.id !== p.id; });
          persist(); renderProductsView(); toast('Produto excluído.');
        }
      } else if (e.target.closest('[data-toggle]')) {
        p.active = !p.active; persist(); renderProductsView();
      } else if (e.target.closest('[data-edit]')) {
        editProduct(p);
      }
    };
  }

  function productForm(p) {
    p = p || {
      name: '', code: '', categoryId: (data.categories[0] || {}).id, description: '',
      price: '', promoPrice: '', images: [], sizes: [], colors: [], stock: 0,
      active: true, featured: false, order: data.products.length
    };
    var catOpts = SB.sortByOrder(data.categories).map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === p.categoryId ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');
    return '<div class="grid2">' +
      '<label class="field"><span>Nome do produto</span><input name="name" required value="' + esc(p.name) + '"></label>' +
      '<label class="field"><span>Código</span><input name="code" value="' + esc(p.code) + '" placeholder="SB-1001"></label>' +
      '<label class="field"><span>Categoria</span><select name="categoryId">' + catOpts + '</select></label>' +
      '<label class="field"><span>Estoque</span><input type="number" name="stock" min="0" value="' + Number(p.stock || 0) + '"></label>' +
      '<label class="field"><span>Preço</span><input type="number" step="0.01" min="0" name="price" value="' + esc(p.price) + '"></label>' +
      '<label class="field"><span>Preço promocional (vazio = sem promoção)</span><input type="number" step="0.01" min="0" name="promoPrice" value="' + esc(p.promoPrice) + '"></label>' +
      '<label class="field"><span>Ordem</span><input type="number" name="order" value="' + (p.order || 0) + '"></label>' +
      '<div class="grid2" style="gap:10px">' +
      '<label class="field field--check"><input type="checkbox" name="active"' + (p.active ? ' checked' : '') + '><span>Produto ativo</span></label>' +
      '<label class="field field--check"><input type="checkbox" name="featured"' + (p.featured ? ' checked' : '') + '><span>Exibir em destaques</span></label>' +
      '</div></div>' +
      '<label class="field"><span>Descrição</span><textarea name="description" rows="3">' + esc(p.description) + '</textarea></label>' +
      chipsField('sizes', 'Tamanhos (Enter para adicionar)', p.sizes) +
      chipsField('colors', 'Cores disponíveis (Enter para adicionar)', p.colors) +
      multiImageField('images', 'Fotografias do produto', p.images);
  }

  function editProduct(existing) {
    openModal(existing ? 'Editar produto' : 'Novo produto', productForm(existing), function (fd, form) {
      var imgs = readImages(form);
      var chips = readChips(form);
      var t = existing || { id: SB.uid('pr') };
      t.name = fd.get('name');
      t.code = fd.get('code');
      t.categoryId = fd.get('categoryId');
      t.description = fd.get('description');
      t.price = Number(fd.get('price')) || 0;
      t.promoPrice = fd.get('promoPrice') === '' ? '' : (Number(fd.get('promoPrice')) || 0);
      t.stock = Number(fd.get('stock')) || 0;
      t.order = Number(fd.get('order')) || 0;
      t.active = !!fd.get('active');
      t.featured = !!fd.get('featured');
      t.sizes = chips.sizes || [];
      t.colors = chips.colors || [];
      t.images = (imgs.images && imgs.images.length) ? imgs.images : (t.images || []);
      if (!t.images.length) t.images = ['assets/product-1.svg'];
      if (!existing) data.products.push(t);
      persist(); renderProductsView(); toast('Produto salvo.');
    });
  }

  /* ==================================================================
     SERVIÇOS E TIPOS DE BRONZEAMENTO
   ================================================================== */
  function renderServicesView() {
    var list = SB.sortByOrder(data.services);
    $('#servicesList').innerHTML = list.length ? list.map(function (s) {
      return '<div class="row" data-id="' + s.id + '">' +
        '<img class="row__thumb" src="' + esc(s.image || 'assets/service-bronze.svg') + '" alt="">' +
        '<div><p class="row__title">' + esc(s.name) + '</p>' +
        '<p class="row__meta">' +
        '<span>' + esc({ bronzeamento: 'Bronzeamento', manicure: 'Manicure', pedicure: 'Pedicure' }[s.category] || s.category) + '</span>' +
        '<span>' + (Number(s.price) > 0 ? SB.money(s.price) : 'Preço a combinar') + '</span>' +
        '<span>' + Number(s.duration || 0) + ' min</span>' +
        '<span class="badge ' + (s.active ? 'badge--ok' : 'badge--off') + '">' + (s.active ? 'Ativo' : 'Inativo') + '</span>' +
        '</p></div>' +
        '<div class="row__actions">' +
        '<button class="btn btn--ghost btn--sm" data-toggle>' + (s.active ? 'Desativar' : 'Ativar') + '</button>' +
        '<button class="btn btn--gold btn--sm" data-edit>Editar</button>' +
        '<button class="btn btn--danger btn--sm" data-del>Excluir</button></div></div>';
    }).join('') : '<p class="empty">Nenhum serviço cadastrado.</p>';

    $('#servicesList').onclick = function (e) {
      var row = e.target.closest('[data-id]');
      if (!row) return;
      var s = data.services.filter(function (x) { return x.id === row.dataset.id; })[0];
      if (!s) return;
      if (e.target.closest('[data-del]')) {
        if (confirm('Excluir o serviço "' + s.name + '"?')) {
          data.services = data.services.filter(function (x) { return x.id !== s.id; });
          persist(); renderServicesView(); toast('Serviço excluído.');
        }
      } else if (e.target.closest('[data-toggle]')) {
        s.active = !s.active; persist(); renderServicesView();
      } else if (e.target.closest('[data-edit]')) {
        editService(s);
      }
    };

    var types = data.bronzeTypes || [];
    $('#bronzeTypesList').innerHTML = types.length ? types.map(function (t) {
      return '<div class="row" data-id="' + t.id + '" style="grid-template-columns:1fr auto">' +
        '<div><p class="row__title">' + esc(t.name) + '</p></div>' +
        '<div class="row__actions">' +
        '<button class="btn btn--gold btn--sm" data-edit>Editar</button>' +
        '<button class="btn btn--danger btn--sm" data-del>Excluir</button></div></div>';
    }).join('') : '<p class="empty">Nenhum tipo cadastrado.</p>';

    $('#bronzeTypesList').onclick = function (e) {
      var row = e.target.closest('[data-id]');
      if (!row) return;
      var t = (data.bronzeTypes || []).filter(function (x) { return x.id === row.dataset.id; })[0];
      if (!t) return;
      if (e.target.closest('[data-del]')) {
        if (confirm('Excluir este tipo de bronzeamento?')) {
          data.bronzeTypes = data.bronzeTypes.filter(function (x) { return x.id !== t.id; });
          persist(); renderServicesView(); toast('Tipo excluído.');
        }
      } else if (e.target.closest('[data-edit]')) {
        openModal('Editar tipo de bronzeamento',
          '<label class="field"><span>Nome do tipo</span><input name="name" required value="' + esc(t.name) + '"></label>',
          function (fd) {
            t.name = fd.get('name');
            persist(); renderServicesView(); toast('Tipo salvo.');
          });
      }
    };
  }

  function editService(existing) {
    var s = existing || {
      category: 'bronzeamento', name: '', description: '', price: '', duration: 60,
      image: '', ctaText: 'CONHEÇA E AGENDE', ctaLink: '#agendamentos',
      active: true, order: data.services.length
    };
    openModal(existing ? 'Editar serviço' : 'Novo serviço',
      '<div class="grid2">' +
      '<label class="field"><span>Nome</span><input name="name" required value="' + esc(s.name) + '"></label>' +
      '<label class="field"><span>Categoria</span><select name="category">' +
      ['bronzeamento', 'manicure', 'pedicure'].map(function (c) {
        return '<option value="' + c + '"' + (s.category === c ? ' selected' : '') + '>' +
          c.charAt(0).toUpperCase() + c.slice(1) + '</option>';
      }).join('') + '</select></label>' +
      '<label class="field"><span>Preço (vazio = a combinar)</span><input type="number" step="0.01" min="0" name="price" value="' + esc(s.price) + '"></label>' +
      '<label class="field"><span>Duração (minutos)</span><input type="number" min="0" name="duration" value="' + Number(s.duration || 0) + '"></label>' +
      '<label class="field"><span>Texto do botão</span><input name="ctaText" value="' + esc(s.ctaText) + '"></label>' +
      '<label class="field"><span>Destino do botão</span><input name="ctaLink" value="' + esc(s.ctaLink) + '"></label>' +
      '<label class="field"><span>Ordem</span><input type="number" name="order" value="' + (s.order || 0) + '"></label>' +
      '<label class="field field--check"><input type="checkbox" name="active"' + (s.active ? ' checked' : '') + '><span>Serviço ativo</span></label>' +
      '</div>' +
      '<label class="field"><span>Descrição</span><textarea name="description" rows="3">' + esc(s.description) + '</textarea></label>' +
      singleImageField('image', 'Fotografia do serviço', s.image),
      function (fd, form) {
        var img = readImages(form).image;
        var t = existing || { id: SB.uid('sv') };
        t.name = fd.get('name');
        t.category = fd.get('category');
        t.description = fd.get('description');
        t.price = fd.get('price') === '' ? '' : (Number(fd.get('price')) || 0);
        t.duration = Number(fd.get('duration')) || 0;
        t.ctaText = fd.get('ctaText');
        t.ctaLink = fd.get('ctaLink');
        t.order = Number(fd.get('order')) || 0;
        t.active = !!fd.get('active');
        t.image = img || t.image || 'assets/service-bronze.svg';
        if (!existing) data.services.push(t);
        persist(); renderServicesView(); toast('Serviço salvo.');
      });
  }

  /* ==================================================================
     DEPOIMENTOS
   ================================================================== */
  function renderTestimonials() {
    var list = SB.sortByOrder(data.testimonials);
    $('#testimonialsList').innerHTML = list.length ? list.map(function (t) {
      return '<div class="row" data-id="' + t.id + '" style="grid-template-columns:' +
        (t.avatar ? '92px 1fr auto' : '1fr auto') + '">' +
        (t.avatar ? '<img class="row__thumb" style="border-radius:50%;height:72px" src="' + esc(t.avatar) + '" alt="">' : '') +
        '<div><p class="row__title">' + esc(t.name) + '</p>' +
        '<p class="row__meta"><span>' + '★'.repeat(Number(t.rating || 5)) + '</span>' +
        '<span>' + esc(t.date || '') + '</span>' +
        '<span class="badge badge--warn">Depoimento cadastrado</span></p>' +
        '<p class="row__meta">' + esc(t.comment) + '</p></div>' +
        '<div class="row__actions">' +
        '<button class="btn btn--gold btn--sm" data-edit>Editar</button>' +
        '<button class="btn btn--danger btn--sm" data-del>Excluir</button></div></div>';
    }).join('') : '<p class="empty">Nenhum depoimento cadastrado. Os cards só aparecem no site após o cadastro.</p>';

    $('#testimonialsList').onclick = function (e) {
      var row = e.target.closest('[data-id]');
      if (!row) return;
      var t = data.testimonials.filter(function (x) { return x.id === row.dataset.id; })[0];
      if (!t) return;
      if (e.target.closest('[data-del]')) {
        if (confirm('Excluir este depoimento?')) {
          data.testimonials = data.testimonials.filter(function (x) { return x.id !== t.id; });
          persist(); renderTestimonials(); toast('Depoimento excluído.');
        }
      } else if (e.target.closest('[data-edit]')) {
        editTestimonial(t);
      }
    };
  }

  function editTestimonial(existing) {
    var t = existing || { name: '', rating: 5, comment: '', date: '', avatar: '', order: data.testimonials.length };
    openModal(existing ? 'Editar depoimento' : 'Novo depoimento',
      '<div class="grid2">' +
      '<label class="field"><span>Nome do avaliador</span><input name="name" required value="' + esc(t.name) + '"></label>' +
      '<label class="field"><span>Nota (1 a 5)</span><input type="number" name="rating" min="1" max="5" value="' + Number(t.rating || 5) + '"></label>' +
      '<label class="field"><span>Data (opcional)</span><input name="date" placeholder="ex.: Janeiro de 2025" value="' + esc(t.date) + '"></label>' +
      '<label class="field"><span>Ordem</span><input type="number" name="order" value="' + (t.order || 0) + '"></label>' +
      '</div>' +
      '<label class="field"><span>Comentário</span><textarea name="comment" rows="4" required>' + esc(t.comment) + '</textarea></label>' +
      singleImageField('avatar', 'Fotografia do perfil (somente com autorização)', t.avatar) +
      '<p class="imgfield__hint">Este card será identificado no site como “Depoimento cadastrado”, e não como avaliação do Google.</p>',
      function (fd, form) {
        var img = readImages(form).avatar;
        var target = existing || { id: SB.uid('ts') };
        target.name = fd.get('name');
        target.rating = Number(fd.get('rating')) || 5;
        target.date = fd.get('date');
        target.comment = fd.get('comment');
        target.order = Number(fd.get('order')) || 0;
        target.avatar = img || '';
        if (!existing) data.testimonials.push(target);
        persist(); renderTestimonials(); toast('Depoimento salvo.');
      });
  }

  /* ==================================================================
     AGENDAMENTOS (duas agendas)
   ================================================================== */
  function apptList(kind) { return kind === 'bronze' ? data.appointmentsBronze : data.appointmentsNails; }

  /* Horários livres de uma data (mesma regra do site) */
  function toMinutes(t) { var p = String(t).split(':'); return Number(p[0]) * 60 + Number(p[1]); }
  function fromMinutes(m) { return SB.pad(Math.floor(m / 60)) + ':' + SB.pad(m % 60); }

  function slotsFor(kind, iso, ignoreId) {
    var sched = data.schedule[kind];
    if (!sched) return [];
    var d = SB.parseISODate(iso);
    var wd = d.getDay();
    if (sched.workdays.indexOf(wd) < 0) return [];
    var hours = sched.hours[String(wd)];
    if (!hours) return [];
    if ((sched.blockedDates || []).indexOf(iso) >= 0) return [];

    var now = new Date();
    var minStart = now.getTime() + Number(sched.minAdvanceHours || 0) * 3600000;
    var booked = apptList(kind).filter(function (a) {
      return a.date === iso && a.status !== 'Cancelado' && a.id !== ignoreId;
    }).map(function (a) { return a.time; });
    var blocked = sched.blockedTimes || [];
    var step = Number(sched.slotMinutes) || 60;
    var bs = sched.breakStart ? toMinutes(sched.breakStart) : null;
    var be = sched.breakEnd ? toMinutes(sched.breakEnd) : null;
    var start = toMinutes(hours.open);
    var end = toMinutes(hours.close);
    var out = [];
    for (var m = start; m < end; m += step) {
      var time = fromMinutes(m);
      if (bs !== null && m < be && m + step > bs) continue;
      if (booked.indexOf(time) >= 0) continue;
      if (blocked.indexOf(iso + ' ' + time) >= 0 || blocked.indexOf(time) >= 0) continue;
      var at = SB.parseISODate(iso);
      at.setHours(Math.floor(m / 60), m % 60, 0, 0);
      if (at.getTime() < minStart) continue;
      out.push(time);
    }
    return out;
  }

  function fillTimeSelect(form, kind, iso, selected) {
    var sel = form.querySelector('[name="time"]');
    if (!sel) return;
    var slots = slotsFor(kind, iso, form.dataset.apptId || '');
    if (selected && slots.indexOf(selected) < 0) slots.unshift(selected);
    sel.innerHTML = slots.length
      ? slots.map(function (s) { return '<option value="' + s + '"' + (s === selected ? ' selected' : '') + '>' + s + '</option>'; }).join('')
      : '<option value="">Sem horários nesta data</option>';
  }

  function reschedule(kind, a) {
    openModal('Remarcar agendamento',
      '<p class="muted">Cliente: <strong>' + esc(a.name) + '</strong> — ' + esc(a.service) +
      ' (atual: ' + SB.formatDate(a.date) + ' às ' + esc(a.time) + ')</p>' +
      '<div class="grid2">' +
      '<label class="field"><span>Nova data</span><input type="date" name="date" min="' + SB.todayISO() + '" value="' + esc(a.date) + '" required></label>' +
      '<label class="field"><span>Novo horário</span><select name="time" required></select></label>' +
      '</div>',
      function (fd) {
        var date = fd.get('date');
        var time = fd.get('time');
        if (!date || !time) { toast('Escolha data e horário.'); return false; }
        if (slotsFor(kind, date, a.id).indexOf(time) < 0) {
          toast('Este horário não está disponível. Escolha outro.');
          return false;
        }
        a.date = date;
        a.time = time;
        a.status = 'Confirmado';
        persist();
        renderAppointments(kind);
        toast('Agendamento remarcado.');
      },
      function (form) {
        form.dataset.apptId = a.id;
        fillTimeSelect(form, kind, a.date, a.time);
        form.querySelector('[name="date"]').addEventListener('change', function () {
          fillTimeSelect(form, kind, this.value, '');
        });
      });
  }

  function renderAppointments(kind) {
    var filterSel = kind === 'bronze' ? $('#filterBronzeStatus') : $('#filterNailsStatus');
    var filter = filterSel.value;
    var list = apptList(kind).slice().sort(function (a, b) {
      return (a.date + a.time) < (b.date + b.time) ? -1 : 1;
    }).filter(function (a) { return !filter || a.status === filter; });

    var target = kind === 'bronze' ? $('#apptBronzeList') : $('#apptNailsList');
    target.innerHTML = list.length ? list.map(function (a) {
      var msg = '*SOL BRONZE & BELEZA*\nOlá, ' + a.name + '! Sobre seu agendamento de ' +
        a.service + ' em ' + SB.formatDate(a.date) + ' às ' + a.time + ':\n';
      return '<div class="row" data-id="' + a.id + '" style="grid-template-columns:1fr auto">' +
        '<div><p class="row__title">' + esc(a.name) + ' — ' + esc(a.service) +
        (a.bronzeType ? ' (' + esc(a.bronzeType) + ')' : '') + '</p>' +
        '<p class="row__meta">' +
        '<span>' + SB.formatDate(a.date) + ' às ' + esc(a.time) + '</span>' +
        '<span>WhatsApp: ' + esc(a.whatsapp) + '</span>' +
        '<span class="badge ' + statusClass(a.status) + '">' + esc(a.status) + '</span>' +
        (a.notes ? '<span>Obs.: ' + esc(a.notes) + '</span>' : '') +
        '</p></div>' +
        '<div class="row__actions">' +
        '<a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="' +
        SB.whatsappUrl(a.whatsapp, msg) + '">WHATSAPP</a>' +
        '<select class="select" data-status style="padding:8px 10px">' +
        ['Pendente', 'Confirmado', 'Cancelado', 'Concluído'].map(function (st) {
          return '<option' + (a.status === st ? ' selected' : '') + '>' + st + '</option>';
        }).join('') + '</select>' +
        '<button class="btn btn--ghost btn--sm" data-reschedule>REMARCAR</button>' +
        '<button class="btn btn--danger btn--sm" data-del>Excluir</button>' +
        '</div></div>';
    }).join('') : '<p class="empty">Nenhum agendamento encontrado.</p>';

    target.onclick = function (e) {
      var row = e.target.closest('[data-id]');
      if (!row) return;
      var a = apptList(kind).filter(function (x) { return x.id === row.dataset.id; })[0];
      if (!a) return;
      if (e.target.closest('[data-reschedule]')) {
        reschedule(kind, a);
        return;
      }
      if (e.target.closest('[data-del]')) {
        if (confirm('Excluir este agendamento?')) {
          if (kind === 'bronze') data.appointmentsBronze = data.appointmentsBronze.filter(function (x) { return x.id !== a.id; });
          else data.appointmentsNails = data.appointmentsNails.filter(function (x) { return x.id !== a.id; });
          persist(); renderAppointments(kind); toast('Agendamento excluído.');
        }
      }
    };
    target.onchange = function (e) {
      if (!e.target.matches('[data-status]')) return;
      var row = e.target.closest('[data-id]');
      var a = apptList(kind).filter(function (x) { return x.id === row.dataset.id; })[0];
      if (!a) return;
      a.status = e.target.value;
      persist();
      renderAppointments(kind);
      toast('Status atualizado para "' + a.status + '".');
    };
  }

  /* ==================================================================
     PEDIDOS
   ================================================================== */
  function renderOrders() {
    var filter = $('#filterOrderStatus').value;
    var list = data.orders.slice().sort(function (a, b) { return b.createdAt - a.createdAt; })
      .filter(function (o) { return !filter || o.status === filter; });

    $('#ordersList').innerHTML = list.length ? list.map(function (o) {
      var qty = o.items.reduce(function (n, i) { return n + i.qty; }, 0);
      return '<div class="row" data-id="' + o.id + '" style="grid-template-columns:1fr auto">' +
        '<div><p class="row__title">' + esc(o.number) + ' — ' + esc(o.customer.name) + '</p>' +
        '<p class="row__meta">' +
        '<span>' + SB.formatDateTime(o.createdAt) + '</span>' +
        '<span>' + qty + ' item(ns)</span>' +
        '<span>Total: ' + SB.money(o.total) + '</span>' +
        '<span>' + (o.delivery === 'delivery' ? 'Delivery' : 'Retirada') + '</span>' +
        '<span>' + esc(o.payment) + '</span>' +
        '<span class="badge ' + statusClass(o.status) + '">' + esc(o.status) + '</span>' +
        '</p></div>' +
        '<div class="row__actions">' +
        '<button class="btn btn--ghost btn--sm" data-view>Consultar</button>' +
        '<select class="select" data-status style="padding:8px 10px">' +
        ['Aguardando confirmação', 'Confirmado', 'Em preparação', 'Saiu para entrega', 'Concluído', 'Cancelado']
          .map(function (st) { return '<option' + (o.status === st ? ' selected' : '') + '>' + st + '</option>'; }).join('') +
        '</select>' +
        '<button class="btn btn--danger btn--sm" data-del>Excluir</button>' +
        '</div></div>';
    }).join('') : '<p class="empty">Nenhum pedido registrado neste navegador.</p>';

    $('#ordersList').onclick = function (e) {
      var row = e.target.closest('[data-id]');
      if (!row) return;
      var o = data.orders.filter(function (x) { return x.id === row.dataset.id; })[0];
      if (!o) return;
      if (e.target.closest('[data-del]')) {
        if (confirm('Excluir o pedido ' + o.number + '?')) {
          data.orders = data.orders.filter(function (x) { return x.id !== o.id; });
          persist(); renderOrders(); toast('Pedido excluído.');
        }
      } else if (e.target.closest('[data-view]')) {
        viewOrder(o);
      }
    };
    $('#ordersList').onchange = function (e) {
      if (!e.target.matches('[data-status]')) return;
      var row = e.target.closest('[data-id]');
      var o = data.orders.filter(function (x) { return x.id === row.dataset.id; })[0];
      if (!o) return;
      o.status = e.target.value;
      persist(); renderOrders();
      toast('Pedido atualizado para "' + o.status + '".');
    };
  }

  function viewOrder(o) {
    var rows = o.items.map(function (i) {
      return '<tr><td>' + esc(i.name) + (i.code ? ' <small>(' + esc(i.code) + ')</small>' : '') +
        (i.size ? ' <small>Tam ' + esc(i.size) + '</small>' : '') + '</td>' +
        '<td class="num">' + i.qty + '</td>' +
        '<td class="num">' + SB.money(i.unit) + '</td>' +
        '<td class="num">' + SB.money(i.total) + '</td></tr>';
    }).join('');

    var c = o.customer;
    var addr = c.street ? c.street + ', ' + c.number + (c.complement ? ' – ' + c.complement : '') +
      ' – ' + c.district + ' – ' + c.city : '—';

    $('#orderBody').innerHTML =
      '<div class="order-detail">' +
      '<div class="order-detail__grid">' +
      '<div><b>Pedido:</b> ' + esc(o.number) + '</div>' +
      '<div><b>Data:</b> ' + SB.formatDateTime(o.createdAt) + '</div>' +
      '<div><b>Cliente:</b> ' + esc(c.name) + '</div>' +
      '<div><b>Telefone:</b> ' + esc(c.phone) + '</div>' +
      '<div><b>Cidade:</b> ' + esc(c.city || '—') + '</div>' +
      '<div><b>Status:</b> ' + esc(o.status) + '</div>' +
      '</div>' +
      '<table><thead><tr><th>Produto</th><th class="num">Qtd</th><th class="num">Unitário</th><th class="num">Total</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table>' +
      '<div class="order-detail__totals">' +
      '<span>Subtotal: ' + SB.money(o.subtotal) + '</span>' +
      (o.discount > 0 ? '<span>Desconto: -' + SB.money(o.discount) + '</span>' : '') +
      '<span class="grand">TOTAL: ' + SB.money(o.total) + '</span></div>' +
      '<div class="order-detail__grid" style="margin-top:16px">' +
      '<div><b>Entrega:</b> ' + (o.delivery === 'delivery' ? 'Delivery' : 'Retirada no estabelecimento') + '</div>' +
      '<div><b>Pagamento:</b> ' + esc(o.payment) + '</div>' +
      (o.payment === 'PIX' && data.settings.company.pixKey
        ? '<div><b>Chave PIX:</b> ' + esc(data.settings.company.pixKey) + '</div>' : '') +
      (o.delivery === 'delivery' ? '<div><b>Endereço:</b> ' + esc(addr) + '</div>' +
        '<div><b>Taxa de entrega:</b> ' + esc(o.deliveryNote || 'A combinar') + '</div>' : '') +
      (o.changeFor > 0 ? '<div><b>Troco para:</b> ' + SB.money(o.changeFor) + '</div>' : '') +
      '</div>' +
      '<div class="form__actions" style="margin-top:14px">' +
      '<button class="btn btn--ghost btn--sm" type="button" id="btnPrintOrder">IMPRIMIR</button>' +
      '<a class="btn btn--gold btn--sm" target="_blank" rel="noopener" href="' +
      SB.whatsappUrl(data.settings.company.whatsapp, buildOrderMsg(o)) + '">ENVIAR PELO WHATSAPP</a>' +
      '</div></div>';

    $('#orderModal').hidden = false;
    $('#btnPrintOrder').addEventListener('click', function () { window.print(); });
  }

  function buildOrderMsg(o) {
    var lines = ['*SOL BRONZE & BELEZA — PEDIDO ' + o.number + '*', ''];
    lines.push('*Cliente:* ' + o.customer.name);
    lines.push('*Telefone:* ' + o.customer.phone);
    if (o.delivery === 'delivery') {
      lines.push('*Endereço:* ' + o.customer.street + ', ' + o.customer.number + ' – ' +
        o.customer.district + ' – ' + o.customer.city);
      lines.push('*Taxa de entrega:* ' + (o.deliveryNote || 'a combinar'));
    }
    lines.push('');
    o.items.forEach(function (i, k) {
      lines.push((k + 1) + ') ' + i.name + ' — ' + i.qty + ' x ' + SB.money(i.unit) + ' = ' + SB.money(i.total));
    });
    lines.push('');
    lines.push('Subtotal: ' + SB.money(o.subtotal));
    lines.push('*Total: ' + SB.money(o.total) + '*');
    lines.push('Entrega: ' + (o.delivery === 'delivery' ? 'Delivery' : 'Retirada'));
    lines.push('Pagamento: ' + o.payment);
    if (o.payment === 'PIX' && data.settings.company.pixKey) {
      lines.push('Chave PIX: ' + data.settings.company.pixKey);
    }
    if (o.changeFor > 0) lines.push('Troco para: ' + SB.money(o.changeFor));
    return lines.join('\n');
  }

  /* ==================================================================
     CONFIGURAÇÕES
   ================================================================== */
  var DAY_LABELS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

  function schedFieldsHtml(kind) {
    var s = data.schedule[kind];
    var days = [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      return '<label class="field field--check" style="gap:6px">' +
        '<input type="checkbox" data-day="' + d + '"' + (s.workdays.indexOf(d) >= 0 ? ' checked' : '') + '>' +
        '<span>' + DAY_LABELS[d] + '</span></label>';
    }).join('');
    var hours = [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      var h = s.hours[String(d)];
      return '<label class="field"><span>' + DAY_LABELS[d] + '</span>' +
        '<div style="display:flex;gap:6px">' +
        '<input type="time" data-hour-open="' + d + '" value="' + (h ? h.open : '') + '">' +
        '<input type="time" data-hour-close="' + d + '" value="' + (h ? h.close : '') + '">' +
        '</div></label>';
    }).join('');
    return '<div class="grid2" style="grid-column:1/-1"><div class="field"><span>Dias de atendimento</span>' +
      '<div class="grid3" style="gap:6px">' + days + '</div></div></div>' +
      '<div class="grid3" style="grid-column:1/-1">' + hours + '</div>' +
      '<label class="field"><span>Intervalo entre horários (min)</span><input type="number" min="5" data-slot value="' + Number(s.slotMinutes) + '"></label>' +
      '<label class="field"><span>Início do intervalo</span><input type="time" data-break-start value="' + esc(s.breakStart || '') + '"></label>' +
      '<label class="field"><span>Fim do intervalo</span><input type="time" data-break-end value="' + esc(s.breakEnd || '') + '"></label>' +
      '<label class="field"><span>Antecedência mínima (horas)</span><input type="number" min="0" data-advance value="' + Number(s.minAdvanceHours || 0) + '"></label>' +
      '<label class="field"><span>Datas bloqueadas (uma por linha: AAAA-MM-DD)</span>' +
      '<textarea data-blocked-dates rows="2">' + esc((s.blockedDates || []).join('\n')) + '</textarea></label>' +
      '<label class="field"><span>Horários bloqueados (AAAA-MM-DD HH:MM ou apenas HH:MM)</span>' +
      '<textarea data-blocked-times rows="2">' + esc((s.blockedTimes || []).join('\n')) + '</textarea></label>';
  }

  function readSchedFields(root, sched) {
    sched.workdays = $$('[data-day]', root).filter(function (c) { return c.checked; })
      .map(function (c) { return Number(c.dataset.day); });
    sched.hours = {};
    for (var d = 0; d <= 6; d++) {
      var open = $('[data-hour-open="' + d + '"]', root);
      var close = $('[data-hour-close="' + d + '"]', root);
      if (open && close && open.value && close.value) {
        sched.hours[String(d)] = { open: open.value, close: close.value };
      } else {
        sched.hours[String(d)] = null;
      }
    }
    sched.slotMinutes = Number($('[data-slot]', root).value) || 60;
    sched.breakStart = $('[data-break-start]', root).value;
    sched.breakEnd = $('[data-break-end]', root).value;
    sched.minAdvanceHours = Number($('[data-advance]', root).value) || 0;
    sched.blockedDates = $('[data-blocked-dates]', root).value.split('\n')
      .map(function (l) { return l.trim(); }).filter(Boolean);
    sched.blockedTimes = $('[data-blocked-times]', root).value.split('\n')
      .map(function (l) { return l.trim(); }).filter(Boolean);
  }

  function renderSettings() {
    var s = data.settings;
    var f = $('#settingsForm');
    f.legalName.value = s.company.legalName;
    f.phone.value = s.company.phone;
    f.whatsapp.value = s.company.whatsapp;
    f.whatsappMessage.value = s.company.whatsappMessage;
    f.address.value = s.company.address;
    f.district.value = s.company.district;
    f.city.value = s.company.city;
    f.cep.value = s.company.cep;
    f.instagram.value = s.company.instagram;
    f.facebook.value = s.company.facebook;
    f.mapsUrl.value = s.company.mapsUrl;
    f.email.value = s.company.email;
    f.pixKey.value = s.company.pixKey || '';
    f.hoursText.value = s.company.hoursText;
    f.promoEnabled.checked = s.promoBar.enabled;
    f.promoText.value = s.promoBar.text;
    f.promoLink.value = s.promoBar.link;
    f.ratingScore.value = s.rating.score;
    f.ratingCount.value = s.rating.count;
    f.ratingUrl.value = s.rating.url;
    f.seoTitle.value = s.seo.title;
    f.seoDescription.value = s.seo.description;
    f.seoKeywords.value = s.seo.keywords;
    f.servicesTitle.value = s.servicesTitle;
    f.cartTitle.value = s.cartTitle;
    f.galleryTitle.value = s.galleryTitle;
    f.testimonialsTitle.value = s.testimonialsTitle;
    f.deliveryNote.value = s.deliveryNote;

    $('#schedBronzeFields').innerHTML = schedFieldsHtml('bronze');
    $('#schedNailsFields').innerHTML = schedFieldsHtml('nails');
    $('#logoField').innerHTML = singleImageField(
      'logo',
      'Logotipo (imagem PNG, SVG ou JPG — fundo transparente recomendado)',
      s.company.logo,
      '',
      'Nenhum logotipo personalizado: o site exibe a marca padrão “SOL BRONZE &amp; BELEZA”.'
    );
    bindImageFields($('#logoField'));
    $('#hoursFields').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      return '<label class="field"><span>' + DAY_LABELS[d] + '</span>' +
        '<div style="display:flex;gap:6px">' +
        '<input type="time" data-site-open="' + d + '" value="' + (data.schedule.siteHours && data.schedule.siteHours[String(d)] ? data.schedule.siteHours[String(d)].open : '') + '">' +
        '<input type="time" data-site-close="' + d + '" value="' + (data.schedule.siteHours && data.schedule.siteHours[String(d)] ? data.schedule.siteHours[String(d)].close : '') + '">' +
        '</div></label>';
    }).join('');
  }

  function initSettings() {
    $('#settingsForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target;
      var s = data.settings;
      var logoImg = readImages(f);
      s.company.logo = logoImg.logo || '';
      s.company.legalName = f.legalName.value;
      s.company.name = f.legalName.value;
      s.company.phone = f.phone.value;
      s.company.whatsapp = f.whatsapp.value.replace(/\D/g, '');
      s.company.whatsappMessage = f.whatsappMessage.value;
      s.company.address = f.address.value;
      s.company.district = f.district.value;
      s.company.city = f.city.value;
      s.company.cep = f.cep.value;
      s.company.instagram = f.instagram.value;
      s.company.facebook = f.facebook.value;
      s.company.mapsUrl = f.mapsUrl.value;
      s.company.email = f.email.value;
      s.company.pixKey = f.pixKey.value.trim();
      s.company.hoursText = f.hoursText.value;
      s.promoBar.enabled = f.promoEnabled.checked;
      s.promoBar.text = f.promoText.value;
      s.promoBar.link = f.promoLink.value;
      s.rating.score = f.ratingScore.value;
      s.rating.count = Number(f.ratingCount.value) || 0;
      s.rating.url = f.ratingUrl.value;
      s.seo.title = f.seoTitle.value;
      s.seo.description = f.seoDescription.value;
      s.seo.keywords = f.seoKeywords.value;
      s.servicesTitle = f.servicesTitle.value;
      s.cartTitle = f.cartTitle.value;
      s.galleryTitle = f.galleryTitle.value;
      s.testimonialsTitle = f.testimonialsTitle.value;
      s.deliveryNote = f.deliveryNote.value;

      readSchedFields($('#schedBronzeFields'), data.schedule.bronze);
      readSchedFields($('#schedNailsFields'), data.schedule.nails);

      data.schedule.siteHours = data.schedule.siteHours || {};
      for (var d = 0; d <= 6; d++) {
        var open = $('[data-site-open="' + d + '"]', f);
        var close = $('[data-site-close="' + d + '"]', f);
        data.schedule.siteHours[String(d)] = (open && close && open.value && close.value)
          ? { open: open.value, close: close.value } : null;
      }

      persist();
      toast('Configurações salvas.');
    });
  }

  /* ==================================================================
     BACKUP E RESTAURAÇÃO
   ================================================================== */
  function downloadBackup(dataObj, filename) {
    var blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename || ('sol-bronze-backup-' + SB.todayISO() + '.json');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function renderBackupInfo() {
    var el = $('#importStatus');
    if (el && !el.dataset.ready) {
      el.dataset.ready = '1';
      $('#btnExport').addEventListener('click', function () {
        downloadBackup(SB.load());
        toast('Backup completo exportado.');
      });

      $('#importFile').addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (ev) {
          var parsed;
          try {
            parsed = JSON.parse(ev.target.result);
          } catch (err) {
            el.textContent = 'Arquivo inválido: não é um JSON válido. Os dados atuais foram preservados.';
            toast('Arquivo inválido. Nada foi alterado.');
            return;
          }
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) ||
              !parsed.settings || typeof parsed.settings !== 'object' ||
              !Array.isArray(parsed.banners)) {
            el.textContent = 'Estrutura não reconhecida. Os dados atuais foram preservados.';
            toast('Backup não reconhecido. Nada foi alterado.');
            return;
          }
          var proceed = confirm(
            'Backup válido identificado (' + file.name + ').\n\n' +
            'Deseja exportar uma cópia dos dados atuais antes de importar?\n\n' +
            '"OK" = exportar cópia agora e continuar\n"Cancelar" = importar direto'
          );
          if (proceed) downloadBackup(SB.load(), 'sol-bronze-antes-da-importacao-' + SB.todayISO() + '.json');

          if (!confirm('Substituir TODOS os dados deste navegador pelo conteúdo do arquivo?\n\n' +
              'Esta ação não pode ser desfeita sem um backup.')) {
            el.textContent = 'Importação cancelada. Os dados atuais foram preservados.';
            return;
          }
          var restored = mergeDefaults(SB.defaults(), parsed);
          SB.replace(restored);
          data = SB.load();
          el.textContent = 'Backup importado com sucesso em ' + SB.formatDateTime(Date.now()) + '. Recarregando...';
          toast('Backup restaurado com sucesso!');
          setTimeout(function () { location.reload(); }, 1400);
        };
        reader.readAsText(file);
        e.target.value = '';
      });

      $('#btnReset').addEventListener('click', function () {
        if (confirm('Restaurar o conteúdo padrão do site? Todas as alterações deste navegador serão perdidas.')) {
          if (confirm('Tem certeza? Exporte um backup antes de continuar se quiser preservar os dados.')) {
            SB.reset();
            location.reload();
          }
        }
      });
    }
  }

  /* ==================================================================
     INICIALIZAÇÃO DO APP
     ================================================================== */
  var appStarted = false;

  function initApp() {
    if (appStarted) return;
    appStarted = true;
    initModal();
    initSettings();

    $$('.nav-item').forEach(function (b) {
      b.addEventListener('click', function () { goView(b.dataset.view); });
    });
    $('#sidebarToggle').addEventListener('click', function () {
      $('#sidebar').classList.toggle('is-open');
    });

    $$('[data-new]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switch (btn.dataset.new) {
          case 'banner': editBanner(null); break;
          case 'image': editImage(null); break;
          case 'category':
            openModal('Nova categoria',
              '<label class="field"><span>Nome da categoria</span><input name="name" required placeholder="Ex.: Biquínis"></label>' +
              '<div class="grid2"><label class="field"><span>Ordem</span><input type="number" name="order" value="' + data.categories.length + '"></label>' +
              '<label class="field field--check"><input type="checkbox" name="active" checked><span>Categoria ativa</span></label></div>',
              function (fd) {
                data.categories.push({
                  id: SB.uid('ct'), name: fd.get('name'),
                  order: Number(fd.get('order')) || 0, active: !!fd.get('active')
                });
                persist(); renderProductsView(); toast('Categoria criada.');
              });
            break;
          case 'product': editProduct(null); break;
          case 'service': editService(null); break;
          case 'bronzeType':
            openModal('Novo tipo de bronzeamento',
              '<label class="field"><span>Nome do tipo</span><input name="name" required placeholder="Ex.: Bronzeamento em creme"></label>',
              function (fd) {
                data.bronzeTypes = data.bronzeTypes || [];
                data.bronzeTypes.push({ id: SB.uid('bt'), name: fd.get('name') });
                persist(); renderServicesView(); toast('Tipo criado.');
              });
            break;
          case 'testimonial': editTestimonial(null); break;
        }
      });
    });

    $('#filterBronzeStatus').addEventListener('change', function () { renderAppointments('bronze'); });
    $('#filterNailsStatus').addEventListener('change', function () { renderAppointments('nails'); });
    $('#filterOrderStatus').addEventListener('change', renderOrders);

    $('#orderModal').addEventListener('click', function (e) {
      if (e.target === $('#orderModal') || e.target.closest('[data-order-close]')) {
        $('#orderModal').hidden = true;
      }
    });

    goView('dashboard');
  }

  initLogin();
})();
