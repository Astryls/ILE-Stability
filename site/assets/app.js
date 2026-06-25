/* shared chrome + theming + interactions */
(function(){
  var inWiki = /\/wiki\//.test(location.pathname);
  var home = inWiki ? '../index.html' : 'index.html';
  var wikiHome = inWiki ? 'index.html' : 'wiki/index.html';
  var demo = inWiki ? '../index.html#sim' : '#sim';
  var CROWN = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor"><path d="M18 70 L16 40 L34 58 L50 30 L66 58 L84 40 L82 70 Z"/><rect x="15" y="68" width="70" height="12" rx="4"/><circle cx="16" cy="39" r="3.6"/><circle cx="50" cy="28" r="4"/><circle cx="84" cy="39" r="3.6"/></g><path d="M50 26 L45 50 L55 64 L47 80" fill="none" stroke="var(--bg)" stroke-width="5" stroke-linejoin="round"/></svg>';
  var SUN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M19.1 4.9l-1.7 1.7M6.6 17.4l-1.7 1.7"/></svg>';
  var MOON='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.8 6.8 0 0 0 9.8 9.8z"/></svg>';

  var WIKI = [
    ['Core','index.html','Overview'],
    ['Core','stability-score.html','The Stability Score'],
    ['Core','composite-baseline.html','The Composite Baseline'],
    ['Core','role-holders.html','Role Holders & Severity'],
    ['Core','events.html','Events & Detection'],
    ['Outcomes','consequences.html','Consequences'],
    ['Outcomes','schism.html','The Schism'],
    ['Outcomes','vassalage.html','Vassalage'],
    ['Integrations','integrations.html','Integrations Overview'],
    ['Integrations','karma.html','Karma & Reputation'],
    ['Integrations','simple-leadership.html','Simple Leadership'],
    ['Reference','settings.html','Settings Reference']
  ];

  /* ---- theme ---- */
  function curTheme(){return document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light';}
  function setTheme(t){
    document.documentElement.setAttribute('data-theme',t);
    try{localStorage.setItem('fs-theme',t);}catch(e){}
    var b=document.getElementById('themebtn'); if(b) b.innerHTML=(t==='dark'?SUN:MOON);
  }

  /* ---- top nav ---- */
  var navEl = document.getElementById('site-nav');
  if(navEl){
    navEl.className='top';
    navEl.innerHTML=
      '<a href="'+home+'" class="brand">'+CROWN+' Faction Stability</a>'+
      '<div class="links">'+
        '<a href="'+home+'">Home</a>'+
        '<a href="'+wikiHome+'"'+(inWiki?' class="active"':'')+'>Wiki</a>'+
        '<a href="'+demo+'" class="cta">Live Demo</a>'+
        '<button id="themebtn" class="themebtn themewrap" title="Toggle light / dark" aria-label="Toggle theme"></button>'+
      '</div>';
    addEventListener('scroll',function(){navEl.classList.toggle('scrolled',scrollY>20);});
    var tb=document.getElementById('themebtn');
    tb.innerHTML=(curTheme()==='dark'?SUN:MOON);
    tb.onclick=function(){setTheme(curTheme()==='dark'?'light':'dark');};
  }

  /* ---- footer ---- */
  var footEl = document.getElementById('site-footer');
  if(footEl){footEl.className='site';footEl.innerHTML='Ideology Leadership Expanded - Faction Stability &middot; Built for RimWorld 1.6 &middot; <a href="'+wikiHome+'">Wiki</a>';}

  /* ---- wiki sidebar + prev/next ---- */
  var side = document.getElementById('wikiside');
  if(side){
    var cur=(location.pathname.split('/').pop()||'index.html');
    var html='',lastGrp='';
    WIKI.forEach(function(p){ if(p[0]!==lastGrp){html+='<div class="grp">'+p[0]+'</div>';lastGrp=p[0];} html+='<a href="'+p[1]+'"'+(p[1]===cur?' class="active"':'')+'>'+p[2]+'</a>'; });
    side.innerHTML=html;
    var pn=document.getElementById('pagenav');
    if(pn){
      var i=WIKI.findIndex(function(p){return p[1]===cur;}),out='';
      if(i>0) out+='<a href="'+WIKI[i-1][1]+'"><div class="k">Previous</div><div class="v">'+WIKI[i-1][2]+'</div></a>';
      if(i>=0&&i<WIKI.length-1) out+='<a class="next" href="'+WIKI[i+1][1]+'"><div class="k">Next</div><div class="v">'+WIKI[i+1][2]+'</div></a>';
      pn.innerHTML=out;
    }
  }

  /* ---- reveal ---- */
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});

  var BANDS=[[70,'Stable','var(--stable)'],[45,'Uneasy','var(--uneasy)'],[25,'Unrest','var(--unrest)'],[0,'Collapsing','var(--collapsing)']];
  function band(v){for(var i=0;i<BANDS.length;i++){if(v>=BANDS[i][0])return BANDS[i];}return BANDS[3];}

  /* ---- meter ---- */
  var mR=document.getElementById('mRange');
  if(mR){
    var $=function(id){return document.getElementById(id);};
    function meter(){var v=+mR.value,b=band(v);$('mTier').textContent=b[1];$('mTier').style.color=b[2];$('mVal').textContent=v;$('mVal').style.color=b[2];var raid=v>=35?100:Math.round(50+50*(v/35));$('mRaid').textContent=raid+'%';$('mMorale').textContent=v>=70?'Holds the line':v>=45?'Wavering':v>=25?'Flees and defects':'Mass desertion';$('mSchism').textContent=v>=25?'None':v>=15?'Looming':'Likely';}
    mR.addEventListener('input',meter);meter();
  }

  /* ---- strike simulator ---- */
  var simVal=document.getElementById('simVal');
  if(simVal){
    var BAD=[{n:'Assassinate the leader',v:-30},{n:'Execute the leader',v:-24},{n:'Kidnap a leader',v:-18},{n:'Recruit a leader away',v:-16},{n:'Kill a settlement leader',v:-20},{n:'Convert a leader',v:-12}];
    var GOOD=[{n:'A day passes',v:2.5}];
    var s=80,simTier=document.getElementById('simTier'),simMk=document.getElementById('simMk'),simFeed=document.getElementById('simFeed'),simMotes=document.getElementById('simMotes');
    function fmt(v){return (v>0?'+':'')+(Number.isInteger(v)?v:v.toFixed(1));}
    function paint(){var b=band(s);simVal.textContent=Math.round(s);simVal.style.color=b[2];simTier.textContent=b[1];simTier.style.color=b[2];simMk.style.left=s+'%';}
    function outcome(v){if(v<15)return['Schism: the faction tears in two.','var(--collapsing)'];if(v<25)return['Collapse looms. A settlement may submit or be abandoned.','var(--collapsing)'];if(v<35)return['Raiders flee and defect. Their raids arrive weaker.','var(--unrest)'];if(v<45)return['Unrest spreads. Soldiers begin to waver.','var(--unrest)'];if(v<70)return['Cracks show, but the grip holds.','var(--uneasy)'];return['Their leadership stands firm.','var(--stable)'];}
    function strike(d){s=Math.max(0,Math.min(100,s+d.v));paint();var m=document.createElement('div');m.className='mote';m.textContent=fmt(d.v);m.style.color=d.v>0?'var(--stable)':'var(--collapsing)';m.style.left=Math.max(8,Math.min(92,s))+'%';m.style.top='2px';simMotes.appendChild(m);setTimeout(function(){m.remove();},1300);var empty=simFeed.querySelector('.empty');if(empty)empty.remove();var oc=outcome(s),li=document.createElement('li');li.innerHTML='<span><b style="color:'+(d.v>0?'var(--stable)':'var(--text)')+'">'+d.n+'</b><br><span style="color:'+oc[1]+';font-size:12px">'+oc[0]+'</span></span><span class="dd" style="color:'+(d.v>0?'var(--stable)':'var(--collapsing)')+'">'+fmt(d.v)+'</span>';simFeed.insertBefore(li,simFeed.firstChild);while(simFeed.children.length>7)simFeed.removeChild(simFeed.lastChild);}
    function chip(d,cls){var e=document.createElement('div');e.className='deed '+cls;e.innerHTML=d.n+' <span class="dv">'+fmt(d.v)+'</span>';e.onclick=function(){strike(d);};return e;}
    var bg=document.getElementById('badDeeds'),gg=document.getElementById('goodDeeds');
    BAD.forEach(function(d){bg.appendChild(chip(d,'bad'));});GOOD.forEach(function(d){gg.appendChild(chip(d,'good'));});
    document.getElementById('simReset').onclick=function(){s=80;paint();simFeed.innerHTML='<li class="empty">Strike a leader to begin.</li>';};
    paint();
  }
})();
