const $ = selector => document.querySelector(selector);
const search=$('#sonySearch'),filters=[...document.querySelectorAll('[data-sony-filter]')],cards=[...document.querySelectorAll('[data-sony-setting]')];
const normalize=text=>String(text).normalize('NFKC').toLocaleLowerCase('ko-KR').replace(/[\s·_\-/]+/g,'');
const searchable=new Map(cards.map(card=>[card,normalize(card.textContent)]));
// Keep the manual and checklist close to search on a narrow screen.
if(window.matchMedia){
  const compact=window.matchMedia('(max-width:980px)');
  const setPanelLayout=()=>{for(const panel of document.querySelectorAll('.sony-side>details'))panel.open=!compact.matches;};
  setPanelLayout();
  compact.addEventListener?.('change',setPanelLayout);
}
let selected='all';
function apply(){
  const terms=search.value.trim().split(/\s+/).filter(Boolean).map(normalize);
  let shown=0;
  for(const card of cards){
    const matchesFilter=selected==='recent'?card.dataset.recent==='true':selected==='all'||card.dataset.category===selected;
    card.hidden=!matchesFilter||!terms.every(term=>searchable.get(card).includes(term));
    if(!card.hidden)shown++;
  }
  for(const button of filters)button.setAttribute('aria-pressed',String(button.dataset.sonyFilter===selected));
  $('#sonyResultCount').textContent=`설정 ${shown}개 / 전체 ${cards.length}개`;
  $('#sonyNoResults').hidden=shown>0;
  $('#sonyExpand').disabled=$('#sonyCollapse').disabled=shown===0;
}
search.addEventListener('input',apply);
for(const button of filters)button.addEventListener('click',()=>{selected=button.dataset.sonyFilter;apply();});
$('#sonyClear').addEventListener('click',()=>{search.value='';selected='all';apply();search.focus();});
$('#sonyExpand').addEventListener('click',()=>{for(const card of cards)if(!card.hidden)card.open=true;});
$('#sonyCollapse').addEventListener('click',()=>{for(const card of cards)if(!card.hidden)card.open=false;});
$('#sonyManualSelect').addEventListener('change',event=>{
  const option=event.target.selectedOptions[0],link=$('#sonyManualOpen');
  link.href=option.dataset.url||'https://www.sony.co.kr/electronics/support';
  link.textContent=option.value?`${option.textContent} 공식 도움말 ↗`:'소니 지원에서 기종 찾기 ↗';
});
document.addEventListener('click',async event=>{
  // Clicking an already visited shortcut doesn't fire hashchange.
  const shortcut=event.target.closest('a[href^="#setting-"]');
  if(shortcut?.hash&&shortcut.hash===location.hash)openLinkedSetting();
  const button=event.target.closest('[data-copy-setting]');if(!button)return;
  const url=new URL(location.href);url.search='';url.hash=button.dataset.copySetting;
  const status=$('#sonyCopyStatus');
  const previous=button.parentElement?.querySelector('.sony-copy-fallback');
  previous?.remove();
  try{
    await navigator.clipboard.writeText(url.href);
    status.textContent='이 설정의 링크를 복사했습니다.';
    button.textContent='복사됨';
    setTimeout(()=>{button.textContent='이 설정 링크 복사';status.textContent='';},2000);
  }catch{
    const field=document.createElement('input');
    field.readOnly=true;
    field.className='sony-copy-fallback';
    field.setAttribute('aria-label','직접 복사할 설정 링크');
    field.value=url.href;
    button.after(field);
    field.focus();
    field.select();
    status.textContent='선택된 설정 주소를 직접 복사해 주세요.';
  }
});
function openLinkedSetting(){
  let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
  const card=cards.find(card=>card.id===id);if(!card)return;
  selected='all';search.value='';apply();card.open=true;requestAnimationFrame(()=>card.scrollIntoView({block:'start'}));
}
window.addEventListener('hashchange',openLinkedSetting);
apply();openLinkedSetting();
