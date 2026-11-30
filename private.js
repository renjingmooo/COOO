const loginPanel=document.querySelector('#login-panel');
const privatePanel=document.querySelector('#private-panel');
const privateMessage=document.querySelector('#private-message');
const yearNav=document.querySelector('#private-year-nav');
const specialCard=document.querySelector('#private-special-card');
const timeline=document.querySelector('#private-timeline');
const togetherDays=document.querySelector('#together-days');
const now=new Date();
const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
if(togetherDays){
  const startYear=2026,startMonth=6,startDay=8;
  const start=Date.UTC(startYear,startMonth,startDay);
  const daysTogether=Math.floor((today-start)/86400000)+1;
  const elapsedMonths=(now.getFullYear()-startYear)*12+(now.getMonth()-startMonth);
  let milestone='';
  if(today>=start&&now.getDate()===startDay&&elapsedMonths>0){
    milestone=elapsedMonths%12===0?`${elapsedMonths/12} ${elapsedMonths===12?'year':'years'}`:`${elapsedMonths} months`;
  }
  togetherDays.textContent=`${daysTogether} days together${milestone?` · ✦ ${milestone}`:''}`;
}
const reunionCountdown=document.querySelector('#reunion-countdown');
if(reunionCountdown){
  const nextMeeting=Date.UTC(2026,11,23);
  const daysLeft=Math.floor((nextMeeting-today)/86400000);
  reunionCountdown.textContent=daysLeft>=0?`${daysLeft} days until we meet`:'Next reunion: ?';
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const privateAlbums=[];
let access=null;
try{access=JSON.parse(sessionStorage.getItem('privateAlbumAccess')||'null');}catch{}
if(!access||!Array.isArray(access.memories)||Date.now()>access.expiresAt){
  loginPanel.hidden=false;privatePanel.hidden=true;
  sessionStorage.removeItem('privateAlbumAccess');
}else{
  loginPanel.hidden=true;privatePanel.hidden=false;
  document.querySelector('#signout').hidden=false;
  const rows=access.memories;
  if(!rows.length){
    privateMessage.textContent='The nest is open. Private photos and videos will appear here when added to your album.';
  }else{
    const years=new Map();
    for(const row of rows){
      const match=/^(\d{4})-(\d{2})/.exec(String(row.date||''));
      const year=match?match[1]:'Undated year';
      const month=match?Number(match[2]):0;
      if(!years.has(year)) years.set(year,new Map());
      const months=years.get(year);
      if(!months.has(month)) months.set(month,[]);
      months.get(month).push(row);
    }
    const sortedYears=[...years.keys()].sort((a,b)=>b.localeCompare(a));
    yearNav.hidden=false;
    yearNav.innerHTML=`<label class="filter-select-wrap active"><span class="visually-hidden">Filter by year</span><select class="filter-select private-year-select" aria-label="Filter by year"><option value="all">Year</option>${sortedYears.map(year=>`<option value="${esc(year)}">${esc(year)}</option>`).join('')}</select><span class="filter-select-chevron" aria-hidden="true">⌄</span></label><label class="filter-select-wrap active"><span class="visually-hidden">Filter by type</span><select class="filter-select private-type-select" aria-label="Filter by type"><option value="all">All</option><option value="album">Album</option><option value="special">Special</option></select><span class="filter-select-chevron" aria-hidden="true">⌄</span></label>`;
    timeline.innerHTML=sortedYears.map(year=>{
      const months=years.get(year);
      const sortedMonths=[...months.keys()].sort((a,b)=>b-a);
      const yearId=`private-year-${year}`;
      const monthName=month=>month?new Intl.DateTimeFormat('en',{month:'long'}).format(new Date(2020,month-1,1)):'Undated';
      const monthSections=sortedMonths.map(month=>{
        const monthRows=months.get(month).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
        const monthId=`private-month-${year}-${month}`;
        const monthLabel=monthName(month);
        const cards=monthRows.map(row=>{
          const albumIndex=privateAlbums.push(row)-1;
          const category=['album','special'].includes(String(row.category||'').toLowerCase())?String(row.category).toLowerCase():'album';
          const images=(row.media||[]).filter(item=>item.type==='image'&&item.url);
          const cover=images.at(-1);
          const mediaCount=(row.media||[]).length;
          const title=row.title==='北京｜异国前短短的见面'?'Beijing | A Brief Reunion Before Leaving Abroad':(row.title||'A keepsake');
          const [y,m]=String(row.date||'').split('-');
          const displayDate=y&&m?`${y}.${m}`:'';
          const coverMarkup=cover
            ? `<img src="${esc(cover.url)}" alt="${esc(title)} cover" loading="lazy" decoding="async">`
            : '<span class="private-album-placeholder" aria-hidden="true">Only for us</span>';
          return `<article class="card journey-card private-card" data-category="${category}"><div class="journey-stamp">${row.place?`<span>${esc(row.place)}</span>`:''}<time>${esc(displayDate)}</time></div><button class="private-album-cover photo" type="button" data-private-album="${albumIndex}" aria-label="Open ${esc(title)}, ${mediaCount} photos">${coverMarkup}<b>${mediaCount} MOMENTS</b></button><div class="journey-copy"><h3>${esc(title)}</h3><span class="journey-kind">${esc(monthLabel)}</span></div>${row.story?`<p class="private-story">${esc(row.story)}</p>`:''}</article>`;
        }).join('');
        const trackId=`private-grid-${year}-${month}`;
        return `<section class="private-month" id="${monthId}"><div class="journey-carousel private-carousel"><div class="journey-scroll-controls" aria-label="Album card controls"><button type="button" data-private-scroll="${trackId}" data-direction="-1" aria-label="Scroll left">←</button><button type="button" data-private-scroll="${trackId}" data-direction="1" aria-label="Scroll right">→</button></div><div class="private-grid journey-track" id="${trackId}">${cards}</div></div></section>`;
      }).join('');
      const count=[...months.values()].reduce((sum,items)=>sum+items.length,0);
      return `<section class="private-year" id="${yearId}" data-year="${esc(year)}">${monthSections}</section>`;
    }).join('');
    const yearSelect=yearNav.querySelector('.private-year-select');
    const typeSelect=yearNav.querySelector('.private-type-select');
    const updatePrivateFilters=()=>{
      const selectedYear=yearSelect.value,selectedType=typeSelect.value;
      yearNav.querySelectorAll('.filter-select-wrap').forEach(wrap=>wrap.classList.toggle('active',wrap.querySelector('select').value==='all'));
      specialCard.hidden=selectedType!=='special';
      timeline.querySelectorAll('.private-card').forEach(card=>{card.hidden=selectedType!=='all'&&card.dataset.category!==selectedType;});
      timeline.querySelectorAll('.private-month').forEach(month=>{month.hidden=!month.querySelector('.private-card:not([hidden])');});
      timeline.querySelectorAll('.private-year').forEach(section=>{section.hidden=(selectedYear!=='all'&&section.dataset.year!==selectedYear)||!section.querySelector('.private-card:not([hidden])');});
    };
    yearSelect.addEventListener('change',updatePrivateFilters);
    typeSelect.addEventListener('change',updatePrivateFilters);
  }
}
document.querySelector('#signout').addEventListener('click',()=>{sessionStorage.removeItem('privateAlbumAccess');window.location.href='index.html';});

const eggTrigger=document.querySelector('.special-egg-trigger');
if(eggTrigger){
  let birthdayFrame=null;
  let birthdayPreloads=[];
  const resetEgg=()=>{
    eggTrigger.disabled=false;
    eggTrigger.classList.remove('is-shaking','is-cracking','is-opening');
  };
  const closeBirthdaySurprise=()=>{
    if(!birthdayFrame)return;
    birthdayFrame.remove();
    birthdayFrame=null;
    resetEgg();
  };
  resetEgg();
  window.addEventListener('pageshow',resetEgg);
  window.addEventListener('popstate',closeBirthdaySurprise);
  eggTrigger.addEventListener('click',()=>{
    if(eggTrigger.disabled)return;
    eggTrigger.disabled=true;
    birthdayPreloads=[
      ['media/COOO/birthday-surprise-collage.jpg','high'],
      ['media/COOO/birthday-envelope-pink.png','low'],
      ['media/COOO/birthday-parcel-small.png','low']
    ].map(([src,priority])=>{
      const image=new Image();
      image.fetchPriority=priority;
      image.decoding='async';
      image.src=src;
      return image;
    });
    eggTrigger.classList.add('is-shaking');
    window.setTimeout(()=>{
      eggTrigger.classList.remove('is-shaking');
      eggTrigger.classList.add('is-cracking');
    },850);
    window.setTimeout(()=>eggTrigger.classList.add('is-opening'),1900);
    window.setTimeout(()=>{
      window.history.pushState({birthdaySurprise:true},'','birthday.html');
      birthdayFrame=document.createElement('iframe');
      birthdayFrame.title='Birthday surprise';
      birthdayFrame.allow='autoplay';
      birthdayFrame.src='birthday.html?surprise=16';
      birthdayFrame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99999;background:#f2eee5';
      document.body.append(birthdayFrame);
    },2850);
  });
}

const lightbox=document.querySelector('#private-lightbox');
const lightboxStage=document.querySelector('#private-lightbox-stage');
const lightboxCaption=document.querySelector('#private-lightbox-caption');
const lightboxCount=document.querySelector('#private-lightbox-count');
const previousButton=document.querySelector('#private-lightbox-prev');
const nextButton=document.querySelector('#private-lightbox-next');
let activeAlbum=null,activeMediaIndex=0,photoScrollPosition={left:0,top:0},touchStart=null;
function paintPrivateMedia(){
  if(!activeAlbum)return;
  const media=activeAlbum.media||[];
  const item=media[activeMediaIndex];
  if(!item)return;
  if(item.type==='video'){
    lightboxStage.innerHTML=`<video controls playsinline preload="metadata" src="${esc(item.url)}">Your browser does not support video playback.</video>`;
  }else{
    lightboxStage.innerHTML=`<img src="${esc(item.url)}" alt="${esc(item.caption||activeAlbum.title||'Private memory')}" decoding="async">`;
  }
  lightboxCaption.textContent=item.caption||activeAlbum.title||'';
  lightboxCount.textContent=`${String(activeMediaIndex+1).padStart(2,'0')} / ${String(media.length).padStart(2,'0')}`;
  previousButton.disabled=activeMediaIndex===0;
  nextButton.disabled=activeMediaIndex===media.length-1;
}
function movePrivateMedia(step){
  if(!activeAlbum?.media?.length)return;
  activeMediaIndex=Math.min(activeAlbum.media.length-1,Math.max(0,activeMediaIndex+step));
  paintPrivateMedia();
}
function openPrivateAlbum(index){
  activeAlbum=privateAlbums[index];
  if(!activeAlbum?.media?.length)return;
  activeMediaIndex=0;
  photoScrollPosition={left:window.scrollX,top:window.scrollY};
  paintPrivateMedia();
  lightbox.showModal();
}
timeline.addEventListener('click',event=>{
  const button=event.target.closest('[data-private-album]');
  if(button)openPrivateAlbum(Number(button.dataset.privateAlbum));
  const scrollButton=event.target.closest('[data-private-scroll]');
  if(scrollButton){
    const track=document.getElementById(scrollButton.dataset.privateScroll);
    track?.scrollBy({left:Number(scrollButton.dataset.direction)*Math.max(track.clientWidth*.82,250),behavior:'smooth'});
  }
});
previousButton.addEventListener('click',()=>movePrivateMedia(-1));
nextButton.addEventListener('click',()=>movePrivateMedia(1));
lightbox.addEventListener('keydown',event=>{
  if(event.key==='ArrowLeft'){event.preventDefault();movePrivateMedia(-1)}
  if(event.key==='ArrowRight'){event.preventDefault();movePrivateMedia(1)}
});
lightboxStage.addEventListener('touchstart',event=>{
  if(event.touches.length!==1||event.target.closest('video')){touchStart=null;return}
  touchStart={x:event.touches[0].clientX,y:event.touches[0].clientY};
},{passive:true});
lightboxStage.addEventListener('touchend',event=>{
  if(!touchStart||event.target.closest('video'))return;
  const touch=event.changedTouches[0],dx=touch.clientX-touchStart.x,dy=touch.clientY-touchStart.y;
  touchStart=null;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.25)movePrivateMedia(dx<0?1:-1);
},{passive:true});
lightbox.addEventListener('close',()=>{
  activeAlbum=null;
  const root=document.documentElement,previousBehavior=root.style.scrollBehavior;
  root.style.scrollBehavior='auto';
  window.scrollTo(photoScrollPosition.left,photoScrollPosition.top);
  requestAnimationFrame(()=>{window.scrollTo(photoScrollPosition.left,photoScrollPosition.top);root.style.scrollBehavior=previousBehavior});
});
document.querySelector('#private-lightbox-close').addEventListener('click',()=>lightbox.close());
lightbox.addEventListener('click',event=>{if(event.target===lightbox)lightbox.close()});
