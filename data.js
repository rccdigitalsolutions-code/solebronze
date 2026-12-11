/*
 * SOL BRONZE & BELEZA — data.js
 * Camada de dados compartilhada entre index.html e admin.html.
 * Persistência: localStorage do navegador + backup JSON.
 * Não utiliza banco de dados externo, Supabase, Firebird ou Python.
 */
(function (global) {
  'use strict';

  var DATA_KEY = 'solbronze_data_v1';
  var CART_KEY = 'solbronze_cart_v1';
  var SESSION_KEY = 'solbronze_admin_session_v1';

  /* ------------------------------------------------------------------ *
   * CREDENCIAIS DO PAINEL (proteção básica de interface — edite aqui)  *
   * ------------------------------------------------------------------ */
  var CREDENTIALS = {
    user: 'solbronze', 
    pass: 'solbronze@2026' 
  };

  /* ------------------------------------------------------------------ *
   * PADRÕES DO SITE                                                     *
   * ------------------------------------------------------------------ */
  function defaults() {
    return {
      version: 1,
      settings: {
        company: {
          name: 'SOL BRONZE & BELEZA',
          legalName: 'Sol Bronze & Beleza',
          logo: '',
          address: 'Rua General Teles, 1585',
          district: 'Centro',
          city: 'Botucatu/SP',
          cep: '18602-120',
          phone: '(14) 99756-7946',
          whatsapp: '5514997567946',
          whatsappMessage: 'Olá! Vim pelo site Sol Bronze & Beleza e gostaria de mais informações.',
          email: '',
          pixKey: '',
          instagram: '',
          facebook: '',
          mapsUrl: 'https://maps.app.goo.gl/MxVcUsXNZ9zFq6749',
          hoursText: 'Segunda a sexta: 09h às 17h30 | Sábado: 09h às 17h | Domingo: a confirmar'
        },
        seo: {
          title: 'Sol Bronze & Beleza | Bronzeamento, Manicure e Moda Praia em Botucatu',
          description: 'Sol Bronze & Beleza em Botucatu/SP: bronzeamento, manicure, pedicure e moda praia. Agende seu horário e confira nossos destaques de praia.',
          keywords: 'Sol Bronze & Beleza, bronzeamento em Botucatu, manicure em Botucatu, pedicure em Botucatu, moda praia em Botucatu, salão de bronzeamento em Botucatu',
          ogImage: 'assets/hero.svg'
        },
        promoBar: {
          enabled: true,
          text: 'Realce sua beleza! Agende seu horário na Sol Bronze & Beleza.',
          link: '#agendamentos'
        },
        rating: {
          score: '5,0',
          count: 3,
          url: 'https://maps.app.goo.gl/MxVcUsXNZ9zFq6749'
        },
        deliveryNote: 'Taxa de entrega a combinar com a empresa.',
        cartTitle: 'DESTAQUES DA MODA PRAIA',
        galleryTitle: 'REALCE SUA BELEZA. SINTA-SE INCRÍVEL.',
        servicesTitle: 'NOSSOS SERVIÇOS',
        testimonialsTitle: 'QUEM CONHECE, RECOMENDA!',
        orderSeq: 1000
      },
      banners: [
        {
          id: 'bn-hero-1',
          title: 'REALCE SUA BELEZA. DESPERTE SEU BRILHO.',
          subtitle: 'Bronzeamento, cuidados com as unhas e moda praia em um só lugar.',
          btn1Text: 'CONHEÇA NOSSOS SERVIÇOS',
          btn1Link: '#servicos',
          btn2Text: 'AGENDE SEU HORÁRIO',
          btn2Link: '#agendamentos',
          image: 'assets/hero.svg',
          active: true,
          order: 0
        }
      ],
      services: [
        {
          id: 'sv-bronze',
          category: 'bronzeamento',
          name: 'BRONZEAMENTO',
          description: 'Realce sua beleza e conquiste o visual que combina com você, com atendimento cuidadoso e personalizado.',
          price: '',
          duration: 60,
          image: 'assets/service-bronze.svg',
          ctaText: 'CONHEÇA E AGENDE',
          ctaLink: '#agendamento-bronze',
          active: true,
          order: 0
        },
        {
          id: 'sv-manicure',
          category: 'manicure',
          name: 'MANICURE',
          description: 'Cuide das suas mãos com atenção aos detalhes, beleza e acabamento impecável.',
          price: '',
          duration: 45,
          image: 'assets/service-manicure.svg',
          ctaText: 'AGENDAR MANICURE',
          ctaLink: '#agendamento-unhas',
          active: true,
          order: 1
        },
        {
          id: 'sv-pedicure',
          category: 'pedicure',
          name: 'PEDICURE',
          description: 'Momentos de cuidado e beleza para seus pés, com conforto e atendimento personalizado.',
          price: '',
          duration: 45,
          image: 'assets/service-pedicure.svg',
          ctaText: 'AGENDAR PEDICURE',
          ctaLink: '#agendamento-unhas',
          active: true,
          order: 2
        }
      ],
      bronzeTypes: [
        { id: 'bt-1', name: 'Bronzeamento' }
      ],
      categories: [
        { id: 'ct-1', name: 'Biquínis', order: 0, active: true },
        { id: 'ct-2', name: 'Maiôs', order: 1, active: true },
        { id: 'ct-3', name: 'Saídas de praia', order: 2, active: true },
        { id: 'ct-4', name: 'Cangas', order: 3, active: true },
        { id: 'ct-5', name: 'Shorts', order: 4, active: true },
        { id: 'ct-6', name: 'Bodies', order: 5, active: true },
        { id: 'ct-7', name: 'Acessórios de praia', order: 6, active: true },
        { id: 'ct-8', name: 'Outros produtos', order: 7, active: true }
      ],
      products: [
        {
          id: 'pr-1', name: 'Biquíni Clássico Dourado', code: 'SB-1001', categoryId: 'ct-1',
          description: 'Biquíni de duas peças com acabamento sofisticado e alças ajustáveis.',
          price: 89.9, promoPrice: '', images: ['assets/product-1.svg'],
          sizes: ['P', 'M', 'G'], colors: ['Dourado', 'Preto'], stock: 10, active: true, featured: true, order: 0
        },
        {
          id: 'pr-2', name: 'Maiô Elegante', code: 'SB-1002', categoryId: 'ct-2',
          description: 'Maiô com modelagem que valoriza a silhueta e proteção solar confortável.',
          price: 129.9, promoPrice: 109.9, images: ['assets/product-2.svg'],
          sizes: ['P', 'M', 'G'], colors: ['Preto'], stock: 6, active: true, featured: true, order: 1
        },
        {
          id: 'pr-3', name: 'Saída de Praia Fluida', code: 'SB-1003', categoryId: 'ct-3',
          description: 'Saída de praia leve, fresca e versátil para o dia inteiro.',
          price: 99.9, promoPrice: '', images: ['assets/product-3.svg'],
          sizes: ['Único'], colors: ['Areia', 'Branco'], stock: 12, active: true, featured: true, order: 2
        },
        {
          id: 'pr-4', name: 'Canga Estampada', code: 'SB-1004', categoryId: 'ct-4',
          description: 'Canga multifuncional com estampa elegante e tecido macio.',
          price: 69.9, promoPrice: '', images: ['assets/product-4.svg'],
          sizes: ['Único'], colors: ['Dourado', 'Areia'], stock: 15, active: true, featured: true, order: 3
        },
        {
          id: 'pr-5', name: 'Shorts de Praia', code: 'SB-1005', categoryId: 'ct-5',
          description: 'Shorts confortável com corte moderno e secagem rápida.',
          price: 79.9, promoPrice: 69.9, images: ['assets/product-5.svg'],
          sizes: ['P', 'M', 'G'], colors: ['Preto'], stock: 8, active: true, featured: false, order: 4
        },
        {
          id: 'pr-6', name: 'Body Praia', code: 'SB-1006', categoryId: 'ct-6',
          body: '', description: 'Body de praia com alças finas e acabamento premium.',
          price: 149.9, promoPrice: '', images: ['assets/product-6.svg'],
          sizes: ['P', 'M'], colors: ['Preto', 'Dourado'], stock: 5, active: true, featured: false, order: 5
        }
      ],
      gallery: [
        { id: 'gl-1', image: 'assets/gallery-1.svg', caption: 'Bronzeamento', category: 'Bronzeamento', order: 0 },
        { id: 'gl-2', image: 'assets/gallery-2.svg', caption: 'Cuidados com as unhas', category: 'Unhas', order: 1 },
        { id: 'gl-3', image: 'assets/gallery-3.svg', caption: 'Manicure', category: 'Manicure', order: 2 },
        { id: 'gl-4', image: 'assets/gallery-4.svg', caption: 'Pedicure', category: 'Pedicure', order: 3 },
        { id: 'gl-5', image: 'assets/gallery-5.svg', caption: 'Moda praia', category: 'Moda praia', order: 4 },
        { id: 'gl-6', image: 'assets/gallery-6.svg', caption: 'Moda praia', category: 'Moda praia', order: 5 }
      ],
      testimonials: [],
      appointmentsBronze: [],
      appointmentsNails: [],
      orders: [],
      schedule: {
        bronze: {
          workdays: [1, 2, 3, 4, 5, 6],
          hours: {
            '0': null,
            '1': { open: '09:00', close: '17:30' },
            '2': { open: '09:00', close: '17:30' },
            '3': { open: '09:00', close: '17:30' },
            '4': { open: '09:00', close: '17:30' },
            '5': { open: '09:00', close: '17:30' },
            '6': { open: '09:00', close: '17:00' }
          },
          slotMinutes: 60,
          breakStart: '12:00',
          breakEnd: '13:00',
          minAdvanceHours: 2,
          blockedDates: [],
          blockedTimes: []
        },
        nails: {
          workdays: [1, 2, 3, 4, 5, 6],
          hours: {
            '0': null,
            '1': { open: '09:00', close: '17:30' },
            '2': { open: '09:00', close: '17:30' },
            '3': { open: '09:00', close: '17:30' },
            '4': { open: '09:00', close: '17:30' },
            '5': { open: '09:00', close: '17:30' },
            '6': { open: '09:00', close: '17:00' }
          },
          slotMinutes: 45,
          breakStart: '12:00',
          breakEnd: '13:00',
          minAdvanceHours: 2,
          blockedDates: [],
          blockedTimes: []
        }
      }
    };
  }

  /* ------------------------------------------------------------------ *
   * PERSISTÊNCIA                                                        *
   * ------------------------------------------------------------------ */
  function deepMerge(base, extra) {
    if (!extra || typeof extra !== 'object') return base;
    Object.keys(extra).forEach(function (k) {
      var v = extra[k];
      if (v && typeof v === 'object' && !Array.isArray(v) &&
          base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
        deepMerge(base[k], v);
      } else if (v !== undefined) {
        base[k] = v;
      }
    });
    return base;
  }

  var cache = null;

  function load() {
    if (cache) return cache;
    var base = defaults();
    try {
      var raw = localStorage.getItem(DATA_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          base = deepMerge(base, parsed);
        }
      }
    } catch (e) {
      console.warn('Sol Bronze: dados locais inválidos, usando padrões.', e);
    }
    cache = base;
    return cache;
  }

  function save(data) {
    cache = data || load();
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(cache));
      return true;
    } catch (e) {
      alert('Não foi possível salvar os dados. O armazenamento do navegador pode estar cheio.');
      return false;
    }
  }

  function replace(data) {
    cache = data;
    return save(data);
  }

  function reset() {
    cache = defaults();
    return save(cache);
  }

  /* Relê o armazenamento (útil quando outra aba alterou os dados) */
  function reload() {
    cache = null;
    return load();
  }

  /* ------------------------------------------------------------------ *
   * CARRINHO (independente dos dados administrativos)                   *
   * ------------------------------------------------------------------ */
  function getCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }

  function setCart(items) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch (e) {}
    return items;
  }

  /* ------------------------------------------------------------------ *
   * SESSÃO DO ADMIN                                                     *
   * ------------------------------------------------------------------ */
  function getSession() {
    try { return localStorage.getItem(SESSION_KEY) === '1'; } catch (e) { return false; }
  }
  function setSession(v) {
    try {
      if (v) localStorage.setItem(SESSION_KEY, '1');
      else localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ *
   * UTILITÁRIOS                                                         *
   * ------------------------------------------------------------------ */
  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function money(value) {
    var n = Number(value) || 0;
    return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function parseISODate(iso) {
    var p = String(iso).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function formatDate(iso) {
    if (!iso) return '';
    var d = parseISODate(iso);
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  function formatDateTime(ts) {
    var d = new Date(ts);
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() +
      ' às ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function whatsappUrl(number, message) {
    var n = String(number || '').replace(/\D/g, '');
    if (n.length <= 11) n = '55' + n;
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(message || '');
  }

  function sortByOrder(list) {
    return (list || []).slice().sort(function (a, b) {
      return (a.order || 0) - (b.order || 0);
    });
  }

  /* Converte arquivo em dataURL (Base64) para uso no JSON/localStorage */
  function fileToDataURL(file, cb) {
    var reader = new FileReader();
    reader.onload = function (e) { cb(null, e.target.result); };
    reader.onerror = function () { cb(new Error('Falha ao ler o arquivo.')); };
    reader.readAsDataURL(file);
  }

  global.SB = {
    DATA_KEY: DATA_KEY,
    CART_KEY: CART_KEY,
    CREDENTIALS: CREDENTIALS,
    defaults: defaults,
    load: load,
    save: save,
    replace: replace,
    reset: reset,
    reload: reload,
    getCart: getCart,
    setCart: setCart,
    getSession: getSession,
    setSession: setSession,
    uid: uid,
    money: money,
    esc: esc,
    pad: pad,
    todayISO: todayISO,
    parseISODate: parseISODate,
    formatDate: formatDate,
    formatDateTime: formatDateTime,
    whatsappUrl: whatsappUrl,
    sortByOrder: sortByOrder,
    fileToDataURL: fileToDataURL
  };
})(window);
