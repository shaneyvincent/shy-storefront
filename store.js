'use strict';
const purchase=$('#purchase'), orderForm=$('#purchase-form'), receiptPanel=$('#receipt'), getApp=$('#get-app');
const subject = options=>options.map(item=>item.qty+' × '+item.size).join('  ·  ');
const orderURL=id=>location.origin+'/#receipt/'+id;
const caption=id=>'SHY–'+id.slice(0,8).toUpperCase();
const totalFor=cents=>dollars.format(cents/100);
let mode, snapshot, activeId, requestKey, previousPayload, submitting=false;
const config=document.body.dataset;
const hasRate=shirt.priceCents>0&&config.shipping!==''&&config.cards!=='off';
const us=()=>/^(us|usa|united states|united states of america)$/i.test(orderForm.elements.country.value.trim());
if(hasRate)$('#cart-filled .notice').textContent='US delivery '+(Number(config.shipping)===0?'included':totalFor(Number(config.shipping)))+'. Request a quote for other countries.';
const works = JSON.parse($('#work-data').textContent);
const archive = $('#works'), view = $('#work-detail');
let selectedWork = null;
// New drops can specify released as YYYY-MM-DD. Keep curated order for ties.
const newestFirst=(a,b)=>(b.released||'').localeCompare(a.released||'');
works.sort(newestFirst);
const pizzaDabs=works.filter(w=>w.collection==='pizza-dabs');
const pizzaShirts=pizzaDabs.filter(w=>!w.printable&&!w.artOnly);
const tees = pizzaDabs.filter(w=>w.printable).map(source=>({
  collection:'pizza-dabs',
  id:'tee-'+source.id, source, released:source.released, title:source.title+' Tee', sold:false,price:shirt.priceCents/100
}));
// Display-only artwork stays separate from the order catalog.
const robgeta={id:'robgeta',title:'ROBGETA',collection:'robgeta',shirtArt:'/robgeta/art.svg'};
// Only the two existing Kirboo designs keep their places when sold out.
const kirbooIds=['Closeup-Hug','Closeup-Loop'];
const isKirboo=w=>w.collection==='kirboo'&&kirbooIds.includes(w.id);
const inFront=w=>!['robgeta','venom-stitch'].includes(w.id)&&(!w.sold||isKirboo(w));
const clothing = [robgeta,...kirbooIds.map(id=>works.find(w=>isKirboo(w)&&w.id===id)).filter(Boolean),
  ...works.filter(w=>!isKirboo(w)&&['kirboo','shy'].includes(w.collection))];
const robgetaDialog=$('#robgeta');
const robgetaTrack=$('#robgeta-track');
const slides=Array.from(robgetaTrack.children);
const indicators=slides.map(()=>$('.robgeta-dots').appendChild(document.createElement('span')));
$('#robgeta-tee').append(mockup(robgeta));
let activeSlide=-1;
function syncRobgeta(){
  if(!robgetaTrack.clientWidth)return;
  const index=Math.round(robgetaTrack.scrollLeft/robgetaTrack.clientWidth);
  if(!slides[index]||index===activeSlide)return;
  activeSlide=index;
  indicators.forEach((dot,i)=>dot.classList.toggle('current',i===index));
  const slide=slides[index];
  $('#robgeta-current').textContent=(index+1)+' of '+slides.length+' · '+(slide.alt||slide.getAttribute('aria-label'));
}
function stepRobgeta(delta){
  const next=(activeSlide+delta+slides.length)%slides.length;
  const instant=matchMedia('(prefers-reduced-motion: reduce)').matches||Math.abs(next-activeSlide)>1;
  robgetaTrack.scrollTo({left:next*robgetaTrack.clientWidth,behavior:instant?'instant':'smooth'});
}
robgetaTrack.addEventListener('scroll',syncRobgeta,{passive:true});
$('#robgeta-prev').onclick=()=>stepRobgeta(-1);
$('#robgeta-next').onclick=()=>stepRobgeta(1);
robgetaTrack.addEventListener('click',event=>{
  const box=robgetaTrack.getBoundingClientRect();
  stepRobgeta(event.clientX<box.left+box.width/2?-1:1);
});
robgetaDialog.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
  event.preventDefault();
  stepRobgeta(event.key==='ArrowLeft'?-1:1);
});
function openRobgeta(){
  show(robgetaDialog);
  robgetaTrack.scrollTo({left:0,behavior:'instant'});
  syncRobgeta();
}
robgetaDialog.addEventListener('close',()=>{
  if(/^#(art-pieces|all)\/robgeta$/.test(location.hash))history.replaceState(null,'',location.hash.split('/')[0]);
});
const losNegros = works.filter(w=>w.collection==='los-negros');
const whiteTee=losNegros.find(w=>w.id==='white');
const stockLabel=work=>work.stock==null?'':' · XL · '+work.stock+' left';

const originals = pizzaDabs.filter(w=>w.printable||w.artOnly);
const workPrice = work => work.sold ? 'Sold out' : work.source ? price(1) : work.price ? '$'+work.price : 'Price on request';
const workImage = (work,id) => work.collection==='archive'?'/archive/'+id+'.png':work.teePhoto&&id===work.id?work.teePhoto:work.collection==='los-negros'?'/los-negros/'+id+'.jpg':work.collection==='kirboo' ? '/kirboo/'+id+'.png' : '/paintings/'+id+'.jpg';
function mockup(source){
  const layer=document.createElement('span'),print=new Image();
  layer.className='tee-preview front';
  layer.dataset.color=source.shirtColors?.[0]||'White';
  if(source.shirtMask){
    print.dataset.cutout=source.shirtMask;
    print.style.maskImage=print.style.webkitMaskImage='url(/prints/'+source.shirtMask+'.svg)';
  }
  print.alt='';
  print.loading='lazy';
  if(source===robgeta)layer.classList.add('robgeta-print');
  print.src=source.shirtArt
    ? (source.shirtArt.startsWith('/')?source.shirtArt:'/kirboo/'+source.shirtArt)
    : workImage(source,source.printPhoto||source.id);
  if(source.collection==='shy')layer.classList.add('shy-print');
  if(source.printRatio)print.style.aspectRatio=source.printRatio;
  if(source.printPosition)print.style.objectPosition=source.printPosition;
  layer.append(print);
  return layer;
}
const teeTrack=$('#tee-track'),teeDots=$('#tee-detail .robgeta-dots');
function syncTee(){
  if(!teeTrack.clientWidth)return;
  const index=Math.round(teeTrack.scrollLeft/teeTrack.clientWidth);
  const slide=teeTrack.children[index];
  if(!slide)return;
  [...teeDots.children].forEach((dot,i)=>dot.classList.toggle('current',i===index));
  $('#tee-detail .slide-status').textContent=(index+1)+' of '+teeTrack.children.length+' · '+slide.getAttribute('aria-label');
}
function slideTee(delta){
  const count=teeTrack.children.length,width=teeTrack.clientWidth;
  if(!count||!width)return;
  const index=Math.round(teeTrack.scrollLeft/width),next=(index+count+delta)%count;
  teeTrack.scrollTo({left:next*width,behavior:Math.abs(index-next)>1||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
teeTrack.addEventListener('scroll',syncTee,{passive:true});
teeTrack.onclick=e=>{
  const box=teeTrack.getBoundingClientRect();
  slideTee(e.clientX<box.left+box.width/2?-1:1);
};
$('.slide-prev',view).onclick=()=>slideTee(-1);
$('.slide-next',view).onclick=()=>slideTee(1);
view.addEventListener('keydown',e=>{
  if(!teeTrack.clientWidth||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  slideTee(e.key==='ArrowLeft'?-1:1);
});
function addSlide(content,label){
  const frame=document.createElement('div');
  frame.setAttribute('role','group');
  frame.setAttribute('aria-label',label);
  frame.append(content);
  teeTrack.append(frame);
  teeDots.append(document.createElement('span'));
}
function addPhoto(url,label){
  const image=new Image();
  image.src=url;
  image.alt=label;
  image.draggable=false;
  addSlide(image,label);
}
function fillShirt(work){
  const source=work.source||work;
  if(work.source||work.shirtArt){
    const shirtView=mockup(source);
    addSlide(shirtView,work.title);
    if(work.source && source.shirtPortrait) addPhoto(source.shirtPortrait,source.title+' · black tee on Shaney');
    const print=shirtView.firstElementChild.cloneNode();
    print.alt=source.title+' artwork';
    print.draggable=false;
    print.loading='eager';
    print.className='solo-print';
    addSlide(print,print.alt);
    if(work.source){
      addPhoto(workImage(source,source.id),source.title+' · original');
    }else if(work.gallery){
      for(const {src,label} of work.gallery)addPhoto(src,label);
    }else{
      for(const id of [work.id,work.alternate].filter(Boolean))addPhoto(workImage(work,id),work.title+' · original photo');
    }
    return shirtView;
  }
  addPhoto(workImage(work,work.id),work.title);
  if(work.design){
    addPhoto('/prints/sleasar-art.webp','Lil’ Sleasar · print detail');
    addPhoto(workImage(work,work.design),'Lil’ Sleasar · original Pizza Dabs artwork');
  }
  else addPhoto('/prints/nintegro.webp','NINTEGRO64 artwork detail');
  for(const id of [work.alternate,...(work.extraPhotos||[])].filter(Boolean))addPhoto(workImage(work,id),work.title+' · alternate view');
}
function viewWork(work){
  $('#work-title').textContent = work.title;
  const status=document.createElement('strong');
  status.textContent=workPrice(work)+(work.stock&&!work.sold?' · Only '+work.stock+' left':'');
  status.classList.toggle('low-stock',!!work.stock&&!work.sold);
  status.classList.toggle('unavailable',work.sold);
  $('#work-info').replaceChildren(work.details ? work.details+' · ' : '',status);
  const editions=$('#editions');
  editions.replaceChildren();
  editions.hidden=!originals.includes(work);
  if(!editions.hidden){
    for(const format of (work.id==='BZm092Kh5kT'?['Digital print']:['Digital print','Canvas reproduction'])){
      const choice=document.createElement('button');
      choice.type='button';
      choice.className='text-link';
      choice.textContent=format;
      choice.onclick=()=>{
        view.close();
        startOrder(true,{edition:format,title:work.title+' · '+format});
      };
      editions.append(choice);
    }
  }
  const photo=$('#work-photo'), swap=$('#work-next'), preview=$('#tee-detail');
  const options=$('#tee-options'), link=$('#work-switch'), buy=$('#work-buy');
  const colors=$('#tee-colors');
  colors.replaceChildren();
  colors.hidden=!work.source?.shirtColors;
  let color=work.source?.shirtColors?.[0]||'White';
  const isShirt=!!(work.source||work.shirtArt||work.teePhoto||(work.collection==='los-negros'&&work.alternate));
  teeTrack.replaceChildren();
  teeDots.replaceChildren();
  options.hidden=!work.source;
  preview.hidden=!isShirt;
  photo.hidden=isShirt;
  swap.hidden=isShirt||!work.alternate;
  const shirtPreview=isShirt?fillShirt(work):null;
  const related=work.source||tees.find(t=>t.source===work);
  link.hidden=!related;
  link.textContent=work.source?'View original listing':'View T-shirt';
  link.onclick=()=>{if(related)viewWork(related)};
  if(work.source){

    for(const name of work.source.shirtColors||[]){
      const button=document.createElement('button');
      button.type='button';
      button.setAttribute('aria-pressed',String(color===name));
      const sample=mockup(work.source);
      sample.dataset.color=name;
      button.append(sample,name);
      button.onclick=()=>{
        color=shirtPreview.dataset.color=name;
        teeTrack.scrollTo({left:0,behavior:'instant'});
        syncTee();
        for(const b of colors.children)b.setAttribute('aria-pressed',String(b===button));
      };
      colors.append(button);
    }
    options.replaceChildren();
    for(const size of shirt.sizes){
      const button=document.createElement('button');
      button.type='button';
      button.textContent=size;
      button.setAttribute('aria-pressed','false');
      button.onclick=()=>{
        for(const b of options.children)b.setAttribute('aria-pressed',String(b===button));
        buy.disabled=false;
        buy.textContent='Request shirt';
      };
      options.append(button);
    }
  }else if(!isShirt){
    const photos=[work.id,work.alternate,...(work.extraPhotos||[])].filter(Boolean);
    function display(id){
      photo.src=workImage(work,id);
      photo.alt=work.title+(id===work.id?'':' · alternate view');
      swap.textContent=id===work.id?'Show second photo':'Show first photo';
      if(photos.length>2)swap.textContent='Next photo · '+(photos.indexOf(id)+1)+' of '+photos.length;
      swap.onclick=()=>display(photos[(photos.indexOf(id)+1)%photos.length]);
    }
    display(work.id);
  }
  buy.disabled=!!work.source;
  buy.hidden=work.sold;
  buy.textContent=work.source?'Select size':work.price?'Request purchase':'Request price';
  buy.onclick=work.sold?null:()=>{
    const size=$('[aria-pressed="true"]',options)?.textContent;
    if(work.source&&!size)return;
    view.close();
    startOrder(true,work.source?{...work,size,color,title:work.title+' · '+color+' · '+size}:work);
  };
  show(view);
  if(isShirt){
    teeTrack.scrollTo({left:0,behavior:'instant'});
    syncTee();
  }
}
async function refreshStock(){
  try{
    const res=await fetch('/api/orders?stock=white',{cache:'no-store'});
    if(!res.ok)return;
    const {remaining}=await res.json();
    if(!Number.isInteger(remaining)||whiteTee.stock===remaining)return;
    whiteTee.stock=remaining;
    whiteTee.sold=remaining===0;
    archive.replaceChildren();
    if(!archive.hidden)renderArchive();
    if(view.open&&$('#work-title').textContent===whiteTee.title)viewWork(whiteTee);
  }catch{/* Final stock is checked atomically when requesting the shirt. */}
}
const leadWorks=document.createElement('section');
leadWorks.id='lead-works';
leadWorks.setAttribute('aria-label','SHY shirts');
function showArchive(active){
  archive.hidden=!active;
  if(!active){archive.remove();leadWorks.remove();return;}
  feed.insertBefore(leadWorks,feed.querySelector('.product'));
  // This separate section is always last and never enters the home shuffle.
  feed.append(archive);
  if(!archive.childElementCount)renderArchive();
  refreshStock();
}
function collectionLinks(title,links){
  const nav=document.createElement('nav');
  nav.className='collection-links';
  nav.setAttribute('aria-label',title+' links');
  for(const [label,url] of links){
    const a=document.createElement('a');
    a.href=url;
    a.textContent=label;
    a.target='_blank';
    a.rel='noopener noreferrer';
    nav.append(a);
  }
  archive.append(nav);
}
function makeWorkButton(work){
  const button=document.createElement('button'), img=new Image(), name=document.createElement('strong'), label=document.createElement('span');
  button.type='button';
  button.dataset.collection=work.collection;
  button.dataset.work=work.id;
  button.setAttribute('aria-haspopup','dialog');
  img.loading='lazy';
  img.alt='';
  if(!work.source&&!work.shirtArt)img.src=workImage(work,work.id);
  const thumbnail=document.createElement('span');
  thumbnail.className='work-thumbnail';
  thumbnail.append(work.source||work.shirtArt?mockup(work.source||work):img);
  if(work.sold)thumbnail.append($('#sold-stamp').content.cloneNode(true));
  name.textContent=work.title;
  button.append(thumbnail,name);
  if(work===robgeta){
    button.onclick=()=>{location.hash=feed.dataset.filter+'/robgeta'};
  }else{
    label.textContent=workPrice(work)+(!work.sold?stockLabel(work):"");
    if(work.stock)label.className="low-stock";
    if(work.sold)label.className="unavailable";
    button.append(label);
    button.onclick=()=>{
      if(work.shareImage&&feed.dataset.filter==='art-pieces'){
        history.pushState(null,'','/?piece='+encodeURIComponent(work.id));
      }
      viewWork(work);
    };
  }
  return button;
}
// The SHY row and legacy collections stay in their own places even if stock changes.
// A sold canvas never disables the associated tee.
function catalogSections(){
  const featured=[...kirbooIds.map(id=>works.find(w=>isKirboo(w)&&w.id===id)),robgeta,
    works.find(w=>w.id==='venom-stitch')].filter(Boolean);
  const legacy=new Set(pizzaShirts.map(w=>w.design).filter(Boolean));
  const rest=works.filter(w=>!featured.includes(w)&&!pizzaShirts.includes(w)&&!legacy.has(w.id)&&!losNegros.includes(w));
  const stockOrder=(a,b)=>Number(!!a.sold)-Number(!!b.sold)||newestFirst(a,b);
  return [
    {key:'new',items:[...featured,...rest.filter(w=>!w.sold&&!originals.includes(w))]},
    {key:'tees',items:tees.filter(w=>!w.sold).sort(newestFirst)},
    {key:'prints',title:'Paintings & prints',items:rest.filter(w=>!w.sold&&originals.includes(w))},
    {key:'sold',title:'Sold out',items:[...rest,...tees].filter(w=>w.sold).sort(newestFirst)},
    {key:'ln',title:'Los Negros',items:[...losNegros].sort(stockOrder),links:[
      ['EPK','https://losnegros.github.io/EPK/'],
      ['Bandcamp','https://losnegrosmusic.bandcamp.com/'],
      ['Instagram','https://www.instagram.com/losnegrosmusic/']
    ]},
    {key:'pizza',title:'Pizza Pizza Toys',items:[...originals.filter(w=>legacy.has(w.id)),...pizzaShirts].sort(stockOrder),
      links:[['Instagram','https://www.instagram.com/pizzapizzatoys/']]}
  ];
}
function renderArchive(){
  leadWorks.replaceChildren();
  for(const {key,title,items,links} of catalogSections()){
    if(!items.length&&!links)continue;
    if(title){
      const heading=document.createElement('h2');
      heading.textContent=title;
      archive.append(heading);
      if(links)collectionLinks(title,links);
      else heading.className='standalone-heading';
    }
    const target=key==='new'?leadWorks:archive;
    for(const work of items)target.append(makeWorkButton(work));
  }
}
function updateCheckout(){
  if(selectedWork?.edition){
    $('#terms').textContent=selectedWork.title+'. We’ll confirm the size, finish and total including shipping before payment.';
    $('#submit-order').textContent='Request quote';
    return;
  }
  if(selectedWork===whiteTee){
    $('#terms').textContent='White NINTEGRO64 tee · 1 × XL · $20 plus shipping. Your request sets aside one shirt. We’ll email the shipping cost before payment.';
    $('#submit-order').textContent='Request one XL';
    return;
  }
  if(selectedWork?.source){
    $('#terms').textContent=selectedWork.title+' · '+workPrice(selectedWork)+'. We’ll email you the total including shipping and applicable tax before you pay.';
    $('#submit-order').textContent='Send shirt request';
    return;
  }
  if(selectedWork){
    $('#terms').textContent=selectedWork.title+' · '+workPrice(selectedWork)+(selectedWork.price?'. We’ll confirm availability and shipping by email.':'. We’ll email you the price and shipping cost.')+' Nothing is charged today.';
    $('#submit-order').textContent=selectedWork.price?'Send purchase request':'Request price';
    return;
  }
  const now=!mode&&hasRate&&us();
  const fee=Number(config.shipping);
  $('#terms').textContent=(mode?'Tell us what you’d like made. We’ll email you a quote before any payment.':now?'US shipping '+(fee?totalFor(fee):'included')+'. Review your total and pay securely on Stripe.':'We’ll confirm the total with shipping and applicable tax by email before you pay. Nothing is charged today.')+(config.cards==='test'?' Stripe is in test mode.':'');
  $('#submit-order').textContent=mode?'Request quote':now?'Continue to Stripe':'Send order request';
  $('#order-summary .subtotal span').textContent=now?'Total':'Shirts';
  $('#order-total').textContent=!shirt.priceCents?price(1):totalFor(snapshot.reduce((n,i)=>n+i.qty*shirt.priceCents,0)+(now?fee:0));
}
orderForm.elements.country.oninput=updateCheckout;
// Filter before shuffling so sold pieces never take up Home slots.
for(const work of clothing.filter(inFront)){
  const article=document.createElement('article');
  article.dataset.section='home-only';
  article.dataset.kind='shirt';
  article.dataset.collection=work.collection;
  article.append(makeWorkButton(work));
  $('main').append(article);
}
const feed=$('main');
const gallery=$$('main > [data-kind]').filter(item=>{
  if(item.dataset.sold==='true'||item.dataset.kind==='painting'||['pizza-dabs','los-negros'].includes(item.dataset.collection)){
    item.hidden=true;
    return false;
  }
  return true;
});
const groups=new Map();
for(const item of gallery){
  const kind=item.dataset.kind;
  item.addEventListener("click",event=>{if(feed.dataset.filter==="all"&&!event.target.closest("button"))item.querySelector("button").click()});
  if(!groups.has(kind))groups.set(kind,[]);
  groups.get(kind).push(item);
}
function shuffle(list){
  for(let i=list.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}
// Deal one piece of each kind per round. Keep positions steady when closing a detail.
const mixed=[];
for(const group of groups.values())shuffle(group);
while(mixed.length<gallery.length){
  const round=shuffle([...groups.values()].filter(group=>group.length).map(group=>group.pop()));
  if(round.length>1&&mixed.at(-1)?.dataset.kind===round[0].dataset.kind)round.push(round.shift());
  mixed.push(...round);
}
function linkedPiece(){
  const id=new URLSearchParams(location.search).get('piece');
  return id&&works.find(w=>w.shareImage&&w.id===id);
}
view.addEventListener('close',()=>{
  if(linkedPiece()&&!location.hash)history.replaceState(null,'','/#art-pieces');
});
function route(){
  const piece=!location.hash&&linkedPiece();
  const key=piece?'art-pieces':location.hash.slice(1);
  const [filter,appName]=key.split('/');
  const section=['apps','toys','art-pieces','music'].includes(filter)?filter:'all';
  if(feed.dataset.loaded!==section){
    feed.dataset.loaded=feed.dataset.filter=section;
    feed.setAttribute('aria-label',{'all':'Home','art-pieces':'Art Pieces','apps':'Apps','toys':'Toys','music':'Music'}[section]);
    const items=section==='art-pieces'?[...gallery].sort((a,b)=>newestFirst(a.dataset,b.dataset)):gallery;
    for(const item of section==='all'?mixed:items){
      item.hidden=section!=='all'&&item.dataset.section!==section;
      feed.append(item);
    }
    showArchive(section==='art-pieces');
    feed.scrollLeft=0;
    $('.toys').hidden=section!=='toys';
    syncControls();
  }
  if(piece){
    if(!view.open){
      const card=$('[data-work="'+CSS.escape(piece.id)+'"]',leadWorks)||$('[data-work="'+CSS.escape(piece.id)+'"]',archive);
      card?.scrollIntoView({block:'center'});
      card?.focus({preventScroll:true});
      viewWork(piece);
    }
  }else if(view.open)view.close();
  if(key==='art-pieces/robgeta'||key==='all/robgeta')openRobgeta();
  else if(robgetaDialog.open)robgetaDialog.close();
  renderMusic(section,appName);
  for(const a of $$('.departments a')){
    if(a.hash==='#'+section)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  if(['all','apps'].includes(filter)&&['dropish','playlist-plunderer'].includes(appName)){
    const app=appName==='dropish'?'dropish':'plunderer';
    $('#app-name').textContent=app==='dropish'?'Drop!sh':'Playlist Plunderer';
    for(const panel of $$('[data-info]'))panel.hidden=panel.dataset.info!==app;
    show(getApp);
  }else if(getApp.open)getApp.close();
  if(key.startsWith('receipt/'))getStatus(key.slice(8));
  else if(receiptPanel.open)receiptPanel.close();
}
const controls=$('#carousel-controls');
function syncControls(){
  const home=feed.dataset.filter==='all';
  controls.hidden=!home||feed.scrollWidth<=feed.clientWidth+1;
  if(home)feed.tabIndex=0;
  else feed.removeAttribute('tabindex');
}
function movePiece(direction){
  const end=feed.scrollWidth-feed.clientWidth;
  if(controls.hidden||mixed.length<2)return;
  const step=mixed[1].offsetLeft-mixed[0].offsetLeft;
  const left=feed.scrollLeft;
  const target=direction<0&&left<=1?end:direction>0&&left>=end-1?0:Math.round(left/step+direction)*step;
  feed.scrollTo({left:target,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
$('#previous-piece').onclick=()=>movePiece(-1);
$('#next-piece').onclick=()=>movePiece(1);
feed.addEventListener('keydown',event=>{
  if(event.target!==feed||!['ArrowRight','ArrowLeft'].includes(event.key))return;
  event.preventDefault();
  movePiece(event.key==='ArrowRight'?1:-1);
});
new ResizeObserver(syncControls).observe(feed);
window.addEventListener('hashchange',route);
window.addEventListener('popstate',()=>{if(!location.hash||view.open)route()});
for(const button of $$('[data-app]')){
  button.onclick=()=>{location.hash=feed.dataset.filter+'/'+(button.dataset.app==='dropish'?'dropish':'playlist-plunderer')};
}
getApp.addEventListener('close',()=>{
  if(/^#(apps|all)\//.test(location.hash))history.replaceState(null,'','/#'+feed.dataset.filter);
});
$('.bounce').onclick=()=>{
  const el=$('.bounce span');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  el.getAnimations().forEach(animation=>animation.cancel());
  const h=Math.min(innerHeight*.15,145);
  const frames=[{transform:'none',offset:0}];
  for(const [start,peak,end,lift] of [[0,.25,.5,1],[.5,.64,.78,.38],[.78,.86,.94,.12]]){
    frames.push({transform:'scale(1.06,.92)',offset:start,easing:'cubic-bezier(.22,.58,.64,1)'});
    frames.push({transform:'translateY(-'+h*lift+'px)',offset:peak,easing:'cubic-bezier(.36,0,.78,.42)'});
    frames.push({transform:'scale(1.06,.92)',offset:end});
  }
  el.animate([...frames,{transform:'none',offset:1}],{duration:1250});
};
function startOrder(custom,work=null){
  if(submitting)return;
  if(mode!==custom||selectedWork!==work)orderForm.reset();
  selectedWork=work;
  mode=custom;
  snapshot=custom?[]:shirt.sizes.filter(size=>counts[size]>0).map(size=>({size,qty:counts[size]}));
  if(!custom&&!snapshot.length)return;
  $('#purchase-heading').textContent=custom?'Custom order':'Checkout';
  $('#order-summary').hidden=custom;
  $('#order-items').textContent=shirt.title+' · '+subject(snapshot);
  $('#order-total').textContent=price(snapshot.reduce((sum,item)=>sum+item.qty,0));
  $('#shipping').disabled=$('#shipping').hidden=custom;
  $('#notes-label').textContent=custom?'What would you like made?':'Custom details or notes (optional)';
  orderForm.elements.notes.required=custom;
  orderForm.elements.notes.maxLength=work?.edition?1600-work.title.length-3:1600;
  orderForm.elements.notes.placeholder=custom?'Piece, size, quantity, destination and timing':'';
  if(work?.edition){
    $('#purchase-heading').textContent=work.edition;
    $('#notes-label').textContent='Size, quantity and delivery location';
    orderForm.elements.notes.placeholder='Dimensions and units, quantity, city, postal code and country';
  }else if(work){
    $('#purchase-heading').textContent=work.source?'Checkout':work.price?'Request purchase':'Request price';
    $('#notes-label').textContent='Delivery city, postal code and country';
    orderForm.elements.notes.placeholder='Where would you like this piece shipped?';
  }
  updateCheckout();
  $('#edit-cart').hidden=custom;
  $('.issue',purchase).hidden=true;
  if(cart.open)cart.close();
  show(purchase);
}
$('#custom').onclick=()=>startOrder(true);
$('#checkout').onclick=()=>startOrder(false);
$('#edit-cart').onclick=()=>{purchase.close();show(cart)};
async function send(payload){
  const response=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  const result=await response.json().catch(()=>null);
  if(!response.ok||!result?.id)throw new Error(result?.error||'Could not confirm the order. Please try again.');
  return result;
}
orderForm.onsubmit=async event=>{
  event.preventDefault();
  if(submitting)return;
  const field=orderForm.elements, error=$('.issue',purchase);
  if(mode&&!field.notes.value.trim()){field.notes.focus();return}
  const shipping={};
  for(const key of ['address','unit','city','region','postcode','country'])shipping[key]=mode?'':field[key].value.trim();
  const payload={workId:selectedWork?.id,workSize:selectedWork?.size,workColor:selectedWork?.color,category:mode?'Custom':'Tee',items:snapshot,shipping,notes:(selectedWork?.edition?selectedWork.title+' · ':'')+field.notes.value.trim(),email:field.email.value.trim(),name:field.namedItem('name').value.trim(),fax:field.fax.value};
  const json=JSON.stringify(payload);
  if(previousPayload!==json){requestKey=crypto.randomUUID(); previousPayload=json}
  const submit=$('#submit-order'), text=submit.textContent;
  submitting=true; submit.disabled=true;submit.textContent='Sending…';error.hidden=true;
  try{
    const row=await send({...payload,requestId:requestKey});
    if(selectedWork===whiteTee)refreshStock();
    if(!mode&&row.canPay){
      try{sessionStorage.setItem('shy-pay-'+row.id,'1')}catch{}
    }else if(!mode){
      counts=loadCart();
      for(const item of snapshot)counts[item.size]=Math.max(0,counts[item.size]-item.qty);
      try{localStorage.setItem(cartKey,JSON.stringify(counts))}catch{}
      drawCart();
    }
    requestKey=previousPayload=null;
    orderForm.reset();
    purchase.close();
    history.replaceState(null,'','#receipt/'+row.id);
    renderReceipt(row);
    if(row.canPay)await pay();
  }catch(e){
    if(selectedWork===whiteTee)refreshStock();
    error.textContent=e instanceof TypeError?'Connection interrupted. Retry to confirm this order.':e.message;
    error.hidden=false;
  }finally{
    submit.textContent=text;submit.disabled=false;submitting=false;
  }
};
async function pay(){
  const button=$('#invoice'),id=activeId;
  button.disabled=true;
  try{
    const data=await send({action:'pay',id});
    if(!receiptPanel.open||activeId!==id)return;
    if(data.url&&new URL(data.url).origin==='https://checkout.stripe.com'){location.assign(data.url);return}
    renderReceipt(data);
  }catch{if(id===activeId)$('#confirmation').textContent='Couldn’t open Stripe. Refresh your order before trying again.'}
  finally{button.disabled=false}
}
$('#invoice').onclick=pay;
function renderReceipt(row){
  if(['Paid','In production','Shipped','Completed'].includes(row.status)){
    try{
      if(sessionStorage.getItem('shy-pay-'+row.id)){
        counts=loadCart();
        for(const item of row.items)counts[item.size]=Math.max(0,counts[item.size]-item.qty);
        localStorage.setItem(cartKey,JSON.stringify(counts));
        sessionStorage.removeItem('shy-pay-'+row.id);
        drawCart();
      }
    }catch{}
  }
  activeId=row.id;
  $('#receipt-title').textContent=(row.category==='Custom'?'Custom request':'Order')+' · '+(row.status==='Invoiced'?'ready for payment':row.status.toLowerCase());
  $('#confirmation').textContent=({
    Received:'We’ll review your '+(row.category==='Custom'?'request':'order')+' and follow up by email. No payment has been taken.',
    Invoiced:row.canPay?'Your total includes delivery and applicable tax. '+(config.cards==='test'?'Test payments only.':'Pay securely through Stripe.'):'Card payments are unavailable. Please check back later.',
    Paid:row.category==='Artwork'&&!row.items[0].size?'Payment confirmed. We’ll prepare your piece for shipping.':'Payment confirmed. Your order is waiting for production.',
    'In production':row.category==='Artwork'&&!row.items[0].size?'Your piece is being packed.':'Your piece is being made.',Shipped:'Your order is on its way.',Completed:'Your order is complete.',Cancelled:'This order was cancelled.'
  })[row.status];
  $('#receipt-number').textContent=caption(row.id);
  $('#receipt-items').textContent=row.category==='Artwork'?row.items[0].title:row.items.length?shirt.title+' · '+subject(row.items):'Custom piece';
  $('#receipt-price').textContent=row.invoiceCents?'Total '+totalFor(row.invoiceCents):row.subtotalCents?(row.items[0]?.workId==='white'?'Shirt price ':row.category==='Artwork'&&!row.items[0].size?'Artwork price ':'Estimated subtotal ')+totalFor(row.subtotalCents):'Quote pending';
  $('#receipt-tracking').textContent=row.tracking?'Tracking · '+row.tracking:'';
  $('#invoice').hidden=!row.canPay;
  $('#invoice').textContent=config.cards==='test'?'Test Stripe Checkout':'Pay by card';
  $('#copy-receipt').textContent='Copy order link';
  $('#receipt-info').hidden=false;
  show(receiptPanel);
}
async function getStatus(id){
  activeId=id;
  $('#receipt-title').textContent='Order status';
  $('#receipt-info').hidden=true;
  $('#confirmation').textContent='Looking up your order…';
  show(receiptPanel);
  try{
    const result=await send({action:'receipt',id});
    if(receiptPanel.open&&activeId===id)renderReceipt(result);
  }catch{
    $('#confirmation').textContent='Couldn’t load the order. Check your private link and try again.';
  }
}
$('#copy-receipt').onclick=async()=>{
  try{await navigator.clipboard.writeText(orderURL(activeId));$('#copy-receipt').textContent='Link copied'}
  catch{window.prompt('Copy this private link',orderURL(activeId))}
};
$('#check-order').onclick=()=>getStatus(activeId);
receiptPanel.addEventListener('close',()=>{if(location.hash.startsWith('#receipt/'))history.replaceState(null,'','/#all');route()});
route();
