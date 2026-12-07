'use strict';
document.documentElement.classList.add('js');
const one=(selector,root=document)=>root.querySelector(selector);
const all=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const menu=one('#hauptmenue'), menuButton=one('.menu-toggle');
function setMenu(open){menu.classList.toggle('open',open);menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');}
menuButton.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
menu.addEventListener('click',()=>setMenu(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);menuButton.focus();}});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.mast'))setMenu(false);});
matchMedia('(min-width:901px)').addEventListener('change',()=>setMenu(false));

const galleryRoot=one('.hero-gallery');
if(galleryRoot){
  const buttons=all('.slide-dot',galleryRoot), slides=all('.hero-slide',galleryRoot), switcher=one('.gallery-auto',galleryRoot);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let active=0,stopped=false,pointer=false,visible=true,timer;
  function show(index){active=index;buttons.forEach((b,i)=>{const current=i===index;b.setAttribute('aria-pressed',String(current));slides[i].classList.toggle('active',current);slides[i].setAttribute('aria-hidden',String(!current));});one('.gallery-label',galleryRoot).textContent=buttons[index].dataset.label;}
  function schedule(){clearTimeout(timer);if(!stopped&&!pointer&&visible&&!reduce.matches&&!document.hidden&&!galleryRoot.contains(document.activeElement))timer=setTimeout(()=>{show((active+1)%slides.length);schedule();},6100);}
  function pause(value){stopped=value;switcher.setAttribute('aria-pressed',String(value));switcher.setAttribute('aria-label',value?'Automatischen Bildwechsel starten':'Automatischen Bildwechsel pausieren');one('path',switcher).setAttribute('d',value?'m7 4 12 8-12 8Z':'M8 5v14m8-14v14');schedule();}
  buttons.forEach((b,i)=>b.addEventListener('click',()=>{show(i);pause(true);}));
  switcher.addEventListener('click',()=>pause(!stopped));
  galleryRoot.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){pointer=true;schedule();}});galleryRoot.addEventListener('pointerleave',()=>{pointer=false;schedule();});
  galleryRoot.addEventListener('focusin',schedule);galleryRoot.addEventListener('focusout',()=>setTimeout(schedule,0));document.addEventListener('visibilitychange',schedule);reduce.addEventListener('change',schedule);
  if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;schedule();}).observe(galleryRoot);
  schedule();
}
all('.ribbon-toggle').forEach(b=>b.addEventListener('click',()=>{
  const paused=b.closest('.ribbon').classList.toggle('is-paused');b.setAttribute('aria-pressed',String(paused));b.setAttribute('aria-label',paused?'Laufband fortsetzen':'Laufband pausieren');
  one('path',b).setAttribute('d',paused?'m7 4 12 8-12 8Z':'M8 5v14m8-14v14');
}));
all('[data-service]').forEach(item=>item.addEventListener('toggle',()=>{if(item.open)all('[data-service-photo]').forEach(p=>{p.hidden=p.dataset.servicePhoto!==item.dataset.service;});}));
if('IntersectionObserver' in window){
  const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-seen');reveal.unobserve(e.target);}}),{threshold:.12});
  all('.section-top,.stay-text,.room-rates,.history ol,.plan-lead,.local-facts>div:first-child').forEach(el=>{el.classList.add('reveal-ready');reveal.observe(el);});
  const inline=one('.appointment-form')||one('[data-request=pension]');const floating=one('.floating');
  if(inline){const inlineSlot=inline.parentElement;new IntersectionObserver(es=>{floating.classList.toggle('float-hidden',es.some(e=>e.isIntersecting));},{threshold:.25}).observe(inlineSlot);}
}
const contactDialog=one('.contact-dialog'),requestForm=one('.appointment-form');
if(requestForm&&typeof contactDialog.showModal==='function'){
  const home=requestForm.parentElement, slot=document.createComment('Terminformular');home.insertBefore(slot,requestForm);let opener;
  all('[data-contact]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();if(contactDialog.open)return;setMenu(false);opener=a;one('.dialog-body').append(requestForm);contactDialog.showModal();}));
  one('.close-contact').addEventListener('click',()=>contactDialog.close());
  contactDialog.addEventListener('close',()=>{slot.after(requestForm);opener?.focus({preventScroll:true});});
}
all('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}));
const money=new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:2});
const benefits={'2':[796,347],'3':[1497,599],'4':[1859,800],'5':[2299,990]};
const slider=one('#anteil');
function calc(){const grade=one('[name=grad]:checked').value,pair=benefits[grade],p=Number(slider.value),note=one('[data-calc-note]');one('[data-calc-controls]').hidden=!pair;note.hidden=!!pair;
 if(!pair){note.textContent=grade==='1'?'Bei Pflegegrad 1 gibt es kein reguläres Pflegegeld oder Sachleistungsbudget. Fragen Sie Ihre Pflegekasse nach dem Entlastungsbetrag.':'Sie können bei Ihrer Pflegekasse einen Pflegegrad beantragen. Die offiziellen Anträge finden Sie direkt unter dem Rechner.';return;}
 one('#prozent').textContent=p+' %';one('#sach').textContent=money.format(pair[0]*p/100);one('#geld').textContent=money.format(pair[1]*(100-p)/100);
}
if(slider){slider.addEventListener('input',calc);all('[name=grad]').forEach(x=>x.addEventListener('change',calc));calc();}
one('#kasse')?.addEventListener('change',e=>{one('#kassenlink').href=e.target.value;});
all('[data-request]').forEach(form=>{
  const status=one('.result',form);
  form.addEventListener('input',()=>{status.textContent='';});
  form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;
    if(form.dataset.request==='pension'){status.textContent='Vorschau abgeschlossen. Ihr Zimmerwunsch für '+form.elements.gaeste.value+' Person(en) vom '+localDate(form.elements.anreise.value)+' bis '+localDate(form.elements.abreise.value)+' wurde hier angezeigt. Es wurde keine Anfrage versendet.';}
    else{status.textContent='Vorschau abgeschlossen. Ihre Rückrufanfrage für '+form.elements.standort.value+' ist vollständig. Es wurden keine Daten versendet.';}
  });
});
function localDate(value){return new Date(value+'T12:00:00').toLocaleDateString('de-DE');}
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
const travel=one('#reisedaten'), booking=one('[data-request=pension]');
if(travel&&booking){
  for(const form of [travel,booking]){
    const from=form.elements.anreise,to=form.elements.abreise,today=iso(new Date());from.min=today;
    const sync=()=>{const min=new Date((from.value||today)+'T12:00:00');min.setDate(min.getDate()+1);to.min=iso(min);if(to.value&&to.value<to.min)to.value='';};
    from.addEventListener('input',sync);sync();
  }
  travel.addEventListener('submit',e=>{e.preventDefault();if(!travel.reportValidity())return;
    for(const key of ['anreise','abreise','gaeste']){booking.elements[key].value=travel.elements[key].value;booking.elements[key].dispatchEvent(new Event('input',{bubbles:true}));}
    booking.scrollIntoView({block:'center'});booking.elements.name.focus({preventScroll:true});});
}
const gallery=one('.gallery-dialog'), tiles=all('[data-gallery]');let chosen=0,invoker;
function showImage(index){chosen=(index+tiles.length)%tiles.length;const img=one('img',tiles[chosen]);one('img',gallery).src=img.currentSrc||img.src;one('img',gallery).alt=img.alt;one('figcaption',gallery).textContent=one('span',tiles[chosen]).textContent.trim();}
if(gallery){tiles.forEach((b,i)=>b.addEventListener('click',()=>{invoker=b;showImage(i);gallery.showModal();}));
 all('[data-step]',gallery).forEach(b=>b.addEventListener('click',()=>showImage(chosen+Number(b.dataset.step))));
 one('.close-gallery').addEventListener('click',()=>gallery.close());gallery.addEventListener('close',()=>invoker?.focus({preventScroll:true}));
 gallery.addEventListener('keydown',e=>{if(e.key==='ArrowRight')showImage(chosen+1);if(e.key==='ArrowLeft')showImage(chosen-1);});}
const filters=all('[data-job-filter]');
filters.forEach(b=>b.addEventListener('click',()=>{filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));all('[data-job-location]').forEach(c=>{c.hidden=b.dataset.jobFilter!=='all'&&c.dataset.jobLocation!==b.dataset.jobFilter;});}));
const application=one('[data-demo-form]');
if(application){all('[data-job-choice]').forEach(a=>a.addEventListener('click',()=>{one('#job-choice').value=a.dataset.jobChoice;one('#job-choice').focus();}));
 application.addEventListener('change',()=>{one('[data-demo-status]').textContent='';});application.addEventListener('submit',e=>{e.preventDefault();one('[data-demo-status]').textContent='Deine Kurzbewerbung ist in der Vorschau vollständig. Es wurde keine Bewerbung versendet.';});}

all('[data-care-step]').forEach(button => button.addEventListener('click', () => {
  all('[data-care-step]').forEach(item => {
    const active=item===button;
    item.setAttribute('aria-pressed',String(active));
    document.getElementById(item.getAttribute('aria-controls')).hidden=!active;
  });
}));
one('.scene-label')?.addEventListener('click',()=>{one('#bildnachweise').open=true;});