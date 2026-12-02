(function(){
  var T=window.I18N||{}, rtl=document.documentElement.dir==='rtl';
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  // top bar background after scrolling
  var bar=document.querySelector('.bar');
  function onScroll(){bar.classList.toggle('on',scrollY>24)}
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  // count the hero numbers up once
  function fmt(el,v){el.textContent=el.dataset.pre+Math.round(v).toLocaleString('en-US')+el.dataset.suf}
  var nums=[].slice.call(document.querySelectorAll('.num'));
  if(!reduce&&nums.length){
    nums.forEach(function(el){fmt(el,0)});
    setTimeout(function(){
      var t0=performance.now(),D=1500;
      (function tick(now){
        var p=Math.min(1,(now-t0)/D),k=1-Math.pow(1-p,3);
        nums.forEach(function(el){fmt(el,+el.dataset.n*k)});
        if(p<1)requestAnimationFrame(tick);
      })(t0);
    },550);
  }

  // work rail: arrow buttons and mouse drag
  var rail=document.querySelector('.rail');
  if(rail){
    [].forEach.call(document.querySelectorAll('.arrows button'),function(b){
      b.addEventListener('click',function(){
        var card=rail.querySelector('.card'),w=card?card.getBoundingClientRect().width+20:400;
        rail.scrollBy({left:(+b.dataset.dir)*w*(rtl?-1:1),behavior:reduce?'auto':'smooth'});
      });
    });
    var down=false,sx=0,sl=0,moved=false;
    rail.addEventListener('pointerdown',function(ev){if(ev.pointerType!=='mouse')return;down=true;moved=false;sx=ev.clientX;sl=rail.scrollLeft});
    addEventListener('pointermove',function(ev){if(!down)return;var dx=ev.clientX-sx;if(Math.abs(dx)>6){moved=true;rail.classList.add('drag')}if(moved)rail.scrollLeft=sl-dx});
    addEventListener('pointerup',function(){if(!down)return;down=false;setTimeout(function(){rail.classList.remove('drag')},0)});
    // a service's example link scrolls the rail to its card
    [].forEach.call(document.querySelectorAll('a.ex'),function(a){
      a.addEventListener('click',function(){var c=document.querySelector(a.getAttribute('href'));if(c)setTimeout(function(){c.scrollIntoView({behavior:reduce?'auto':'smooth',inline:'start',block:'center'})},30)});
    });
  }

  // reading progress, hero parallax
  var prog=document.querySelector('.prog'),hero=document.querySelector('.hero'),tick2=false;
  function frame(){
    tick2=false;
    var h=document.documentElement.scrollHeight-innerHeight;
    if(prog)prog.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')';
    
  }
  addEventListener('scroll',function(){if(!tick2){tick2=true;requestAnimationFrame(frame)}},{passive:true});frame();

  // active nav link
  var links=[].slice.call(document.querySelectorAll('.links a[href^="#"]'));
  if(links.length&&'IntersectionObserver' in window){
    var map={};links.forEach(function(a){var s=document.getElementById(a.getAttribute('href').slice(1));if(s)map[s.id]=a});
    var spy=new IntersectionObserver(function(es){es.forEach(function(en){
      if(en.isIntersecting){links.forEach(function(a){a.classList.remove('on')});if(map[en.target.id])map[en.target.id].classList.add('on')}
    })},{rootMargin:'-45% 0px -50% 0px'});
    Object.keys(map).forEach(function(k){spy.observe(document.getElementById(k))});
  }

  // stages: light up in sequence when they enter the screen
  var stg=document.querySelector('.route');
  if(stg){
    [].forEach.call(stg.children,function(li,i){li.style.setProperty('--i',i)});
    if(reduce||!('IntersectionObserver' in window)){stg.classList.add('in')}
    else{var so=new IntersectionObserver(function(es){if(es[0].isIntersecting){stg.classList.add('in');so.disconnect()}},{threshold:.35});so.observe(stg)}
  }

  // soft light that follows the pointer on cards
  if(matchMedia('(hover:hover)').matches){
    document.addEventListener('pointermove',function(ev){
      var c=ev.target.closest&&ev.target.closest('.svc,.stages li,.card');if(!c)return;
      var r=c.getBoundingClientRect();c.style.setProperty('--mx',(ev.clientX-r.left)+'px');c.style.setProperty('--my',(ev.clientY-r.top)+'px');
    },{passive:true});
  }

  // work rail progress line
  if(rail){
    var bar2=document.createElement('div');bar2.className='railbar';bar2.innerHTML='<i></i>';rail.parentNode.insertBefore(bar2,rail.nextSibling);
    var fill=bar2.firstChild;
    function rp(){var m=rail.scrollWidth-rail.clientWidth;var p=m>0?Math.min(1,Math.abs(rail.scrollLeft)/m):0;var w=Math.max(.18,rail.clientWidth/rail.scrollWidth);fill.style.width=(w*100)+'%';fill.style.transform='translateX('+((rtl?-1:1)*p*(1/w-1)*100)+'%)'}
    rail.addEventListener('scroll',rp,{passive:true});addEventListener('resize',rp);rp();
  }

  // booking
  var box=document.getElementById('booking');
  if(!box)return;
  var st={days:null,date:null,time:null,busy:false,msg:''};
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function t12(t){var p=t.split(':'),h=+p[0],s=h<12?T.am:T.pm;h=h%12||12;return h+':'+p[1]+' '+s}
  function dparts(d){var x=new Date(d+'T00:00:00Z'),o=function(k){return new Intl.DateTimeFormat(T.locale,Object.assign({timeZone:'UTC'},k)).format(x)};
    return{wd:o({weekday:'short'}),day:x.getUTCDate(),mo:o({month:'short'})}}
  function waNote(text){return '<p class="note">'+esc(text)+'</p><p style="margin-top:16px"><a class="btn ghost" href="'+esc(window.WA)+'">WhatsApp</a></p>'}
  function draw(){
    if(st.days===null){box.innerHTML='<p class="note">'+esc(T.loading)+'</p>';return}
    if(st.days===false){box.innerHTML=waNote(T.fail);return}
    if(!st.days.length){box.innerHTML=waNote(T.none);return}
    var keep={};[].forEach.call(box.querySelectorAll('input,textarea'),function(i){keep[i.name]=i.value});
    var day=st.days.filter(function(d){return d.date===st.date})[0]||st.days[0];st.date=day.date;
    if(day.slots.indexOf(st.time)<0)st.time=null;
    var h='<p class="step">'+esc(T.pickDay)+'</p><div class="days">'+st.days.map(function(d){var p=dparts(d.date);
      return '<button type="button" data-date="'+d.date+'" aria-pressed="'+(d.date===st.date)+'"><span>'+esc(p.wd)+'</span><b>'+p.day+'</b><span>'+esc(p.mo)+'</span></button>'}).join('')+'</div>'
      +'<p class="step">'+esc(T.pickTime)+'</p><div class="slots">'+day.slots.map(function(s){
      return '<button type="button" data-time="'+s+'" aria-pressed="'+(s===st.time)+'">'+esc(t12(s))+'</button>'}).join('')+'</div>'
      +'<form novalidate><label>'+esc(T.name)+'<input name="name" autocomplete="name" required maxlength="80"></label>'
      +'<label>'+esc(st.local?(T.emailOpt||T.email):T.email)+'<input name="email" type="email" autocomplete="email"'+(st.local?'':' required')+' maxlength="120" dir="ltr"></label>'
      +'<label>'+esc(T.topic)+'<textarea name="topic" required maxlength="1000" placeholder="'+esc(T.topicPh)+'"></textarea></label>'
      +'<label class="hp" aria-hidden="true">Company<input name="company" tabindex="-1" autocomplete="off"></label>'
      +(st.msg?'<p class="msg" role="alert">'+esc(st.msg)+'</p>':'')
      +'<button class="btn primary" type="submit"'+(st.time&&!st.busy?'':' disabled')+'>'+esc(st.busy?T.sending:(st.local?(T.submitWa||T.submit):T.submit))+'</button></form>';
    box.innerHTML=h;
    [].forEach.call(box.querySelectorAll('input,textarea'),function(i){if(keep[i.name])i.value=keep[i.name]});
  }
  function localDays(){
    var out=[],now=Date.now(),R=3*3600e3,base=new Date(now+R);
    for(var k=0;k<21;k++){
      var d=new Date(Date.UTC(base.getUTCFullYear(),base.getUTCMonth(),base.getUTCDate()+k));
      if(d.getUTCDay()>4)continue;
      var iso=d.toISOString().slice(0,10),slots=[];
      for(var m=600;m<960;m+=30){var t=d.getTime()+m*60e3-R;if(t-now>=7200e3)slots.push(('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2))}
      if(slots.length)out.push({date:iso,slots:slots});
    }
    return out;
  }
  function load(){
    fetch('/api/days',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json()})
      .then(function(j){if(!j||!Array.isArray(j.days))throw 0;st.local=false;st.days=j.days;draw()})
      .catch(function(){st.local=true;st.days=localDays();draw()});
  }
  box.addEventListener('click',function(ev){
    var b=ev.target.closest('button');if(!b)return;
    if(b.dataset.date){st.date=b.dataset.date;st.time=null;st.msg='';draw()}
    else if(b.dataset.time){st.time=b.dataset.time;st.msg='';draw()}
  });
  box.addEventListener('submit',function(ev){
    ev.preventDefault();if(st.busy||!st.time)return;
    var f=ev.target,d={date:st.date,time:st.time,lang:T.lang,name:f.name.value.trim(),email:f.email.value.trim(),topic:f.topic.value.trim(),company:f.company.value};
    if(st.local){
      if(!d.name||!d.topic){st.msg=T.invalid;draw();return}
      var p=dparts(d.date),when=p.wd+' '+p.day+' '+p.mo+'، '+t12(d.time);
      var msg=(T.waReq||'').replace('{name}',d.name).replace('{when}',when).replace('{topic}',d.topic+(d.email?' ('+d.email+')':''));
      var num=String(window.WA||'').split('wa.me/')[1]||'';num=num.split('?')[0];
      var url='https://wa.me/'+num+'?text='+encodeURIComponent(msg);
      window.open(url,'_blank','noopener');
      box.innerHTML='<div class="done"><h3>'+esc(T.doneWa)+'</h3><p>'+esc((T.doneWaP||'').replace('{when}',when))+'</p><p><a class="btn primary" href="'+url+'" target="_blank" rel="noopener">'+esc(T.submitWa)+'</a></p></div>';
      return;
    }
    if(!d.name||!d.topic||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)){st.msg=T.invalid;draw();return}
    st.busy=true;st.msg='';draw();
    fetch('/api/book',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})
      .then(function(r){return r.json().catch(function(){return{}}).then(function(j){return{ok:r.ok,status:r.status,j:j}})})
      .then(function(r){
        st.busy=false;
        if(r.ok&&r.j.ok){box.innerHTML='<div class="done"><h3>'+esc(T.done)+'</h3><p>'+esc(T.doneP.replace('{when}',r.j.when||''))+'</p></div>';return}
        st.msg=r.status===409?T.taken:r.status===400?T.invalid:r.status===429?T.too_many:T.error;
        if(r.status===409){st.time=null;load()}else draw();
      }).catch(function(){st.busy=false;st.msg=T.error;draw()});
  });
  draw();load();
})();
