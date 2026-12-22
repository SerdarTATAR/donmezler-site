(function(){
  var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  // header
  var hdr=$('.hdr');
  function onScroll(){hdr.classList.toggle('solid',window.scrollY>40)}
  onScroll();window.addEventListener('scroll',onScroll,{passive:true});
  var bg=$('.burger'),nav=$('.nav');
  if(bg)bg.addEventListener('click',function(){bg.classList.toggle('x');nav.classList.toggle('on')});
  $$('.nav a').forEach(function(a){a.addEventListener('click',function(){if(bg){bg.classList.remove('x');nav.classList.remove('on')}})});

  // hero words
  $$('.hero h1').forEach(function(h){
    var i=0;
    (function wrap(node){
      Array.prototype.slice.call(node.childNodes).forEach(function(n){
        if(n.nodeType===3){
          var f=document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function(t){
            if(!t)return;
            if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(' '));return}
            var w=document.createElement('span');w.className='w';
            var s=document.createElement('span');s.textContent=t;s.style.animationDelay=(.35+i*.09)+'s';i++;
            w.appendChild(s);f.appendChild(w);
          });
          node.replaceChild(f,n);
        }else if(n.nodeType===1&&n.tagName!=='BR')wrap(n);
      });
    })(h);
  });

  // reveal
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    $$('.rv').forEach(function(el){io.observe(el)});
  }else $$('.rv').forEach(function(el){el.classList.add('in')});

  // card glow
  $$('.card').forEach(function(c){
    c.addEventListener('pointermove',function(e){
      var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%');
      if(!reduce&&e.pointerType==='mouse')c.style.transform='perspective(900px) rotateY('+((x-.5)*7)+'deg) rotateX('+((.5-y)*7)+'deg) translateY(-4px)';
    });
    c.addEventListener('pointerleave',function(){c.style.transform=''});
  });

  // parallax
  var par=$$('[data-par]');
  var heroBg=$('.hero-bg');
  function parallax(){
    var y=window.scrollY,vh=window.innerHeight;
    if(heroBg&&y<vh*1.2)heroBg.style.transform='translateY('+(y*.25)+'px)';
    par.forEach(function(el){
      var r=el.parentNode.getBoundingClientRect();
      if(r.bottom<0||r.top>vh)return;
      var p=(r.top+r.height/2-vh/2)/vh;
      el.style.transform='translateY('+(p*-9)+'%)';
    });
  }
  if(!reduce){window.addEventListener('scroll',parallax,{passive:true});parallax()}

  // frost particles
  var cv=$('#frost');
  if(cv&&!reduce){
    var cx=cv.getContext('2d'),W,H,P=[],dpr=Math.min(2,window.devicePixelRatio||1);
    function rs(){W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
    rs();window.addEventListener('resize',rs);
    var N=W<700?36:70;
    for(var i=0;i<N;i++)P.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2.2+.5,vy:Math.random()*.35+.12,vx:Math.random()*.3-.15,a:Math.random()*.5+.2,ph:Math.random()*6.28});
    (function loop(t){
      cx.clearRect(0,0,W,H);
      P.forEach(function(p){
        p.y+=p.vy;p.x+=p.vx+Math.sin(t/1800+p.ph)*.25;
        if(p.y>H+8){p.y=-8;p.x=Math.random()*W}
        if(p.x<-8)p.x=W+8;if(p.x>W+8)p.x=-8;
        cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.283);cx.fillStyle='rgba(190,240,250,'+p.a+')';cx.shadowColor='rgba(94,224,240,.9)';cx.shadowBlur=p.r*4;cx.fill();
      });
      requestAnimationFrame(loop);
    })(0);
  }

  // route draw
  var rb=$('.rbox');
  if(rb){
    var draws=$$('.rdraw',rb),truck=$('#rtruck'),main=draws[0];
    var lens=draws.map(function(p){var l=p.getTotalLength();p.style.strokeDasharray=l;p.style.strokeDashoffset=l;return l});
    function rt(){
      var r=rb.getBoundingClientRect(),vh=window.innerHeight;
      var p=Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.35)));
      if(reduce)p=1;
      draws.forEach(function(d,i){var q=Math.min(1,Math.max(0,(p-i*.12)/(1-i*.12)));d.style.strokeDashoffset=lens[i]*(1-q)});
      var L=lens[0]*p,pt=main.getPointAtLength(L),pt2=main.getPointAtLength(Math.min(lens[0],L+2));
      var ang=Math.atan2(pt2.y-pt.y,pt2.x-pt.x)*180/Math.PI;
      truck.setAttribute('transform','translate('+pt.x+','+pt.y+') rotate('+ang+')');
      truck.style.opacity=p>.01?1:0;
    }
    window.addEventListener('scroll',rt,{passive:true});window.addEventListener('resize',rt);rt();
  }

  // lightbox
  var lb=$('.lb');
  if(lb){
    $$('.gal a').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();$('img',lb).src=a.getAttribute('href');lb.classList.add('on')})});
    lb.addEventListener('click',function(){lb.classList.remove('on')});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')lb.classList.remove('on')});
  }

  // quote -> whatsapp
  $$('form[data-wa]').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var g=function(n){var el=f.elements[n];return el&&el.value.trim()};
      var L=['Merhaba, nakliye teklifi almak istiyorum.',''];
      if(g('ad'))L.push('Ad Soyad / Firma: '+g('ad'));
      if(g('tel'))L.push('Telefon: '+g('tel'));
      if(g('nereden'))L.push('Yükleme noktası: '+g('nereden'));
      if(g('nereye'))L.push('Teslim noktası: '+g('nereye'));
      if(g('yuk'))L.push('Yük türü: '+g('yuk'));
      if(g('tonaj'))L.push('Tonaj / palet: '+g('tonaj'));
      if(g('tarih'))L.push('Yükleme tarihi: '+g('tarih'));
      if(g('not'))L.push('Not: '+g('not'));
      window.open('https://wa.me/905425145366?text='+encodeURIComponent(L.join('\n')),'_blank');
    });
  });
})();
