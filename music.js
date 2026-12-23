'use strict';
// Keep the two label exclusives in the grid even though they are not on /music.
const renderMusic=(()=>{
  const releases=[
    {id:'make-it-with-you-edit',name:'Make It With You (Edit)',artist:'Bruv',date:'June 10, 2026',
      art:'/music/make-it-with-you-edit.webp',subtitle:'Bruv · Subscriber exclusive',
      url:'https://00bruv.bandcamp.com/track/make-it-with-you-edit',
      post:'https://www.instagram.com/p/DZd4e9Ds2Ts/',label:'Soul Clap Records · Subscriber exclusive'},
    {id:'bruv-bootleg-001',name:'Bruv Bootleg 001',sold:true,home:true,artist:'Bruv',date:'March 2026',
      art:'/music/bootleg-001-a.webp',subtitle:'Bruv · Dubplate',
      post:'https://www.instagram.com/p/DWbrdHEjhou/?img_index=1',label:'2-step UK garage · 33 RPM · Four copies pressed',
      sides:[
        {name:'Side A',art:'/music/bootleg-001-a.webp',tracks:['Give Me A Break (Bruv Edit)','Give Me A Try (Bruv Remix)','Gardenin’ (Bruv Remix) — Soul Clap feat. Life On Planets']},
        {name:'Side B',art:'/music/bootleg-001-b.webp',tracks:['All Night (Bruv Remix)','Punany Popularity (Bruv Remix)','Joyride (Bruv Remix)']}
      ]},
    {id:'gimme-a-try',name:'Gimme A Try',artist:'Bruv',date:'January 31, 2026',
      art:'/music/gimme-a-try.webp',subtitle:'Bruv · Subscriber exclusive',
      url:'https://00bruv.bandcamp.com/track/gimme-a-try',
      post:'https://www.instagram.com/p/DUaEteGDjM1/',label:'Soul Clap Records · Subscriber exclusive'},
    {id:'gardening',name:'Gardening (Bruv Remix)',artist:'Soul Clap feat. Life On Planets',date:'April 13, 2022',
      art:'https://f4.bcbits.com/img/a3251204307_5.jpg',track:1479014611,
      url:'https://soulclap.bandcamp.com/track/gardening-feat-life-on-planets-bruv-remix',label:'WTF: Transformed & Remixed'}
  ];
  const section=$('#records'),grid=$('#sleeves'),detail=$('#release');
  const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
  function cover(r){
    const img=new Image();
    img.alt=r.name+' cover';
    img.width=img.height=700;
    img.src=r.art;
    return img;
  }
  function releaseLink(r){
    const a=el('a');
    a.href='#music/'+r.id;
    const art=el('div'),summary=el('span',r.subtitle||r.artist);
    art.className='work-thumbnail';
    art.append(cover(r));
    const title=el('strong',r.name);
    if(r.sold){
      art.append($('#sold-stamp').content.cloneNode(true));
      const status=el('b','Sold out');
      status.className='stock-note';
      title.append(status);
    }
    a.append(art,title,summary);
    return a;
  }
  for(const r of releases.filter(r=>r.home)){
    const item=el('article');
    Object.assign(item.dataset,{section:'home-only',kind:'music',home:'true'});
    item.append(releaseLink(r));
    $('main').append(item);
  }
  function external(name,url){
    const a=el('a',name);
    a.href=url;a.target='_blank';a.rel='noopener noreferrer';
    return a;
  }
  function dubplate(r,img){
    const group=el('div'),choices=el('div'),tracks=el('ol');
    choices.className='record-sides';
    choices.setAttribute('role','group');
    choices.setAttribute('aria-label','Dubplate side');
    tracks.setAttribute('aria-live','polite');
    group.append(choices,tracks);
    function select(side){
      img.alt=r.name+' · '+side.name;
      img.src=side.art;
      tracks.setAttribute('aria-label',side.name+' tracks');
      tracks.replaceChildren(...side.tracks.map(name=>el('li',name)));
      for(const button of choices.children)button.setAttribute('aria-pressed',String(button.textContent===side.name));
    }
    for(const side of r.sides){
      const button=el('button',side.name);
      button.type='button';
      button.onclick=()=>select(side);
      choices.append(button);
    }
    select(r.sides[0]);
    return group;
  }
  let active;
  return (page,id)=>{
    section.hidden=page!=='music';
    const r=section.hidden?null:releases.find(item=>item.id===id);
    if(!section.hidden&&!grid.children.length)grid.append(...releases.map(releaseLink));
    if(!r&&!active)return;
    if(r===active)return;
    detail.replaceChildren();
    grid.hidden=!!r;
    section.querySelector('h1').hidden=!!r;
    detail.hidden=!r;
    if(r){
      const info=el('div'),back=el('a','All releases'),img=cover(r),links=el('div');
      back.href='#music';
      links.className='record-links';
      info.append(back,el('h1',r.name),el('p',r.artist),el('p',r.date),el('p',r.label));
      if(r.sold){
        const status=el('p','Sold out');
        status.className='unavailable';
        info.querySelector('h1').after(status);
      }
      if(r.sides)info.append(dubplate(r,img));
      if(r.track){
        const player=el('iframe');
        player.title='Play '+r.name+' on Bandcamp';
        player.src='https://bandcamp.com/EmbeddedPlayer/track='+r.track+'/size=large/bgcol=ffffff/linkcol=1375a5/tracklist=false/artwork=none/transparent=true/';
        info.append(player);
      }
      if(r.url)links.append(external(r.track?'Buy on Bandcamp':'View on Bandcamp',r.url));
      if(r.post)links.append(external(r.sides?'View on Instagram':'Watch on Instagram',r.post));
      info.append(links);
      detail.append(img,info);
      back.focus({preventScroll:true});
      if(section.getBoundingClientRect().top<0)section.scrollIntoView({block:'start'});
    }else if(!section.hidden&&active){
      grid.querySelector('a[href="#music/'+active.id+'"]').focus();
    }
    active=r;
  };
})();
