'use strict';
const $ = (selector,scope=document) => scope.querySelector(selector);
const $$ = (selector,scope=document) => [...scope.querySelectorAll(selector)];
const product = $('#item'), cart = $('#cart'), finder = $('#finder'), art = $('#art');
const views = ['front','front-art','back','back-art','detail'];
const dollars = new Intl.NumberFormat('en-US',{style:'currency',currency:shirt.currency});
const dogUnit = size => size==='XXL'?shirt.xxlCents:shirt.priceCents;
const price = (qty,size) => shirt.priceCents ? dollars.format(dogUnit(size)*qty/100) : 'Price on request';
let current='front';
$$('[data-price]').forEach(node=>node.textContent=price(1));
$$('[data-title]').forEach(node=>node.textContent=shirt.title);
function show(dialog){
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
$$('[data-close]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
$$('dialog').forEach(dialog=>{
  let outside=false;
  function isOutside(e){
    const rect=dialog.getBoundingClientRect();
    return e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom;
  }
  dialog.addEventListener('pointerdown',e=>outside=isOutside(e));
  dialog.addEventListener('click',e=>{if(outside && e.target===dialog && isOutside(e))dialog.close();outside=false});
});
function indicate(container,key,value) {
  $$('[data-'+key+']',container).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===value)));
}
function picture(view) {
  if(view.endsWith('-art')){
    const img=new Image();
    img.className='picture dog-art';
    img.src='assets/'+view.split('-')[0]+'.webp';
    img.alt=view==='front-art'?'January to June artwork':'July to December artwork';
    return img;
  }
  const source = view==='front' ? $('.tile') : $('#extra-photos').content;
  return $('.picture.'+view,source).cloneNode(true);
}
function setView(view) {
  current=view;
  $('#stage').replaceChildren(picture(view));
  indicate(product,'view',view);
}
function openProduct(view='front',size=null){
  $('#size-form').reset();
  $('[data-price]',product).textContent=size?price(1,size):price(1);
  $('#size-message').hidden=true;
  if(size)$('#sizes input[value="'+size+'"]').checked=true;
  setView(view);
  show(product);
}
for(const button of $$('.tile, #show-item, #select'))button.onclick=()=>openProduct();
$$('[data-view]',product).forEach(button=>button.addEventListener('click',()=>setView(button.dataset.view)));

const whole=$('#whole'), scrollBox=$('#art-scroll'), toggle=$('#print-toggle'), zoomControl=$('#zoom-control');
function setZoom(zoomed) {
  toggle.classList.toggle('zoomed',zoomed);
  zoomControl.textContent=zoomed?'Zoom out':'Zoom in';
  toggle.setAttribute('aria-label',zoomed?'Zoom out of print':'Zoom in on print');
}
function showArt(side) {
  setZoom(false);
  whole.alt=side==='front'?'Every Dog, January through June':'Has His Day, July through December';
  whole.src='assets/'+side+'.webp';
  scrollBox.scrollTo(0,0);
  indicate(art,'side',side);
}
$('#zoom').onclick=()=>{
  show(art);
  showArt(current.startsWith('back')?'back':'front');
  if(current==='detail')zoomAt(.226,.84);
};
$$('[data-side]',art).forEach(button=>button.onclick=()=>showArt(button.dataset.side));
function zoomAt(x,y) {
  setZoom(!toggle.classList.contains('zoomed'));
  scrollBox.scrollTo(toggle.offsetWidth*x-scrollBox.clientWidth/2,toggle.offsetHeight*y-scrollBox.clientHeight/2);
}
zoomControl.onclick=()=>zoomAt(.5,.5);
toggle.onclick=e=>{
  const rect=toggle.getBoundingClientRect();
  zoomAt(e.detail?(e.clientX-rect.left)/rect.width:.5,e.detail?(e.clientY-rect.top)/rect.height:.5);
};
function stepDog(delta){
  setView(views[(views.indexOf(current)+delta+views.length)%views.length]);
}
$('.slide-prev',product).onclick=()=>stepDog(-1);
$('.slide-next',product).onclick=()=>stepDog(1);
let xStart,yStart;
$('#zoom').addEventListener('touchstart',e=>{xStart=e.touches[0].clientX;yStart=e.touches[0].clientY},{passive:true});
$('#zoom').addEventListener('touchend',e=>{
  const delta=xStart-e.changedTouches[0].clientX;
  if(Math.abs(delta)>Math.max(45,Math.abs(yStart-e.changedTouches[0].clientY)))stepDog(Math.sign(delta));
},{passive:true});
product.addEventListener('keydown',e=>{
  if(e.target.matches('input') || (e.key!=='ArrowLeft' && e.key!=='ArrowRight'))return;
  e.preventDefault();
  stepDog(e.key==='ArrowLeft'?-1:1);
});

const cartKey='shy.tee.cart.v1';
function loadCart(){
  let rows={};
  try{rows=JSON.parse(localStorage.getItem(cartKey)||'{}')||{}}catch{}
  return Object.fromEntries(shirt.sizes.map(size=>[size,Number.isInteger(rows[size])?Math.max(0,Math.min(99,rows[size])):0]));
}
let counts=loadCart();
function drawCart(){
  const count=Object.values(counts).reduce((a,b)=>a+b,0);
  $$('[data-count]').forEach(node=>node.textContent=count);
  $('#cart-empty').hidden=count!==0;
  $('#cart-filled').hidden=count===0;
  $('#subtotal').textContent=dollars.format(shirt.sizes.reduce((sum,size)=>sum+counts[size]*dogUnit(size),0)/100);
  const list=$('#cart-list');
  list.replaceChildren();
  for(const [size,qty] of Object.entries(counts)){
    if(!qty)continue;
    const line=$('#entry').content.firstElementChild.cloneNode(true);
    line.dataset.size=size;
    $('h3',line).textContent=shirt.title;
    $('.variant',line).textContent='White / '+size;
    $('.thumb',line).append(picture('front'));
    $('.thumb',line).onclick=()=>{cart.close();openProduct('front',size)};
    $('.amount',line).textContent=qty;
    $('.line-price',line).textContent=price(qty,size);
    $('[data-action="more"]',line).disabled=qty>=99;
    $$('[data-action]',line).forEach(b=>{
      const action=b.dataset.action;
      b.setAttribute('aria-label',({less:'Decrease quantity for ',more:'Increase quantity for ',remove:'Remove '})[action]+size+' tee');
      b.onclick=()=>{
        changeQuantity(size,action==='remove'?0:qty+(action==='more'?1:-1));
        const same=$('[data-size="'+size+'"] [data-action="'+action+'"]:enabled',list);
        (same||$('button:enabled',list)||$('#cart-empty button')).focus({preventScroll:true});
      };
    });
    list.append(line);
  }
}
function changeQuantity(size,qty){
  counts[size]=Math.max(0,Math.min(99,qty));
  try{localStorage.setItem(cartKey,JSON.stringify(counts))}catch{}
  drawCart();
}
window.addEventListener('storage',event=>{if(!event.key||event.key===cartKey){counts=loadCart();drawCart()}});
$('#bag-button').onclick=()=>show(cart);
for(const size of shirt.sizes) {
  const label=document.createElement('label'), input=document.createElement('input'), name=document.createElement('span');
  input.type='radio';input.name='size';input.value=size;
  input.onchange=()=>{$('#size-message').hidden=true;$('[data-price]',product).textContent=price(1,size)};
  name.textContent=size;
  label.append(input,name);
  $('#sizes').append(label);
}
$('#size-form').onsubmit=e=>{
  e.preventDefault();
  const size=new FormData(e.currentTarget).get('size');
  if(!size||counts[size]>=99){
    $('#size-message').textContent=size?'You have 99 of this size in the cart.':'Choose a size to add the tee.';
    $('#size-message').hidden=false;
    if(!size)$('#sizes input').focus();
    return;
  }
  changeQuantity(size,counts[size]+1);
  product.close();
  show(cart);
};
drawCart();

window.shyArt={};
const day=$('#day'), month=$('#month'), dog=$('#breed'), loads={};
function loadMonth(m){
  if(!loads[m]){
    loads[m]=new Promise((resolve,reject)=>{
      const file=document.createElement('script');
      file.src='assets/days/'+(m+1)+'.js?v=marked';
      file.onload=resolve;
      file.onerror=()=>{delete loads[m];reject()};
      document.head.append(file);
    });
  }
  return loads[m];
}
async function changeDog(){
  const m=Number(month.value), d=Number(day.value);
  const breed=dogDays[m][d];
  $('#breed-label').textContent=breed;
  dog.hidden=true;
  try{
    await loadMonth(m);
    if(Number(month.value)!==m||Number(day.value)!==d)return;
    dog.src='data:image/webp;base64,'+window.shyArt[m][d];
    dog.hidden=false;
  }catch{
    if(Number(month.value)===m)$('#breed-label').textContent=breed+' — drawing unavailable';
  }
}
function changeMonth(target){
  const m=Number(month.value);
  day.replaceChildren(...dogDays[m].map((name,index)=>new Option(String(index+1),index)));
  day.value=Math.min(target,dogDays[m].length-1);
  changeDog();
}
const today=new Date();
dogDays.forEach((days,m)=>month.add(new Option(new Date(2027,m,1).toLocaleDateString('en-US',{month:'long'}),m)));
month.value=today.getMonth();
day.onchange=changeDog;
month.onchange=()=>changeMonth(Number(day.value));
function findDog(){
  show(finder);
  if(!day.options.length)changeMonth(today.getDate()-1);
  else changeDog();
}
$$('.find-dog').forEach(button=>button.onclick=findDog);
$('#return-shirt').onclick=()=>{
  const view=Number(month.value)<6?'front':'back';
  finder.close();
  if(art.open)art.close();
  setView(view);
};
