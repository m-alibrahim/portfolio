(function(){
  var C=window.LIB,form=document.getElementById('ask');
  function esc(s){return String(s).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
  function vals(){return{company:form.company.value.trim(),sector:form.sector.value.trim(),color:form.color.value,ui:form.ui.value}}
  function build(body,html){
    var v=vals(),m=function(x){return html?'<mark>'+esc(x)+'</mark>':x};
    var out=html?esc(C.tpl):C.tpl;
    return out.replace('{body}',html?esc(body):body).replace('{company}',m(v.company||C.blankCompany)).replace('{sector}',m(v.sector||C.blankSector)).replace('{color}',m(v.color)).replace('{ui}',m(v.ui));
  }
  var pres=[].slice.call(document.querySelectorAll('.prompt'));
  function render(){pres.forEach(function(p){p.innerHTML=build(p.dataset.body,true)});form.querySelector('output').textContent=form.color.value}
  form.addEventListener('input',function(){render();try{localStorage.setItem('lib-ask',JSON.stringify(vals()))}catch(e){}});
  try{var s=JSON.parse(localStorage.getItem('lib-ask')||'null');if(s){form.company.value=s.company||'';form.sector.value=s.sector||'';if(s.color)form.color.value=s.color;if(s.ui)form.ui.value=s.ui}}catch(e){}
  render();
  function copy(text){
    if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(text);
    return new Promise(function(ok,no){var t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{document.execCommand('copy')?ok():no()}catch(e){no(e)}document.body.removeChild(t)});
  }
  document.addEventListener('click',function(ev){
    var b=ev.target.closest('.copy');if(!b)return;
    var li=b.closest('.model'),pre=li.querySelector('.prompt');
    copy(build(pre.dataset.body,false)).then(function(){b.textContent=C.copied;setTimeout(function(){b.textContent=C.copy},1800)})
      .catch(function(){li.querySelector('details').open=true;var r=document.createRange();r.selectNodeContents(pre);var s=getSelection();s.removeAllRanges();s.addRange(r)});
  });
})();
