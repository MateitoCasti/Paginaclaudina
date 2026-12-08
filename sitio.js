/* Claudina Pastelera: arma la página pública a partir de datos.js.
   El panel admin (/admin) usa este mismo archivo para la vista previa. */
(function(){
  var TINTS = [['#3A1E19','#F2C9D2'],['#E8D3B9','#6B4423'],['#F6E7A8','#5E4F10'],['#F2C9D2','#7A0F39'],['#E7B7C6','#6E1232'],['#D9E8DC','#2F5A3B']];

  /* Valores por defecto: se usan cuando datos.js todavía no los tiene */
  var DEFAULTS = {
    colores: {
      fondo: '#FBEEF0',       // fondo general
      tarjetas: '#FFFFFF',    // franjas blancas y tarjetas
      texto: '#3A1E19',       // texto principal y franja oscura
      textoSuave: '#5C3B34',  // textos secundarios
      principal: '#A3174E',   // botones, logo, precios
      suave: '#F2C9D2'        // botones suaves y detalles
    },
    textos: {
      menuTortas: 'Tortas', menuComoPedir: 'Cómo pedir', menuEventos: 'Eventos', menuContacto: 'Contacto',
      botonPedido: 'Hacé tu pedido', botonWhatsapp: 'Pedí por WhatsApp', botonVerTortas: 'Ver tortas',
      botonOtroTamano: 'Consultar otro tamaño', botonEventos: 'Contanos tu idea',
      etiquetaWhatsapp: 'WhatsApp', abrirChat: 'Abrir chat', etiquetaInstagram: 'Instagram',
      etiquetaHorarios: 'Retiro y horarios', signoPrecio: '$'
    }
  };

  /* Completa lo que falte sin pisar lo que ya está */
  function completar(s){
    s = s || {};
    ['colores','textos'].forEach(function(k){
      s[k] = s[k] || {};
      Object.keys(DEFAULTS[k]).forEach(function(c){ if(s[k][c]==null || s[k][c]==='') s[k][c]=DEFAULTS[k][c]; });
    });
    return s;
  }

  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function waDigits(s){var d=String(s||'').replace(/\D/g,'');if(!d)return '';if(d.indexOf('54')!==0)d='549'+d.replace(/^0/,'').replace(/^(\d{2,4})15/,'$1');return d;}

  /* ---------- Colores ---------- */
  function hex(c){ return /^#[0-9a-f]{6}$/i.test(c||'') ? c : null; }
  function rgb(c){ c=hex(c)||'#000000'; return [1,3,5].map(function(i){return parseInt(c.substr(i,2),16);}); }
  function toHex(a){ return '#'+a.map(function(v){v=Math.max(0,Math.min(255,Math.round(v)));return (v<16?'0':'')+v.toString(16);}).join(''); }
  function mezcla(a,b,t){ a=rgb(a); b=rgb(b); return toHex(a.map(function(v,i){return v+(b[i]-v)*t;})); }
  function luz(c){ return rgb(c).map(function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);}).reduce(function(s,v,i){return s+v*[0.2126,0.7152,0.0722][i];},0); }
  function contraste(a,b){ var x=luz(a), y=luz(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); }
  function aplicarColores(s){
    var c = completar(s).colores, r = document.documentElement.style;
    var fondo=hex(c.fondo)||DEFAULTS.colores.fondo, tarj=hex(c.tarjetas)||DEFAULTS.colores.tarjetas,
        txt=hex(c.texto)||DEFAULTS.colores.texto, txt2=hex(c.textoSuave)||DEFAULTS.colores.textoSuave,
        pri=hex(c.principal)||DEFAULTS.colores.principal, sua=hex(c.suave)||DEFAULTS.colores.suave;
    r.setProperty('--ground', fondo);
    r.setProperty('--paper', tarj);
    r.setProperty('--ink', txt);
    r.setProperty('--ink2', txt2);
    r.setProperty('--accent', pri);
    r.setProperty('--accent-d', mezcla(pri,'#000000',0.25));
    r.setProperty('--on-accent', contraste(pri,'#FFFFFF') >= contraste(pri,'#111111') ? '#FFFFFF' : '#111111');
    r.setProperty('--blush', sua);
    r.setProperty('--line', mezcla(sua, fondo, 0.45));
    var m = document.querySelector('meta[name="theme-color"]');
    if(!m){ m=document.createElement('meta'); m.name='theme-color'; document.head.appendChild(m); }
    m.content = fondo;
  }

  /* ---------- Fotos ---------- */
  /* Una foto es una foto recién subida (data:) o un archivo de la carpeta fotos/ */
  function imgSrc(s){
    if(typeof s!=='string') return '';
    if(/^data:image\/(webp|jpeg|png);base64,/.test(s)) return s;
    if(/^fotos\/[A-Za-z0-9_-]+\.(webp|jpe?g|png)$/.test(s)) return (window.SITIO_BASE||'')+s;
    return '';
  }
  function pic(src,label,cls,tint){
    tint = tint || ['#F2C9D2','#7A0F39'];
    var u = imgSrc(src);
    if(u) return '<div class="pic has '+cls+'"><img src="'+u+'" alt="'+esc(label)+'" loading="lazy"></div>';
    return '<div class="pic '+cls+'" style="background:'+tint[0]+';color:'+tint[1]+'">Foto: '+esc(label)+'</div>';
  }
  function out(href){return href.charAt(0)==='#'?'':' target="_blank" rel="noopener"';}

  /* ---------- Página ---------- */
  function render(s){
    s = completar(s);
    var T = s.textos;
    var wa=waDigits(s.contacto.whatsapp), waHref = wa ? 'https://wa.me/'+wa : '#contacto', t=out(waHref);
    var ig = String(s.contacto.instagram||'').replace(/^@/,'');
    var signo = String(T.signoPrecio||'').trim();
    var h = '';
    h += '<header class="nav"><div class="wrap"><a class="logo" href="#inicio">'+esc(s.marca)+'</a>'
      + '<nav class="links" aria-label="Secciones"><a href="#tortas">'+esc(T.menuTortas)+'</a><a href="#como-pedir">'+esc(T.menuComoPedir)+'</a><a href="#eventos">'+esc(T.menuEventos)+'</a><a href="#contacto">'+esc(T.menuContacto)+'</a></nav>'
      + '<a class="btn btn-main btn-sm" href="'+waHref+'"'+t+'>'+esc(T.botonPedido)+'</a></div></header>';
    h += '<section id="inicio"><div class="wrap hero"><div class="hero-txt"><p class="eyebrow">'+esc(s.eyebrow)+'</p>'
      + '<h1 class="disp">'+esc(s.hero.titulo)+'</h1><p class="lead">'+esc(s.hero.texto)+'</p>'
      + '<div class="row"><a class="btn btn-main" href="'+waHref+'"'+t+'>'+esc(T.botonWhatsapp)+'</a><a class="btn btn-line" href="#tortas">'+esc(T.botonVerTortas)+'</a></div></div>'
      + '<div class="hero-pics">'+pic(s.hero.foto,'torta principal','big')+pic(s.hero.foto2,'detalle de relleno','sq',['#E8D3B9','#6B4423'])+pic(s.hero.foto3,'Claudina en la cocina','sq',['#3A1E19','#F2C9D2'])+'</div></div></section>';
    h += '<section id="tortas" class="band band-white"><div class="wrap"><div class="sec-head"><div><h2 class="disp">'+esc(s.tortasIntro.titulo)+'</h2><p class="muted">'+esc(s.tortasIntro.texto)+'</p></div>'
      + '<a class="btn btn-line" href="'+waHref+'"'+t+'>'+esc(T.botonOtroTamano)+'</a></div><div class="grid-cakes">';
    s.tortas.forEach(function(x,i){
      var precio = String(x.precio||'').replace(/^\$\s*/,'');
      h += '<article class="cake">'+pic(x.foto,x.nombre,'',TINTS[i%TINTS.length])
        + '<div class="cake-top"><h3>'+esc(x.nombre)+'</h3>'+(precio?'<span class="price">'+(signo?esc(signo)+' ':'')+esc(precio)+'</span>':'')+'</div>'
        + '<p>'+esc(x.desc)+'</p></article>';
    });
    h += '</div></div></section>';
    h += '<section id="como-pedir" class="band"><div class="wrap"><div class="sec-head"><div><h2 class="disp">'+esc(s.pasosTitulo)+'</h2></div></div><div class="cards3">';
    s.pasos.forEach(function(p,i){h+='<div class="card"><span class="step-n">'+(i+1)+'</span><h3>'+esc(p.titulo)+'</h3><p>'+esc(p.texto)+'</p></div>';});
    h += '</div></div></section>';
    h += '<section id="eventos" class="band band-dark"><div class="wrap ev">'+pic(s.eventos.foto,'mesa dulce de evento','',['#5C3B34','#F2C9D2'])
      + '<div class="ev-txt"><h2 class="disp">'+esc(s.eventos.titulo)+'</h2><p>'+esc(s.eventos.texto)+'</p><div><a class="btn btn-soft" href="'+waHref+'"'+t+'>'+esc(T.botonEventos)+'</a></div></div></div></section>';
    h += '<section id="contacto" class="band"><div class="wrap"><div class="sec-head"><div><h2 class="disp">'+esc(s.contacto.titulo)+'</h2></div></div><div class="cards3">'
      + '<div class="card"><span class="c-label">'+esc(T.etiquetaWhatsapp)+'</span><span class="c-val">'+esc(s.contacto.whatsapp)+'</span>'+(wa?'<a href="'+waHref+'"'+t+'>'+esc(T.abrirChat)+'</a>':'')+'</div>'
      + '<div class="card"><span class="c-label">'+esc(T.etiquetaInstagram)+'</span>'+(ig?'<a class="c-val" style="text-decoration:none" href="https://www.instagram.com/'+encodeURIComponent(ig)+'/" target="_blank" rel="noopener">@'+esc(ig)+'</a>':'<span class="c-val">—</span>')+'</div>'
      + '<div class="card"><span class="c-label">'+esc(T.etiquetaHorarios)+'</span><span class="c-val" style="font-size:18px;font-weight:600">'+esc(s.contacto.horarios)+'</span></div></div></div></section>';
    h += '<footer><div class="wrap"><span class="logo" style="font-size:20px">'+esc(s.marca)+'</span><span>'+esc(s.pie)+'</span></div></footer>';
    return h;
  }

  window.Sitio = {render:render, esc:esc, imgSrc:imgSrc, completar:completar, aplicarColores:aplicarColores,
                  contraste:contraste, DEFAULTS:DEFAULTS};

  if(window.DATOS) aplicarColores(window.DATOS);
  var root = document.getElementById('root');
  if(root && root.hasAttribute('data-sitio') && window.DATOS){
    document.title = window.DATOS.nombre || 'Claudina Pastelera';
    root.innerHTML = render(window.DATOS);
    if(location.hash){var el=document.getElementById(location.hash.slice(1));if(el)el.scrollIntoView();}
  }
})();
