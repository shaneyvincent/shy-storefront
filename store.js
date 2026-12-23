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
const robgeta={id:'robgeta',title:'ROBGETA',sold:true,restockable:true,collection:'robgeta',shirtArt:'/robgeta/art.webp'};
// Only the two existing Kirboo designs keep their places when sold out.
const kirbooIds=['Closeup-Hug','Closeup-Loop'];
const isKirboo=w=>w.collection==='kirboo'&&kirbooIds.includes(w.id);
const inFront=w=>isKirboo(w)&&w.id==='Closeup-Hug';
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
const canvases=originals.filter(w=>!w.digitalPreview&&w.id!=='BZm092Kh5kT');
// A print is quoted independently. Never pass the original's SKU or price to checkout.
const prints=originals.map(w=>({
  id:'print-'+w.id,title:w.title,details:'Art print',edition:'Reproduction',
  original:w,sold:false,price:null,collection:w.collection
}));
const unavailableText = work => work.restockable ? 'Out of stock' : 'Sold out';
// Prices are retail cents. Shipping and tax enter the final quote separately.
const printShop=JSON.parse($('#reproduction-data').textContent);
const formats=printShop.groups;
const stickFormat=formats.find(g=>g.label==='Stickables');
const stickerProducts=[...prints.map(p=>p.original),...printShop.extras].map(original=>({
  id:'sticker-'+original.id,original,sticker:true,title:original.title.replace(/ Digital Print$/i,''),
  collection:'stickables',sold:false
}));
let browseFormat=formats[0], printablesOpen=false;
let stickerStyle=stickFormat.types[0];
const formatOf=work=>work.sticker?stickFormat:browseFormat===stickFormat?formats[0]:browseFormat;
const basePrice=group=>group===stickFormat?Math.min(...Object.values(stickerStyle.sizes)):Math.min(...group.types.flatMap(t=>Object.values(t.sizes)));
function chooser(label,entries,initial){
  const field=document.createElement('label'),select=document.createElement('select');
  field.append(label,select);
  select.setAttribute('aria-label',label);
  for(const entry of entries)select.add(new Option(entry));
  if(entries.includes(initial))select.value=initial;
  return {field,select};
}
function printOptions(work,node,info,onChange){
  let group=formatOf(work);
  const isExtra=work.sticker&&printShop.extras.includes(work.original);
  const type=chooser('Print type',(isExtra?[stickFormat]:formats).map(g=>g.label),group.label);
  const finish=chooser('Finish',[]),size=chooser('Size in inches',[]),quantity=chooser('Quantity',Array.from({length:99},(_,i)=>String(i+1)));
  const guidance=document.createElement('p'),note=document.createElement('p');
  guidance.className='finish-help';
  note.textContent='Shipping and applicable tax are quoted separately.';
  node.append(type.field,finish.field,size.field,quantity.field,guidance,note);
  info.replaceChildren();
  info.setAttribute('aria-live','polite');
  const replace=(control,values,initial)=>{
    control.replaceChildren(...values.map(v=>new Option(v)));
    if(values.includes(initial))control.value=initial;
  };
  function price(){
    const style=group.types[finish.select.selectedIndex];
    const inches=size.select.value,qty=Number(quantity.select.value),unit=style.sizes[inches];
    const sticker=group===stickFormat,amount=totalFor(sticker?Math.round(style.costs[inches]*qty*120/100):qty*unit);
    info.textContent=sticker?amount+' · '+(qty===1?'Single':qty+' of one design'):qty===1?amount:amount+' · '+totalFor(unit)+' each';
    const edition=group.label+' · '+style.label+' · '+inches+'″';
    $('#work-buy').textContent=(sticker?'Request stickers':'Request print')+' · '+amount;
    const hint={
      'Die-cut vinyl':'White vinyl cut to the outline of the design.',
      'Kiss-cut vinyl':'Peel the vinyl design off a square backing.',
      'Sticker sheet':'Multiple stickers on one sheet. Quantity counts sheets.',
      'Bumper sticker':'A wide, horizontal sticker.'
    };
    guidance.textContent=sticker?hint[style.label]+' US delivery only.':group.label==='Peel & stick'?'Removable wall art. For small stickers choose Stickables.':'';
    guidance.hidden=!guidance.textContent;
    onChange({edition,pricedPrint:true,title:work.title+' · '+edition+' × '+qty+' · '+amount,
      reproduction:{design:work.original.id,material:group.label,finish:style.label,inches,quantity:qty}});
  }
  function sizes(){
    const v=group.types[finish.select.selectedIndex],keys=Object.keys(v.sizes);
    replace(size.select,keys,size.select.value||(group===stickFormat?'3×3':'8×10'));
    price();
  }
  function options(){
    group=formats.find(g=>g.label===type.select.value);
    const keepQty=quantity.select.value;
    const numbers=Array.from({length:99},(_,i)=>i+1);
    const packs=group===stickFormat;
    const choices=packs?[1,5,10,...numbers.filter(n=>![1,5,10].includes(n))]:numbers;
    quantity.select.replaceChildren(...choices.map(n=>new Option(packs&&n===1?'Single':packs&&(n===5||n===10)?'Pack of '+n:String(n),String(n))));
    quantity.select.value=keepQty;
    replace(finish.select,group.types.map(v=>v.label),packs?stickerStyle.label:finish.select.value);
    finish.field.hidden=group.types.length===1;
    sizes();
  }
  type.select.onchange=options;
  finish.select.onchange=sizes;
  size.select.onchange=quantity.select.onchange=price;
  options();
}
function formatMenu(){
  const heading=archive.querySelector('#art-prints');
  const paper=document.createElement('button'),stickers=document.createElement('button');
  paper.type=stickers.type='button';
  paper.textContent='Printables';
  stickers.textContent='Stickables';
  heading.replaceChildren(paper,stickers);
  const toolbar=document.createElement('div');
  toolbar.id='print-menu';
  const media=document.createElement('select');
  media.setAttribute('aria-label','Print type');
  media.id='print-medium';
  paper.setAttribute('aria-controls',media.id);
  for(const group of formats)if(group!==stickFormat)media.add(new Option(group.label));
  const cuts=document.createElement('select');
  cuts.id='sticker-type';
  cuts.setAttribute('aria-label','Sticker type');
  stickers.setAttribute('aria-controls',cuts.id);
  const labels={'Die-cut vinyl':'Die-cut','Kiss-cut vinyl':'Kiss-cut','Bumper sticker':'Bumper stickers','Sticker sheet':'Sticker sheets'};
  for(const {label} of stickFormat.types)cuts.add(new Option(labels[label]||label,label));
  cuts.onchange=()=>{
    stickerStyle=stickFormat.types[cuts.selectedIndex];
    update();
  };
  toolbar.append(media,cuts);
  function update(){
    const isSticker=browseFormat===stickFormat;
    toolbar.hidden=!printablesOpen;
    media.hidden=isSticker||!printablesOpen;
    cuts.hidden=!printablesOpen||!isSticker;
    cuts.value=stickerStyle.label;
    if(!isSticker)media.value=browseFormat.label;
    paper.setAttribute('aria-expanded',String(!media.hidden));
    stickers.setAttribute('aria-expanded',String(!cuts.hidden));
    for(const card of archive.querySelectorAll('[data-repro]'))card.remove();
    if(!printablesOpen)return;
    const cards=(isSticker?stickerProducts:prints).map(item=>{
      const card=makeWorkButton(item);
      card.dataset.repro='true';
      return card;
    });
    toolbar.after(...cards);
  }
  toolbar.refresh=update;
  paper.onclick=()=>{location.hash='art-pieces/prints'};
  stickers.onclick=()=>{location.hash='art-pieces/stickables'};
  media.onchange=()=>setMenu(formats.find(group=>group.label===media.value));
  archive.append(toolbar);
  update();
}
function setMenu(group,open=true){
  if(browseFormat===group&&printablesOpen===open)return;
  printablesOpen=open;
  browseFormat=group;
  archive.querySelector('#print-menu')?.refresh();
}
const workPrice = work => work.original ? 'From '+totalFor(basePrice(formatOf(work))) : work.sold ? unavailableText(work) : work.source ? price(1,work.size) : work.price ? '$'+work.price : 'Price on request';
const workImage = (work,id) => work.original?workImage(work.original,work.original.id):work.digitalPreview?work.digitalPreview:work.cover&&id===work.id?work.cover:work.collection==='archive'?'/archive/'+id+'.png':work.teePhoto&&id===work.id?work.teePhoto:work.collection==='los-negros'?'/los-negros/'+id+'.jpg':work.collection==='kirboo' ? '/kirboo/'+id+'.png' : '/paintings/'+id+'.jpg';
function mockup(source){
  const layer=document.createElement('span'),print=new Image();
  layer.className='tee-preview';
  // The fabric varies by design. The print and its gallery keep the same orientation.
  const name=/^[a-zA-Z0-9_-]+$/.test(source.id)?source.id:'Closeup-Hug';
  layer.style.setProperty('--light-tee','url("/garments/'+name+'-white.webp")');
  if(source.shirtColors?.includes('Black')){
    layer.style.setProperty('--dark-tee','url("/garments/'+name+'-black.webp")');
  }
  layer.dataset.color=source.shirtColors?.[0]||'White';
  if(source.shirtMask){
    print.dataset.cutout=source.shirtMask;
    print.style.maskImage=print.style.webkitMaskImage='url(/prints/'+source.shirtMask+'.svg)';
  }
  print.alt='';
  print.loading='lazy';
  if(source===robgeta)layer.classList.add('robgeta-print');
  const artwork=source.shirtArt
    ? (source.shirtArt.startsWith('/')?source.shirtArt:'/kirboo/'+source.shirtArt)
    : workImage(source,source.printPhoto||source.id);
  print.dataset.artwork=artwork;
  print.src=/^\/(kirboo|paintings|robgeta)\//.test(artwork)
    ? '/mockups/'+artwork.split('/').pop().split('.')[0]+'.webp' : artwork;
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
  if(work.teePhoto&&work.shirtArt&&!work.source){
    addPhoto(work.teePhoto,work.title);
    addPhoto(work.shirtArt,work.title+' artwork');
    for(const {src,label} of work.gallery||[])addPhoto(src,label);
    return;
  }
  if(work.source||work.shirtArt){
    const shirtView=mockup(source);
    addSlide(shirtView,work.title);
    if(work.source && source.shirtPortrait) addPhoto(source.shirtPortrait,source.title+' · black tee on Shaney');
    const print=shirtView.firstElementChild.cloneNode();
    print.src=print.dataset.artwork;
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
  if(work.gallery){
    for(const {src,label} of work.gallery)addPhoto(src,label);
    return;
  }
  if(work.design){
    addPhoto('/prints/sleasar-art.webp','Lil’ Sleasar · print detail');
    addPhoto(workImage(work,work.design),'Lil’ Sleasar · original Pizza Dabs artwork');
  }
  else addPhoto('/prints/nintegro.webp','NINTEGRO64 artwork detail');
  for(const id of [work.alternate,...(work.extraPhotos||[])].filter(Boolean))addPhoto(workImage(work,id),work.title+' · alternate view');
}
// A Story can open on a sticker or a print. Keep the matching wearable one tap away.
const shirtForSticker = new Map([
  ['shy-king-kirboo','shy-king-kirboo'], ['king-kirboo','king-kirboo'],
  ['robgeta','robgeta'], ['stitch-x-venom','stitch-x-venom'],
  ['lil-sleasar','lil-sleasar-tee'], ['nintegro','los-negros-white-tee']
]);
function viewWork(work){
  view.dataset.piece=work.id;
  const title=$('#work-title');
  title.textContent=work.title;
  if(work.sold){
    const note=document.createElement('small');
    note.className='stock-note';
    note.textContent=unavailableText(work);
    title.append(note);
  }
  const status=document.createElement('strong');
  status.textContent=workPrice(work)+(work.stock&&!work.sold?' · Only '+work.stock+' left':'');
  status.classList.toggle('low-stock',!!work.stock&&!work.sold);
  status.classList.toggle('unavailable',work.sold);
  $('#work-info').replaceChildren(...(work.sold?[work.details||'']:[work.details ? work.details+' · ' : '',status]));
  const editions=$('#editions');
  editions.replaceChildren();
  editions.hidden=!work.original&&!originals.includes(work);
  view.classList.toggle('reproduction',!!work.original);
  let printRequest;
  if(work.original){
    printOptions(work,editions,$('#work-info'),order=>{printRequest=order});
  }else if(!editions.hidden){
    for(const [text,list] of [['Order a print',prints],['Order stickers',stickerProducts]]){
      const choice=document.createElement('button');
      choice.type='button';choice.className='text-link';choice.textContent=text;
      choice.onclick=()=>viewWork(list.find(item=>item.original===work));
      editions.append(choice);
    }
  }
  const photo=$('#work-photo'), swap=$('#work-next'), preview=$('#tee-detail');
  const options=$('#tee-options'), link=$('#work-switch'), buy=$('#work-buy');
  const colors=$('#tee-colors');
  colors.replaceChildren();
  colors.hidden=!work.source?.shirtColors;
  let color=work.source?.shirtColors?.[0]||'White';
  const isShirt=!!((work.collection==="archive"&&work.gallery)||work.source||work.shirtArt||work.teePhoto||(work.collection==='los-negros'&&work.alternate));
  teeTrack.replaceChildren();
  teeDots.replaceChildren();
  options.hidden=!work.source;
  preview.hidden=!isShirt;
  photo.hidden=isShirt;
  swap.hidden=isShirt||!work.alternate;
  const shirtPreview=isShirt?fillShirt(work):null;
  const print=works.find(w=>w.digitalPreview&&w.id===work.design);
  const art=work.original||work;
  const shirtSlug=work.sticker&&shirtForSticker.get(art.id);
  const related=print||work.source||tees.find(t=>t.source===art)||(art.digitalPreview&&pizzaShirts.find(w=>w.design===art.id));
  link.hidden=!related&&!shirtSlug;
  link.textContent=print?'View digital print':work.source?'View original listing':'View T-shirt';
  link.onclick=()=>{
    if(shirtSlug)location.hash='art-pieces/'+shirtSlug;
    else if(related&&(print||art.digitalPreview)){
      const slug=Array.from(pieceLinks).find(([,id])=>id===related.id)?.[0];
      if(slug&&location.hash!=='#art-pieces/'+slug)location.hash='art-pieces/'+slug;
      else viewWork(related);
    }else if(related)viewWork(related);
  };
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
    status.setAttribute('aria-live','polite');
    for(const size of shirt.sizes){
      const button=document.createElement('button');
      button.type='button';
      button.textContent=size;
      button.setAttribute('aria-label',size+' · '+price(1,size));
      button.setAttribute('aria-pressed','false');
      button.onclick=()=>{
        for(const b of options.children)b.setAttribute('aria-pressed',String(b===button));
        buy.disabled=false;
        status.textContent=price(1,size);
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
  if(!work.original)buy.textContent=work.source?'Select size':work.price?'Request purchase':'Request price';
  buy.onclick=work.sold?null:()=>{
    const size=$('[aria-pressed="true"]',options)?.textContent;
    if(work.source&&!size)return;
    view.close();
    startOrder(true,printRequest?printRequest:work.source?{...work,size,color,price:dogUnit(size)/100,title:work.title+' · '+color+' · '+size}:work);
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
    if(view.open&&view.dataset.piece===whiteTee.id)viewWork(whiteTee);
  }catch{/* Final stock is checked atomically when requesting the shirt. */}
}
const leadWorks=document.createElement('section');
leadWorks.id='lead-works';
leadWorks.innerHTML='<h2 id="art-t-shirts" tabindex="-1">Wearables</h2>';
const siteHeader=$('#site-header');
const siteFooter=$('.storefront>footer');
const artMenu=$('#art-menu');
function jumpToCategory(){
  const sections=new Map([
    ['wearables','t-shirts'],['printables','prints'],['stickables','prints'],['hangables','canvases'],
    ['t-shirts','t-shirts'],['prints','prints'],['canvases','canvases'],['los-negros','los-negros']
  ]);
  const key=sections.get(location.hash.split('/')[1]);
  if(!key)return;
  const heading=document.getElementById('art-'+key);
  if(heading){heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});}
}
function measureBars(){
  document.documentElement.style.setProperty('--site-header-height',siteHeader.offsetHeight+'px');
  document.documentElement.style.setProperty('--site-footer-height',siteFooter.offsetHeight+'px');
}
artMenu.addEventListener('click',e=>{
  if(e.target.hash===location.hash){e.preventDefault();jumpToCategory();}
});
function showArchive(active){
  artMenu.hidden=archive.hidden=!active;
  measureBars();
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
  const composite=work.source||(!work.teePhoto&&work.shirtArt);
  if(!composite)img.src=workImage(work,work.id);
  const thumbnail=document.createElement('span');
  thumbnail.className='work-thumbnail';
  thumbnail.append(composite?mockup(work.source||work):img);
  name.textContent=work.title;
  if(work.sold){
    const stamp=$('#sold-stamp').content.cloneNode(true);
    const note=document.createElement('small');
    note.className='stock-note';
    note.textContent=unavailableText(work);
    stamp.querySelector('text').textContent=note.textContent.toUpperCase()+'!';
    thumbnail.append(stamp);
    name.append(note);
  }
  button.append(thumbnail,name);
  if(work.original){
    label.textContent=workPrice(work);button.append(label);
    button.onclick=()=>{location.hash='art-pieces/'+reproSlug(work)};
  }else if(work===robgeta){
    button.onclick=()=>{location.hash=feed.dataset.filter+'/robgeta'};
  }else{
    label.textContent=workPrice(work)+(!work.sold?stockLabel(work):"");
    if(work.stock)label.className="low-stock";
    if(!work.sold)button.append(label);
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
    ...['venom-stitch','101-dalmatians-window','101-dalmatians-attic'].map(id=>works.find(w=>w.id===id))].filter(Boolean);
  const stockOrder=(a,b)=>Number(!!a.sold)-Number(!!b.sold)||newestFirst(a,b);
  const otherClothing=works.filter(w=>!featured.includes(w)&&!originals.includes(w)&&!losNegros.includes(w));
  return [
    {key:'tees',items:[...featured,...[...tees,...otherClothing].sort(stockOrder)]},
    {key:'prints',title:'Printables',items:prints},
    {key:'canvases',title:'Hangables',items:[...canvases].sort(stockOrder)},
    {key:'los-negros',title:'Los Negros',items:[...losNegros].sort(stockOrder),links:[
      ['EPK','https://losnegros.github.io/EPK/'],
      ['Bandcamp','https://losnegrosmusic.bandcamp.com/'],
      ['Instagram','https://www.instagram.com/losnegrosmusic/'],
      ['X','https://x.com/losnegrosmusic']
    ]},
  ];
}
function renderArchive(){
  const divider=document.createElement('hr');
  divider.className='pizza-divider';
  archive.append(divider);
  for(const {key,title,items,links} of catalogSections()){
    if(!items.length&&!links)continue;
    if(title){
      const heading=document.createElement('h2');
      heading.id='art-'+key;
      heading.tabIndex=-1;
      heading.textContent=title;
      archive.append(heading);
      if(links)collectionLinks(title,links);
      else heading.className='standalone-heading';
    }
    if(key==='prints'){formatMenu();continue}
    for(const work of items)archive.append(makeWorkButton(work));
  }
}
function updateCheckout(){
  if(selectedWork?.edition||selectedWork?.digitalPreview){
    $('#terms').textContent=selectedWork.title+'. We’ll confirm the size, finish, shipping and applicable tax before payment.';
    $('#submit-order').textContent='Request quote';
    return;
  }
  if(selectedWork===whiteTee){
    $('#terms').textContent='White NINTEGRO64 tee · 1 × XL · '+price(1,'XL')+' plus shipping. Your request sets aside one shirt. We’ll email the shipping cost before payment.';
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
  $('#order-total').textContent=!shirt.priceCents?price(1):totalFor(snapshot.reduce((n,i)=>n+i.qty*dogUnit(i.size),0)+(now?fee:0));
}
orderForm.elements.country.oninput=updateCheckout;
// Home is curated separately from stock and category visibility.
for(const work of clothing.filter(inFront)){
  const article=document.createElement('article');
  article.dataset.section='home-only';
  article.dataset.kind='shirt';
  article.dataset.home='true';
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
const home=gallery.filter(item=>item.dataset.home==='true');
const groups=new Map();
for(const item of home){
  const kind=item.dataset.kind;
  item.addEventListener("click",event=>{if(feed.dataset.filter==="all"&&!event.target.closest("button,a"))item.querySelector("button,a")?.click()});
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
while(mixed.length<home.length){
  const round=shuffle([...groups.values()].filter(group=>group.length).map(group=>group.pop()));
  if(round.length>1&&mixed.at(-1)?.dataset.kind===round[0].dataset.kind)round.push(round.shift());
  mixed.push(...round);
}
// Stable caption URLs include the format so original works and shirts open separately.
const pieceLinks=new Map(Object.entries({
  "lil-sleasar-tee": "BZm0ffAh2la",
  "pizza-pizza-dabs": "BZZlFY3h84a",
  "los-negros-purple-pocket-tee": "purple",
  "los-negros-divided-tee": "duo",
  "los-negros-oversized-sweatshirt": "sweat",
  "los-negros-grey-v-neck": "grey",
  "los-negros-baseball-tee": "baseball",
  "los-negros-rojo-dad-cap": "rojo",
  "los-negros-black-dad-cap": "negro",
  "los-negros-white-tee": "white",
  "everyone-threads-errl": "BZZZfJshW4q",
  "strain1-strain2": "BZZbBIJhC6u",
  "the-cat-with-the-sack": "BZZbLcLh3b9",
  "oil-ocean-zone-sonic-the-headyhog": "BZZbr0_Bhjh",
  "pride-jeans": "simba",
  "simba-jeans": "simba",
  "tokenoccio": "BZZasGGB9M2",
  "2-stupid-dabs": "BZZbUi1hegB",
  "but-dabs-none-of-my-business": "BZZb0miB7aI",
  "one-big-individual": "BZZb83DhWhd",
  "alice-in-wonderrland": "BZZcre8BnEt",
  "otto-man-710-evergreen-terrace": "BZZkwxdhqZa",
  "smoke-bong": "BZm092Kh5kT",
  "dexters-slabratory": "BZm1LFjhwW6",
  "everyone-threads-errl-tee": "tee-BZZZfJshW4q",
  "strain1-strain2-tee": "tee-BZZbBIJhC6u",
  "tokenoccio-tee": "tee-BZZasGGB9M2",
  "2-stupid-dabs-tee": "tee-BZZbUi1hegB",
  "but-dabs-none-of-my-business-tee": "tee-BZZb0miB7aI",
  "one-big-individual-tee": "tee-BZZb83DhWhd",
  "alice-in-wonderrland-tee": "tee-BZZcre8BnEt",
  "otto-man-710-evergreen-terrace-tee": "tee-BZZkwxdhqZa",
  "smoke-bong-tee": "tee-BZm092Kh5kT",
  "dexters-slabratory-tee": "tee-BZm1LFjhwW6",
  "every-dog-has-his-day-tee": "every-dog",
  "bongo-window": "101-dalmatians-window",
  "bongo-attic": "101-dalmatians-attic",
  "101-dalmatians-window": "101-dalmatians-window",
  "101-dalmatians-attic": "101-dalmatians-attic",
  "jazz-window-print": "jazz-window-print",
  "jazz-attic-print": "jazz-attic-print",
  "stitch-x-venom": "venom-stitch",
  "king-kirboo": "Closeup-Loop",
  "shy-king-kirboo": "Closeup-Hug"
}));
function reproSlug(item){
  const brand=item.original;
  const originalSlug=Array.from(pieceLinks).find(([,id])=>id===brand.id)?.[0]||brand.id;
  return (item.sticker?'stickable-':'print-')+originalSlug;
}
for(const item of [...prints,...stickerProducts]){
  const key=reproSlug(item);
  pieceLinks.set(key,item.id);
  if(key.endsWith('-print'))pieceLinks.set(key.slice(0,-6),item.id);
}
function linkedPiece(){
  const id=new URLSearchParams(location.search).get('piece');
  return id&&works.find(w=>w.shareImage&&w.id===id);
}
function clearPieceHash(){
  const slug=location.hash.slice('#art-pieces/'.length);
  if(location.hash.startsWith('#art-pieces/')&&pieceLinks.has(slug)&&!product.open&&!view.open)
    history.replaceState(null,'',slug.startsWith('stickable-')?'#art-pieces/stickables':slug.startsWith('print-')?'#art-pieces/prints':'/#art-pieces');
}
product.addEventListener('close',clearPieceHash);
view.addEventListener('close',()=>{
  clearPieceHash();
  if(linkedPiece()&&!location.hash)history.replaceState(null,'','/#art-pieces');
});
function route(){
  const shared=!location.hash&&linkedPiece();
  const key=shared?'art-pieces':location.hash.slice(1);
  const [filter,appName]=key.split('/');
  const itemId=filter==='art-pieces'&&pieceLinks.get(appName);
  const piece=shared||(itemId&&[...works,...tees,...prints,...stickerProducts].find(w=>w.id===itemId));
  if(filter==='art-pieces'){
    if(appName==='stickables'||piece?.sticker)setMenu(stickFormat);
    else if(appName==='printables')setMenu(formats[0],false);
    else if(appName==='prints'||piece?.original)setMenu(browseFormat===stickFormat?formats[0]:browseFormat);
    else if(!itemId)setMenu(formats[0],false);
  }
  if(itemId==='every-dog'){if(!product.open)openProduct()}
  else if(product.open)product.close();
  const section=['apps','toys','art-pieces','music'].includes(filter)?filter:'all';
  if(feed.dataset.loaded!==section){
    feed.dataset.loaded=feed.dataset.filter=section;
    feed.setAttribute('aria-label',{'all':'Home','art-pieces':'Art Pieces','apps':'Apps','toys':'Toys','music':'Music'}[section]);
    const items=section==='art-pieces'?[...gallery].sort((a,b)=>newestFirst(a.dataset,b.dataset)):gallery;
    if(section==='all')for(const item of gallery)item.hidden=true;
    for(const item of section==='all'?mixed:items){
      item.hidden=section!=='all'&&item.dataset.section!==section;
      feed.append(item);
    }
    showArchive(section==='art-pieces');
    feed.scrollLeft=0;
    $('.toys').hidden=section!=='toys';
    syncControls();
  }
  if(!appName&&!shared)window.scrollTo(0,0);
  if(section==='art-pieces'&&appName&&!itemId&&appName!=='robgeta')jumpToCategory();
  if(piece){
    if(!view.open||view.dataset.piece!==piece.id){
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
  if(['all','apps'].includes(filter)&&['dropish','music-rack','playlist-plunderer','key-boom'].includes(appName)){
    const app=appName==='playlist-plunderer'?'plunderer':appName;
    $('#app-name').textContent={dropish:'Drop!sh','music-rack':'Music Rack',plunderer:'Playlist Plunderer','key-boom':'Key-Boom'}[app];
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
const barObserver=new ResizeObserver(measureBars);
barObserver.observe(siteHeader);
barObserver.observe(siteFooter);
siteHeader.addEventListener('click',e=>{
  const link=e.target.closest('.departments a,.brand');
  if(link&&link.hash===location.hash)window.scrollTo(0,0);
});
window.addEventListener('hashchange',route);
window.addEventListener('popstate',()=>{if(!location.hash||view.open)route()});
for(const button of $$('[data-app]')){
  button.onclick=()=>{location.hash=feed.dataset.filter+'/'+(button.dataset.app==='plunderer'?'playlist-plunderer':button.dataset.app)};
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
  $('#order-total').textContent=totalFor(snapshot.reduce((sum,item)=>sum+item.qty*dogUnit(item.size),0));
  $('#shipping').disabled=$('#shipping').hidden=custom;
  $('#notes-label').textContent=custom?'What would you like made?':'Custom details or notes (optional)';
  orderForm.elements.notes.required=custom;
  orderForm.elements.notes.maxLength=work?.edition&&!work?.reproduction?1600-work.title.length-3:1600;
  orderForm.elements.notes.placeholder=custom?'Piece, size, quantity, destination and timing':'';
  if(work?.edition||work?.digitalPreview){
    $('#purchase-heading').textContent=work.edition||work.title;
    $('#notes-label').textContent='Size, quantity and delivery location';
    orderForm.elements.notes.placeholder='Dimensions and units, quantity, city, postal code and country';
    if(work.pricedPrint){
      $('#notes-label').textContent='Delivery location and any special requests';
      orderForm.elements.notes.placeholder='City, postal code and country';
    }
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
  const payload={reproduction:selectedWork?.reproduction,workId:selectedWork?.id,workSize:selectedWork?.size,workColor:selectedWork?.color,category:mode?'Custom':'Tee',items:snapshot,shipping,notes:(selectedWork?.edition&&!selectedWork?.reproduction?selectedWork.title+' · ':'')+field.notes.value.trim(),email:field.email.value.trim(),name:field.namedItem('name').value.trim(),fax:field.fax.value};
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

async function openAppCheckout(panel,action,amount){
  const app=panel.dataset.info==='plunderer'?'playlist-plunderer':panel.dataset.info;
  const error=$('.app-payment-error',panel);
  const buttons=$$('button.primary',panel);
  if(buttons.some(b=>b.disabled))return;
  error.hidden=true;
  const body=new URLSearchParams({app,action,id:crypto.randomUUID()});
  if(amount!==undefined)body.set('amount',amount);
  const controller=new AbortController();
  const cancel=()=>controller.abort();
  getApp.addEventListener('close',cancel,{once:true});
  buttons.forEach(b=>b.disabled=true);
  try{
    const response=await fetch('/api/app-checkout',{method:'POST',body,signal:controller.signal,headers:{'X-SHY-Checkout':'app'}});
    if(!response.ok)throw new Error();
    const {url}=await response.json();
    if(new URL(url).origin!=='https://checkout.stripe.com')throw new Error();
    if(getApp.open&&!panel.hidden&&!controller.signal.aborted)location.assign(url);
  }catch{
    if(!controller.signal.aborted){
      error.textContent='Couldn’t open Stripe. Please try again. The free download is still available.';
      error.hidden=false;
    }
  }finally{
    getApp.removeEventListener('close',cancel);
    buttons.forEach(b=>b.disabled=false);
  }
}
$('#buy-license').onclick=e=>openAppCheckout(e.currentTarget.closest('.app-info'),'license');
for(const form of $$('.support-app form')){
  form.onsubmit=e=>{
    e.preventDefault();
    openAppCheckout(form.closest('.app-info'),'donate',form.elements.amount.value);
  };
}
