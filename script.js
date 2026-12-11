/* =====================================================================
   SOL BRONZE & BELEZA — script.js
   Site público: vitrine, loja, agendamentos, carrinho e WhatsApp.
   ===================================================================== */
(function () {
  'use strict';

  var data = SB.load();
  var cart = SB.getCart();
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------
     Utilitários locais
   ------------------------------------------------------------------ */
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, 3200);
  }

  function unitPrice(p) {
    var promo = Number(p.promoPrice);
    return promo > 0 ? promo : Number(p.price) || 0;
  }

  function hasPromo(p) {
    return Number(p.promoPrice) > 0 && Number(p.promoPrice) < Number(p.price);
  }

  function categoryName(id) {
    var c = data.categories.filter(function (x) { return x.id === id; })[0];
    return c ? c.name : 'Outros produtos';
  }

  function imgSrc(value, fallback) {
    return value && String(value).trim() ? value : (fallback || 'assets/hero.svg');
  }

  /* ------------------------------------------------------------------
     Logotipo (imagem personalizada ou marca padrão)
   ------------------------------------------------------------------ */
  var DEFAULT_LOGO =
    '<span class="logo__mark">S</span>' +
    '<span class="logo__text"><strong>SOL BRONZE</strong><em>&amp; BELEZA</em></span>';

  function renderLogos() {
    var logo = (data.settings.company.logo || '').trim();
    var alt = data.settings.company.legalName || 'Sol Bronze & Beleza';
    $$('.logo').forEach(function (el) {
      if (logo) {
        el.innerHTML = '<img class="logo__img" src="' + SB.esc(logo) + '" alt="' + SB.esc(alt) + '">';
      } else if (!$('.logo__mark', el)) {
        el.innerHTML = DEFAULT_LOGO;
      }
    });
  }

  /* ------------------------------------------------------------------
     Cabeçalho, promo, WhatsApp e rodapé
   ------------------------------------------------------------------ */
  function renderChrome() {
    var s = data.settings;
    renderLogos();
    var bar = $('#promoBar');
    if (s.promoBar.enabled && s.promoBar.text) {
      $('#promoBarText').textContent = s.promoBar.text;
      bar.hidden = false;
      if (s.promoBar.link) {
        $('#promoBarText').style.cursor = 'pointer';
        $('#promoBarText').onclick = function () { location.hash = s.promoBar.link; };
      }
    } else { bar.hidden = true; }

    document.title = s.seo.title;
    var md = $('meta[name="description"]'); if (md) md.content = s.seo.description;
    var mk = $('meta[name="keywords"]'); if (mk) mk.content = s.seo.keywords;
    var ot = $('meta[property="og:title"]'); if (ot) ot.content = s.seo.title;
    var od = $('meta[property="og:description"]'); if (od) od.content = s.seo.description;
    var oi = $('meta[property="og:image"]'); if (oi) oi.content = s.seo.ogImage;

    var wa = SB.whatsappUrl(s.company.whatsapp, s.company.whatsappMessage);
    $('#whatsappFloat').href = wa;
    $('#contactWhats').href = wa;
    $('#contactMaps').href = s.company.mapsUrl || '#';
    $('#ratingLink').href = s.rating.url || s.company.mapsUrl || '#';

    $('#servicesTitle').textContent = s.servicesTitle;
    $('#bestsellersTitle').textContent = s.cartTitle;
    $('#galleryTitle').textContent = s.galleryTitle;
    $('#testimonialsTitle').textContent = s.testimonialsTitle;
    $('#ratingScore').textContent = s.rating.score;
    $('#ratingCount').textContent = s.rating.count + (s.rating.count === 1 ? ' avaliação' : ' avaliações');
    $('#ratingStars').textContent = '★★★★★';
    $('#ratingCompany').textContent = s.company.legalName.toUpperCase();
    $('#footerYear').textContent = new Date().getFullYear();

    // Contato
    var c = s.company;
    $('#contactList').innerHTML = [
      ['Endereço', c.address + ' – ' + c.district + ' – ' + c.city + ' – CEP ' + c.cep],
      ['Telefone', c.phone],
      ['WhatsApp', c.phone],
      ['Instagram', c.instagram || '—'],
      ['Horário', c.hoursText]
    ].map(function (row) {
      return '<li><b>' + SB.esc(row[0]) + '</b><span>' + SB.esc(row[1]) + '</span></li>';
    }).join('');
    $('#contactHours').textContent = c.hoursText;

    // Rodapé
    $('#footerInfo').innerHTML =
      '<li>' + SB.esc(c.address) + '</li>' +
      '<li>' + SB.esc(c.district + ' – ' + c.city) + '</li>' +
      '<li>CEP: ' + SB.esc(c.cep) + '</li>' +
      '<li>' + SB.esc(c.phone) + '</li>' +
      '<li><a href="' + SB.esc(c.mapsUrl) + '" target="_blank" rel="noopener">Google Maps</a></li>';
    $('#footerHours').innerHTML = c.hoursText.split('|').map(function (t) {
      return '<li>' + SB.esc(t.trim()) + '</li>';
    }).join('');

    var social = [];
    if (c.instagram) {
      social.push('<a href="' + SB.esc(c.instagram) + '" target="_blank" rel="noopener" aria-label="Instagram">' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a>');
    }
    if (c.facebook) {
      social.push('<a href="' + SB.esc(c.facebook) + '" target="_blank" rel="noopener" aria-label="Facebook">' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.25-1.5 1.55-1.5H16.7V4.6c-.3-.04-1.3-.13-2.47-.13-2.45 0-4.13 1.5-4.13 4.24v2.19H7.4V14h2.7v8z"/></svg></a>');
    }
    social.push('<a href="' + SB.esc(c.mapsUrl) + '" target="_blank" rel="noopener" aria-label="Google Maps">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg></a>');
    $('#footerSocial').innerHTML = social.join('');
  }

  /* ------------------------------------------------------------------
     Menu mobile
   ------------------------------------------------------------------ */
  function initNav() {
    var burger = $('#hamburger'), nav = $('#mainNav');
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ------------------------------------------------------------------
     Hero (slider de banners)
   ------------------------------------------------------------------ */
  var heroIndex = 0, heroTimer = null;

  function renderHero() {
    var banners = SB.sortByOrder(data.banners.filter(function (b) { return b.active; }));
    var slides = $('#heroSlides'), dots = $('#heroDots');
    if (!banners.length) banners = SB.defaults().banners;

    slides.innerHTML = banners.map(function (b, i) {
      return '<article class="hero__slide' + (i === 0 ? ' is-active' : '') + '" style="background-image:url(\'' +
        SB.esc(imgSrc(b.image)) + '\')">' +
        '<div class="hero__content">' +
        '<span class="hero__eyebrow">Sol Bronze &amp; Beleza — Botucatu/SP</span>' +
        '<h1>' + formatTitle(b.title) + '</h1>' +
        '<p class="hero__sub">' + SB.esc(b.subtitle) + '</p>' +
        '<div class="hero__buttons">' +
        '<a class="btn btn--gold" href="' + SB.esc(b.btn1Link || '#servicos') + '">' + SB.esc(b.btn1Text) + '</a>' +
        '<a class="btn btn--ghost" href="' + SB.esc(b.btn2Link || '#agendamentos') + '">' + SB.esc(b.btn2Text) + '</a>' +
        '</div></div></article>';
    }).join('');

    dots.innerHTML = banners.map(function (b, i) {
      return '<button type="button" class="hero__dot' + (i === 0 ? ' is-active' : '') +
        '" data-slide="' + i + '" aria-label="Destaque ' + (i + 1) + '"></button>';
    }).join('');

    heroIndex = 0;
    dots.onclick = function (e) {
      var btn = e.target.closest('[data-slide]');
      if (btn) showSlide(Number(btn.dataset.slide), true);
    };
    restartHeroTimer();
  }

  function formatTitle(t) {
    var parts = SB.esc(t).split('.');
    if (parts.length > 1) {
      return parts[0] + '.<br><span>' + parts.slice(1).join('.').trim() + '</span>';
    }
    return '<span>' + SB.esc(t) + '</span>';
  }

  function showSlide(i, manual) {
    var slides = $$('.hero__slide'), dots = $$('.hero__dot');
    if (!slides.length) return;
    heroIndex = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.classList.toggle('is-active', k === heroIndex); });
    dots.forEach(function (d, k) { d.classList.toggle('is-active', k === heroIndex); });
    if (manual) restartHeroTimer();
  }

  function restartHeroTimer() {
    clearInterval(heroTimer);
    heroTimer = setInterval(function () { showSlide(heroIndex + 1); }, 7000);
  }

  /* ------------------------------------------------------------------
     Serviços
   ------------------------------------------------------------------ */
  function renderServices() {
    var list = SB.sortByOrder(data.services.filter(function (s) { return s.active; }));
    $('#servicesGrid').innerHTML = list.map(function (s) {
      var anchor = 'servico-' + s.category;
      var meta = [];
      if (s.price !== '' && s.price !== null && s.price !== undefined && Number(s.price) > 0) {
        meta.push('<span>' + SB.money(s.price) + '</span>');
      }
      if (Number(s.duration) > 0) meta.push('<span>' + Number(s.duration) + ' min</span>');
      return '<article class="service card" id="' + anchor + '">' +
        '<div class="service__media">' +
        '<img src="' + SB.esc(imgSrc(s.image)) + '" alt="' + SB.esc(s.name) + ' na Sol Bronze & Beleza em Botucatu" loading="lazy" width="900" height="700">' +
        '<span class="service__badge">' + SB.esc(categoryLabel(s.category)) + '</span></div>' +
        '<div class="service__body">' +
        '<h3>' + SB.esc(s.name) + '</h3>' +
        '<p>' + SB.esc(s.description) + '</p>' +
        (meta.length ? '<div class="service__meta">' + meta.join('') + '</div>' : '') +
        '<a class="btn btn--gold" href="' + SB.esc(s.ctaLink || '#agendamentos') + '">' + SB.esc(s.ctaText) + '</a>' +
        '</div></article>';
    }).join('');
  }

  function categoryLabel(cat) {
    return { bronzeamento: 'Bronzeamento', manicure: 'Manicure', pedicure: 'Pedicure' }[cat] || 'Serviço';
  }

  /* ------------------------------------------------------------------
     Produtos / Moda praia
   ------------------------------------------------------------------ */
  var activeCategory = 'all';

  function renderFilters() {
    var cats = SB.sortByOrder(data.categories.filter(function (c) { return c.active; }));
    var html = '<button type="button" class="filter is-active" data-cat="all">Todos</button>';
    html += cats.map(function (c) {
      return '<button type="button" class="filter" data-cat="' + c.id + '">' + SB.esc(c.name) + '</button>';
    }).join('');
    $('#categoryFilters').innerHTML = html;
    $('#categoryFilters').onclick = function (e) {
      var btn = e.target.closest('[data-cat]');
      if (!btn) return;
      activeCategory = btn.dataset.cat;
      $$('.filter').forEach(function (f) { f.classList.toggle('is-active', f === btn); });
      renderProducts();
    };
  }

  function renderProducts() {
    var list = SB.sortByOrder(data.products.filter(function (p) {
      return p.active && (activeCategory === 'all' || p.categoryId === activeCategory);
    }));

    $('#productsEmpty').hidden = list.length > 0;
    $('#productsGrid').innerHTML = list.map(function (p) {
      var img = imgSrc(p.images && p.images[0], 'assets/product-1.svg');
      var sizes = p.sizes || [], colors = p.colors || [];
      var out = Number(p.stock) <= 0;
      return '<article class="product card" data-product="' + p.id + '">' +
        '<div class="product__media">' +
        '<img src="' + SB.esc(img) + '" alt="' + SB.esc(p.name) + ' — moda praia em Botucatu" loading="lazy" width="800" height="1000">' +
        (hasPromo(p) ? '<span class="product__promo">Promoção</span>' : '') +
        '<span class="product__stock' + (out ? ' product__stock--out' : '') + '">' +
        (out ? 'Esgotado' : 'Estoque: ' + Number(p.stock)) + '</span></div>' +
        '<div class="product__body">' +
        '<span class="product__code">' + SB.esc(p.code || '') + ' • ' + SB.esc(categoryName(p.categoryId)) + '</span>' +
        '<h3>' + SB.esc(p.name) + '</h3>' +
        '<p class="product__desc">' + SB.esc(p.description) + '</p>' +
        '<div class="product__prices">' +
        '<span class="product__price">' + SB.money(unitPrice(p)) + '</span>' +
        (hasPromo(p) ? '<span class="product__old">' + SB.money(p.price) + '</span>' : '') +
        '</div>' +
        (sizes.length > 1 ? '<div class="product__options"><span>Tamanho</span><select class="chip--input" data-size>' +
          sizes.map(function (s) { return '<option>' + SB.esc(s) + '</option>'; }).join('') + '</select></div>' : '') +
        (colors.length ? '<div class="product__options"><span>Cores disponíveis</span><div class="chips">' +
          colors.map(function (c) { return '<span class="chip">' + SB.esc(c) + '</span>'; }).join('') + '</div></div>' : '') +
        '<div class="product__actions">' +
        '<button type="button" class="btn btn--gold" data-buy' + (out ? ' disabled' : '') + '>COMPRAR</button>' +
        '<button type="button" class="btn btn--ghost" data-add' + (out ? ' disabled' : '') + '>ADICIONAR AO CARRINHO</button>' +
        '</div></div></article>';
    }).join('');

    $('#productsGrid').onclick = function (e) {
      var card = e.target.closest('[data-product]');
      if (!card) return;
      var buy = e.target.closest('[data-buy]');
      var add = e.target.closest('[data-add]');
      if (!buy && !add) return;
      var p = data.products.filter(function (x) { return x.id === card.dataset.product; })[0];
      if (!p) return;
      var sizeSel = $('[data-size]', card);
      addToCart(p, sizeSel ? sizeSel.value : (p.sizes && p.sizes[0]) || '');
      if (buy) openCart();
    };
  }

  /* ------------------------------------------------------------------
     Galeria + lightbox
   ------------------------------------------------------------------ */
  function renderGallery() {
    var list = SB.sortByOrder(data.gallery);
    $('#galleryGrid').innerHTML = list.map(function (g) {
      return '<figure class="gallery__item" data-img="' + SB.esc(g.image) + '" data-caption="' + SB.esc(g.caption) + '" tabindex="0" role="button">' +
        '<img src="' + SB.esc(imgSrc(g.image)) + '" alt="' + SB.esc(g.caption || 'Resultado de beleza') + ' — Sol Bronze & Beleza Botucatu" loading="lazy" width="900" height="900">' +
        '<figcaption class="gallery__caption">' + SB.esc(g.caption || '') + '</figcaption></figure>';
    }).join('');

    $('#galleryGrid').onclick = function (e) {
      var fig = e.target.closest('.gallery__item');
      if (fig) openLightbox(fig.dataset.img, fig.dataset.caption);
    };
    $('#galleryGrid').onkeydown = function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        var fig = e.target.closest('.gallery__item');
        if (fig) { e.preventDefault(); openLightbox(fig.dataset.img, fig.dataset.caption); }
      }
    };
  }

  function openLightbox(src, caption) {
    $('#lightboxImg').src = src;
    $('#lightboxImg').alt = caption || 'Imagem ampliada';
    $('#lightboxCaption').textContent = caption || '';
    $('#lightbox').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    $('#lightbox').hidden = true;
    document.body.style.overflow = '';
  }

  /* ------------------------------------------------------------------
     Depoimentos
   ------------------------------------------------------------------ */
  function renderTestimonials() {
    var list = SB.sortByOrder(data.testimonials);
    $('#testimonialsEmpty').hidden = list.length > 0;
    $('#testimonialsGrid').innerHTML = list.map(function (t) {
      var avatar = t.avatar
        ? '<img class="testimonial__avatar" src="' + SB.esc(t.avatar) + '" alt="Foto de ' + SB.esc(t.name) + '" loading="lazy">'
        : '<span class="testimonial__avatar">' + SB.esc((t.name || '?').charAt(0).toUpperCase()) + '</span>';
      return '<article class="testimonial card">' +
        '<div class="testimonial__head">' + avatar +
        '<div><div class="testimonial__name">' + SB.esc(t.name) + '</div>' +
        '<div class="testimonial__date">' + SB.esc(t.date || '') + '</div></div></div>' +
        '<div class="stars" aria-label="Nota ' + Number(t.rating || 5) + ' de 5">' + '★'.repeat(Number(t.rating || 5)) + '</div>' +
        '<p class="testimonial__text">“' + SB.esc(t.comment) + '”</p>' +
        '<span class="testimonial__tag">Depoimento cadastrado</span>' +
        '</article>';
    }).join('');
  }

  /* ==================================================================
     CARRINHO DE COMPRAS
     ================================================================== */
  function saveCart() {
    cart = SB.setCart(cart);
    var count = cart.reduce(function (n, i) { return n + i.qty; }, 0);
    $('#cartCount').textContent = count;
  }

  function addToCart(p, size) {
    var key = p.id + '|' + (size || '');
    var found = cart.filter(function (i) { return i.key === key; })[0];
    if (found) {
      found.qty += 1;
    } else {
      cart.push({
        key: key,
        productId: p.id,
        name: p.name,
        code: p.code || '',
        image: imgSrc(p.images && p.images[0], 'assets/product-1.svg'),
        size: size || '',
        price: Number(p.price) || 0,
        promoPrice: Number(p.promoPrice) || 0,
        unit: unitPrice(p),
        qty: 1
      });
    }
    saveCart();
    renderCart();
    toast(p.name + ' adicionado ao carrinho.');
  }

  function cartTotals() {
    var subtotal = 0, promoTotal = 0;
    cart.forEach(function (i) {
      subtotal += i.price * i.qty;
      promoTotal += i.unit * i.qty;
    });
    var discount = Math.max(0, subtotal - promoTotal);
    return { subtotal: subtotal, discount: discount, total: promoTotal };
  }

  function renderCart() {
    var wrap = $('#cartItems');
    $('#cartEmpty').hidden = cart.length > 0;
    $('#checkoutForm').hidden = cart.length === 0;

    wrap.innerHTML = cart.map(function (i) {
      return '<div class="cart-item" data-key="' + SB.esc(i.key) + '">' +
        '<img src="' + SB.esc(i.image) + '" alt="' + SB.esc(i.name) + '">' +
        '<div><h4>' + SB.esc(i.name) + '</h4>' +
        '<p class="cart-item__meta">' + SB.esc(i.code) + (i.size ? ' • Tam: ' + SB.esc(i.size) : '') + '</p>' +
        '<span class="cart-item__price">' + SB.money(i.unit) + '</span>' +
        '<div class="cart-item__qty">' +
        '<button type="button" data-qty="-1" aria-label="Diminuir">−</button>' +
        '<span>' + i.qty + '</span>' +
        '<button type="button" data-qty="1" aria-label="Aumentar">+</button>' +
        '</div></div>' +
        '<div class="cart-item__side">' +
        '<button type="button" class="cart-item__remove" data-remove>Excluir</button>' +
        '<strong class="cart-item__price">' + SB.money(i.unit * i.qty) + '</strong>' +
        '</div></div>';
    }).join('');

    var t = cartTotals();
    $('#cartTotals').innerHTML =
      '<div class="totals__row"><span>Subtotal</span><span>' + SB.money(t.subtotal) + '</span></div>' +
      (t.discount > 0 ? '<div class="totals__row"><span>Desconto</span><span>- ' + SB.money(t.discount) + '</span></div>' : '') +
      '<div class="totals__row totals__row--grand"><span>TOTAL</span><span>' + SB.money(t.total) + '</span></div>';
  }

  function initCart() {
    $('#cartBtn').addEventListener('click', openCart);
    $('#cartOverlay').addEventListener('click', function (e) {
      if (e.target === $('#cartOverlay') || e.target.closest('[data-close="cart"]')) closeCart();
    });

    $('#cartItems').addEventListener('click', function (e) {
      var item = e.target.closest('.cart-item');
      if (!item) return;
      var idx = cart.findIndex(function (i) { return i.key === item.dataset.key; });
      if (idx < 0) return;
      if (e.target.closest('[data-remove]')) {
        cart.splice(idx, 1);
      } else {
        var qtyBtn = e.target.closest('[data-qty]');
        if (!qtyBtn) return;
        cart[idx].qty += Number(qtyBtn.dataset.qty);
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
      }
      saveCart();
      renderCart();
    });

    // Modalidade de entrega
    $$('input[name="delivery"]').forEach(function (r) {
      r.addEventListener('change', function () {
        var isDelivery = r.value === 'delivery' && r.checked;
        $('#addressFields').hidden = !isDelivery;
        $('#deliveryNote').hidden = !isDelivery;
        if (isDelivery) $('#deliveryNote').textContent = data.settings.deliveryNote;
      });
    });

    // Forma de pagamento
    $$('input[name="payment"]').forEach(function (r) {
      r.addEventListener('change', updatePaymentUI);
    });
    updatePaymentUI();

    $('#checkoutForm').addEventListener('submit', submitOrder);
  }

  /* Exibe troco (dinheiro) ou instrução de PIX conforme a escolha */
  function updatePaymentUI() {
    var checked = document.querySelector('input[name="payment"]:checked');
    if (!checked) return;
    var isCash = checked.value === 'Dinheiro';
    $('#changeField').style.display = isCash ? '' : 'none';

    var pixNote = $('#pixNote');
    if (!pixNote) return;
    var isPix = checked.value === 'PIX';
    pixNote.hidden = !isPix;
    if (isPix) {
      var key = (data.settings.company.pixKey || '').trim();
      pixNote.textContent = key
        ? 'Chave PIX: ' + key + ' — o pagamento é combinado e realizado diretamente com a empresa.'
        : 'A chave PIX será informada pela empresa ao confirmar o pedido. Não há cobrança online.';
    }
  }

  function openCart() {
    $('#cartOverlay').hidden = false;
    document.body.style.overflow = 'hidden';
    renderCart();
  }

  function closeCart() {
    $('#cartOverlay').hidden = true;
    document.body.style.overflow = '';
  }

  /* ==================================================================
     PEDIDO, COMPROVANTE E WHATSAPP
     ================================================================== */
  var lastOrder = null;

  function parseMoney(v) {
    if (!v) return 0;
    var n = String(v).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.');
    return Number(n) || 0;
  }

  function submitOrder(e) {
    e.preventDefault();
    var form = e.target;
    if (!form.reportValidity()) return;

    var fd = new FormData(form);
    var delivery = fd.get('delivery');
    var payment = fd.get('payment');
    var t = cartTotals();

    if (delivery === 'delivery') {
      var required = ['street', 'number', 'district', 'customerCity'];
      var missing = required.filter(function (k) { return !String(fd.get(k) || '').trim(); });
      if (missing.length) {
        form.classList.add('is-invalid');
        toast('Preencha o endereço completo para delivery.');
        return;
      }
    }
    form.classList.remove('is-invalid');

    data.settings.orderSeq = (data.settings.orderSeq || 1000) + 1;
    var order = {
      id: SB.uid('od'),
      number: 'PB-' + data.settings.orderSeq,
      createdAt: Date.now(),
      status: 'Aguardando confirmação',
      customer: {
        name: fd.get('customerName'),
        phone: fd.get('customerPhone'),
        city: fd.get('customerCity'),
        street: fd.get('street') || '',
        number: fd.get('number') || '',
        district: fd.get('district') || '',
        complement: fd.get('complement') || ''
      },
      delivery: delivery,
      deliveryNote: delivery === 'delivery' ? data.settings.deliveryNote : '',
      payment: payment,
      changeFor: payment === 'Dinheiro' ? parseMoney(fd.get('changeFor')) : 0,
      items: cart.map(function (i) {
        return { name: i.name, code: i.code, size: i.size, unit: i.unit, qty: i.qty, total: i.unit * i.qty };
      }),
      subtotal: t.subtotal,
      discount: t.discount,
      total: t.total
    };

    data.orders.unshift(order);
    SB.save(data);
    lastOrder = order;
    renderReceipt(order);

    $('#cartOverlay').hidden = true;
    $('#receiptOverlay').hidden = false;
    $('#receiptOverlay').classList.add('overlay--center');
    document.body.style.overflow = 'hidden';
  }

  function addressLine(c) {
    if (!c.street) return '';
    var line = c.street + ', ' + c.number;
    if (c.complement) line += ' – ' + c.complement;
    if (c.district) line += ' – ' + c.district;
    if (c.city) line += ' – ' + c.city;
    return line;
  }

  function renderReceipt(o) {
    var rows = o.items.map(function (i) {
      return '<tr><td>' + SB.esc(i.name) + (i.code ? '<br><small>' + SB.esc(i.code) + '</small>' : '') +
        (i.size ? '<br><small>Tam: ' + SB.esc(i.size) + '</small>' : '') + '</td>' +
        '<td class="num">' + i.qty + '</td>' +
        '<td class="num">' + SB.money(i.unit) + '</td>' +
        '<td class="num">' + SB.money(i.total) + '</td></tr>';
    }).join('');

    $('#receiptDoc').innerHTML =
      '<h1>SOL BRONZE &amp; BELEZA</h1>' +
      '<p class="receipt__sub">Comprovante de pedido</p>' +
      '<div class="receipt__meta">' +
      '<span><strong>Pedido:</strong> ' + SB.esc(o.number) + '</span>' +
      '<span><strong>Data:</strong> ' + SB.formatDateTime(o.createdAt) + '</span></div>' +
      '<p><strong>Cliente:</strong> ' + SB.esc(o.customer.name) + '<br>' +
      '<strong>Telefone:</strong> ' + SB.esc(o.customer.phone) + '</p>' +
      '<table><thead><tr><th>Produto</th><th class="num">Qtd</th><th class="num">Unitário</th><th class="num">Total</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table>' +
      '<div class="receipt__totals">' +
      '<span>Subtotal: ' + SB.money(o.subtotal) + '</span>' +
      (o.discount > 0 ? '<span>Desconto: - ' + SB.money(o.discount) + '</span>' : '') +
      '<span class="grand">TOTAL: ' + SB.money(o.total) + '</span></div>' +
      '<div class="receipt__info">' +
      '<p><strong>Entrega:</strong> ' + (o.delivery === 'delivery' ? 'Delivery' : 'Retirada no estabelecimento') + '</p>' +
      (o.delivery === 'delivery' ? '<p><strong>Endereço:</strong> ' + SB.esc(addressLine(o.customer)) + '</p>' +
        '<p><strong>Taxa de entrega:</strong> ' + SB.esc(o.deliveryNote) + '</p>' : '') +
      '<p><strong>Pagamento:</strong> ' + SB.esc(o.payment) + '</p>' +
      (o.payment === 'PIX' && data.settings.company.pixKey
        ? '<p><strong>Chave PIX:</strong> ' + SB.esc(data.settings.company.pixKey) + '</p>' : '') +
      (o.changeFor > 0 ? '<p><strong>Troco para:</strong> ' + SB.money(o.changeFor) + '</p>' : '') +
      '</div>' +
      '<p class="receipt__note">Documento de pedido — não é nota fiscal nem comprovante de pagamento. ' +
      'O pedido será confirmado pela empresa pelo WhatsApp.</p>';

    $('#btnSendWhats').href = buildOrderWhatsApp(o);
  }

  function buildOrderWhatsApp(o) {
    var c = o.customer;
    var lines = [];
    lines.push('*SOL BRONZE & BELEZA — NOVO PEDIDO*');
    lines.push('Pedido: ' + o.number);
    lines.push('Data: ' + SB.formatDateTime(o.createdAt));
    lines.push('');
    lines.push('*Cliente:* ' + c.name);
    lines.push('*Telefone:* ' + c.phone);
    lines.push('');
    lines.push('*Produtos:*');
    o.items.forEach(function (i, k) {
      lines.push((k + 1) + ') ' + i.name + (i.size ? ' (Tam: ' + i.size + ')' : '') +
        ' — ' + i.qty + ' x ' + SB.money(i.unit) + ' = ' + SB.money(i.total));
    });
    lines.push('');
    lines.push('Subtotal: ' + SB.money(o.subtotal));
    if (o.discount > 0) lines.push('Desconto: -' + SB.money(o.discount));
    lines.push('*Total: ' + SB.money(o.total) + '*');
    lines.push('');
    lines.push('Entrega: ' + (o.delivery === 'delivery' ? 'Delivery' : 'Retirada no estabelecimento'));
    if (o.delivery === 'delivery') {
      lines.push('Endereço: ' + addressLine(c));
      lines.push('Taxa de entrega: ' + o.deliveryNote);
    }
    lines.push('Pagamento: ' + o.payment);
    if (o.payment === 'PIX' && data.settings.company.pixKey) {
      lines.push('Chave PIX: ' + data.settings.company.pixKey);
    }
    if (o.changeFor > 0) lines.push('Troco para: ' + SB.money(o.changeFor));
    return SB.whatsappUrl(data.settings.company.whatsapp, lines.join('\n'));
  }

  function initReceipt() {
    $('#receiptOverlay').addEventListener('click', function (e) {
      if (e.target === $('#receiptOverlay') || e.target.closest('[data-close="receipt"]')) {
        $('#receiptOverlay').hidden = true;
        document.body.style.overflow = '';
        if (lastOrder) {
          cart = [];
          saveCart();
          renderCart();
          $('#checkoutForm').reset();
          $('#addressFields').hidden = true;
          $('#deliveryNote').hidden = true;
          lastOrder = null;
        }
      }
    });
    $('#btnPrint').addEventListener('click', function () { window.print(); });
    $('#btnPdf').addEventListener('click', function () {
      toast('Na janela de impressão, escolha "Salvar como PDF".');
      setTimeout(function () { window.print(); }, 600);
    });
  }

  /* ==================================================================
     AGENDAMENTOS (duas agendas independentes)
     ================================================================== */
  var calendars = {
    bronze: { view: new Date(new Date().getFullYear(), new Date().getMonth(), 1), selected: '' },
    nails: { view: new Date(new Date().getFullYear(), new Date().getMonth(), 1), selected: '' }
  };

  function scheduleOf(kind) { return data.schedule[kind]; }
  function appointmentsOf(kind) { return kind === 'bronze' ? data.appointmentsBronze : data.appointmentsNails; }

  function toMinutes(t) {
    var p = String(t).split(':');
    return Number(p[0]) * 60 + Number(p[1]);
  }

  function fromMinutes(m) {
    return SB.pad(Math.floor(m / 60)) + ':' + SB.pad(m % 60);
  }

  /* Gera os horários livres de um determinado dia */
  function slotsFor(kind, iso) {
    var sched = scheduleOf(kind);
    var d = SB.parseISODate(iso);
    var wd = d.getDay();
    if (sched.workdays.indexOf(wd) < 0) return [];
    var hours = sched.hours[String(wd)];
    if (!hours) return [];
    if ((sched.blockedDates || []).indexOf(iso) >= 0) return [];

    var now = new Date();
    var minStart = now.getTime() + Number(sched.minAdvanceHours || 0) * 3600000;

    var booked = appointmentsOf(kind).filter(function (a) {
      return a.date === iso && a.status !== 'Cancelado';
    }).map(function (a) { return a.time; });

    var blocked = sched.blockedTimes || [];
    var step = Number(sched.slotMinutes) || 60;
    var bs = sched.breakStart ? toMinutes(sched.breakStart) : null;
    var be = sched.breakEnd ? toMinutes(sched.breakEnd) : null;
    var start = toMinutes(hours.open);
    var end = toMinutes(hours.close);
    var slots = [];

    for (var m = start; m < end; m += step) {
      var time = fromMinutes(m);
      if (bs !== null && m < be && m + step > bs) continue;           // intervalo
      if (booked.indexOf(time) >= 0) continue;                        // já reservado
      if (blocked.indexOf(iso + ' ' + time) >= 0 || blocked.indexOf(time) >= 0) continue; // bloqueio
      var slotDate = SB.parseISODate(iso);
      slotDate.setHours(Math.floor(m / 60), m % 60, 0, 0);
      if (slotDate.getTime() < minStart) continue;                    // antecedência mínima
      slots.push(time);
    }
    return slots;
  }

  function dayStatus(kind, iso) {
    var sched = scheduleOf(kind);
    var d = SB.parseISODate(iso);
    if (sched.workdays.indexOf(d.getDay()) < 0) return 'off';
    if (!sched.hours[String(d.getDay())]) return 'off';
    if ((sched.blockedDates || []).indexOf(iso) >= 0) return 'off';
    return slotsFor(kind, iso).length ? 'free' : 'busy';
  }

  function renderCalendar(kind) {
    var cal = calendars[kind];
    var root = $('[data-calendar="' + kind + '"]');
    if (!root) return;
    var months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho',
      'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    $('[data-cal-month]', root).textContent = months[cal.view.getMonth()] + ' ' + cal.view.getFullYear();

    var first = new Date(cal.view.getFullYear(), cal.view.getMonth(), 1);
    var daysInMonth = new Date(cal.view.getFullYear(), cal.view.getMonth() + 1, 0).getDate();
    var today = SB.todayISO();
    var html = '';
    for (var i = 0; i < first.getDay(); i++) html += '<span class="calendar__day is-empty"></span>';

    for (var day = 1; day <= daysInMonth; day++) {
      var iso = cal.view.getFullYear() + '-' + SB.pad(cal.view.getMonth() + 1) + '-' + SB.pad(day);
      var status = dayStatus(kind, iso);
      var disabled = status !== 'free';
      html += '<button type="button" class="calendar__day' +
        (iso === cal.selected ? ' is-selected' : '') +
        (iso === today ? ' is-today' : '') +
        '" data-date="' + iso + '"' + (disabled ? ' disabled' : '') +
        ' title="' + (status === 'free' ? 'Horários disponíveis' : status === 'busy' ? 'Sem horários disponíveis' : 'Dia indisponível') + '"' +
        ' aria-label="' + SB.formatDate(iso) + '">' + day + '</button>';
    }
    $('[data-cal-days]', root).innerHTML = html;
  }

  function bindCalendar(kind) {
    var root = $('[data-calendar="' + kind + '"]');
    root.addEventListener('click', function (e) {
      var nav = e.target.closest('[data-cal-nav]');
      if (nav) {
        calendars[kind].view = new Date(calendars[kind].view.getFullYear(),
          calendars[kind].view.getMonth() + Number(nav.dataset.calNav), 1);
        renderCalendar(kind);
        return;
      }
      var day = e.target.closest('[data-date]');
      if (day && day.dataset.date && !day.disabled) {
        calendars[kind].selected = day.dataset.date;
        renderCalendar(kind);
        fillTimes(kind);
        var dateInput = kind === 'bronze' ? $('#bronzeDate') : $('#nailsDate');
        dateInput.value = day.dataset.date;
      }
    });
  }

  function fillTimes(kind) {
    var select = kind === 'bronze' ? $('#bronzeTime') : $('#nailsTime');
    var iso = calendars[kind].selected || (kind === 'bronze' ? $('#bronzeDate').value : $('#nailsDate').value);
    if (!iso) {
      select.innerHTML = '<option value="">Selecione a data</option>';
      return;
    }
    var slots = slotsFor(kind, iso);
    select.innerHTML = '<option value="">Selecione o horário</option>' +
      slots.map(function (s) { return '<option value="' + s + '">' + s + '</option>'; }).join('');
    if (!slots.length) {
      select.innerHTML = '<option value="">Sem horários nesta data</option>';
    }
  }

  function fillServiceSelects() {
    var bronze = data.services.filter(function (s) { return s.active && s.category === 'bronzeamento'; });
    $('#bronzeService').innerHTML = bronze.map(function (s) {
      return '<option value="' + SB.esc(s.name) + '">' + SB.esc(s.name) + '</option>';
    }).join('') || '<option value="Bronzeamento">Bronzeamento</option>';

    var nails = data.services.filter(function (s) {
      return s.active && (s.category === 'manicure' || s.category === 'pedicure');
    });
    var opts = nails.map(function (s) { return '<option value="' + SB.esc(s.name) + '">' + SB.esc(s.name) + '</option>'; });
    opts.push('<option value="Manicure + Pedicure">Manicure + Pedicure</option>');
    $('#nailsService').innerHTML = opts.join('');

    $('#bronzeType').innerHTML = (data.bronzeTypes || []).map(function (t) {
      return '<option value="' + SB.esc(t.name) + '">' + SB.esc(t.name) + '</option>';
    }).join('') || '<option value="Bronzeamento">Bronzeamento</option>';
  }

  function bindBookingForms() {
    $('#bronzeDate').addEventListener('change', function () {
      calendars.bronze.selected = this.value;
      renderCalendar('bronze');
      fillTimes('bronze');
    });
    $('#nailsDate').addEventListener('change', function () {
      calendars.nails.selected = this.value;
      renderCalendar('nails');
      fillTimes('nails');
    });

    $('#formBronze').addEventListener('submit', function (e) { submitBooking(e, 'bronze'); });
    $('#formNails').addEventListener('submit', function (e) { submitBooking(e, 'nails'); });

    // Abas
    $('#tabBronze').addEventListener('click', function () { switchTab('bronze'); });
    $('#tabNails').addEventListener('click', function () { switchTab('nails'); });
  }

  function switchTab(which) {
    var isBronze = which === 'bronze';
    $('#tabBronze').classList.toggle('is-active', isBronze);
    $('#tabNails').classList.toggle('is-active', !isBronze);
    $('#tabBronze').setAttribute('aria-selected', String(isBronze));
    $('#tabNails').setAttribute('aria-selected', String(!isBronze));
    $('#agendamento-bronze').hidden = !isBronze;
    $('#agendamento-unhas').hidden = isBronze;
    $('#agendamento-bronze').classList.toggle('is-active', isBronze);
    if (isBronze) renderCalendar('bronze'); else renderCalendar('nails');
  }

  function submitBooking(e, kind) {
    e.preventDefault();
    var form = e.target;
    if (!form.reportValidity()) return;
    var fd = new FormData(form);
    var iso = fd.get('date');
    var time = fd.get('time');
    if (!iso || !time) { toast('Escolha a data e o horário desejados.'); return; }

    var sched = scheduleOf(kind);
    if (slotsFor(kind, iso).indexOf(time) < 0) {
      toast('Este horário não está mais disponível. Escolha outro.');
      fillTimes(kind);
      return;
    }

    var appt = {
      id: SB.uid('ap'),
      kind: kind,
      name: fd.get('name'),
      whatsapp: fd.get('whatsapp'),
      service: fd.get('service'),
      bronzeType: fd.get('bronzeType') || '',
      date: iso,
      time: time,
      notes: fd.get('notes') || '',
      status: 'Pendente',
      createdAt: Date.now()
    };

    if (kind === 'bronze') data.appointmentsBronze.unshift(appt);
    else data.appointmentsNails.unshift(appt);
    SB.save(data);

    var lines = [];
    lines.push('*SOL BRONZE & BELEZA — SOLICITAÇÃO DE AGENDAMENTO*');
    lines.push('');
    lines.push('*Cliente:* ' + appt.name);
    lines.push('*WhatsApp:* ' + appt.whatsapp);
    lines.push('*Serviço:* ' + appt.service);
    if (appt.bronzeType) lines.push('*Tipo de bronzeamento:* ' + appt.bronzeType);
    lines.push('*Data:* ' + SB.formatDate(appt.date));
    lines.push('*Horário:* ' + appt.time);
    if (appt.notes) lines.push('*Observações:* ' + appt.notes);
    lines.push('');
    lines.push('Aguardo a confirmação do horário. Obrigada!');

    window.open(SB.whatsappUrl(data.settings.company.whatsapp, lines.join('\n')), '_blank', 'noopener');
    toast('Solicitação enviada! Aguarde a confirmação pelo WhatsApp.');
    form.reset();
    calendars[kind].selected = '';
    fillTimes(kind);
    renderCalendar(kind);
  }

  /* ==================================================================
     INICIALIZAÇÃO
     ================================================================== */
  function initLightbox() {
    $('#lightbox').addEventListener('click', function (e) {
      if (e.target.closest('.lightbox__close') || e.target === $('#lightbox')) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeLightbox();
        if (!$('#cartOverlay').hidden) closeCart();
        if (!$('#receiptOverlay').hidden) $('#receiptOverlay').hidden = true;
      }
    });
  }

  function initStorageSync() {
    /* Atualiza o site quando o painel (ou outra aba) grava novos dados */
    window.addEventListener('storage', function (e) {
      if (e.key !== SB.DATA_KEY && e.key !== null) return;
      data = SB.reload();
      renderChrome();
      renderHero();
      renderServices();
      renderFilters();
      renderProducts();
      renderGallery();
      renderTestimonials();
      fillServiceSelects();
      renderCalendar('bronze');
      renderCalendar('nails');
      fillTimes('bronze');
      fillTimes('nails');
      renderCart();
      saveCart();
    });
  }

  function init() {
    renderChrome();
    initStorageSync();
    initNav();
    renderHero();
    renderServices();
    renderFilters();
    renderProducts();
    renderGallery();
    renderTestimonials();
    saveCart();
    renderCart();
    initCart();
    initReceipt();
    initLightbox();
    fillServiceSelects();
    bindCalendar('bronze');
    bindCalendar('nails');
    bindBookingForms();
    renderCalendar('bronze');
    renderCalendar('nails');
    fillTimes('bronze');
    fillTimes('nails');
    $('#deliveryNote').textContent = data.settings.deliveryNote;
  }

  document.addEventListener('DOMContentLoaded', init);
})();
