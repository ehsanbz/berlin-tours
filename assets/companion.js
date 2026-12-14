/* The guide and its map share the same ordered set of stops. */
function routeCompanion({before, media, title, caption, choose, more, locate}) {
  const fa = n => new Intl.NumberFormat('fa-IR',{useGrouping:false}).format(n);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const host=el('div','companion');
  const sidebar=el('div','rail-side');
  const rail=el('nav','rail-list');
  rail.setAttribute('aria-label','توقف‌های '+title);
  sidebar.append(el('div','rail-caption',caption),el('h2','rail-name',title),rail);
  const card=el('div','pass-card');
  const intro=el('div','pass-story');
  intro.setAttribute('aria-live','polite');
  const photo=el('div','pass-photo');
  const img=el('img');
  img.referrerPolicy='no-referrer';
  img.onerror=()=>{photo.hidden=true};
  const source=el('a','pass-credit','مشخصات عکس');
  photo.append(img,source);
  before.before(host);
  host.append(sidebar,card);
  if(media)card.append(media);
  else card.append(photo);
  card.append(intro);
  const name=el('a','pass-latin');
  name.dir='ltr';
  const heading=el('h3','pass-heading');
  const story=el('p','pass-text');
  const actions=el('div','pass-actions');
  const full=el('a','pass-full','داستان کامل ‌ ←');
  const maps=el('a','pass-google','Google Maps ↗');
  maps.dir='ltr';
  for(const a of [name,maps]){a.target='_blank';a.rel='noopener noreferrer'}
  actions.append(full,maps);
  const focus=el('button','pass-locate','روی نقشه');
  focus.type='button';
  if(locate)actions.append(focus);
  intro.append(name,heading,story,actions);
  const footer=el('div','rail-foot');
  const navButton=(text,delta)=>{
    const b=el('button','',text);
    b.type='button';
    b.onclick=()=>pick(active+delta);
    return b;
  };
  const prev=navButton('→ قبلی',-1),next=navButton('بعدی ←',1),count=el('span');
  footer.append(prev,count,next);
  sidebar.append(footer);
  let rows=[],active=-1;
  function show(index){
    const row=rows[index];
    if(!row)return;
    active=index;
    [...rail.children].forEach((item,i)=>item.setAttribute('aria-pressed',String(i===index)));
    const b=rail.children[index];
    const rect=b.getBoundingClientRect(),box=rail.getBoundingClientRect();
    if(rect.top<box.top||rect.bottom>box.bottom)rail.scrollTop+=rect.top-box.top-(box.height-rect.height)/2;
    if(rect.left<box.left||rect.right>box.right)rail.scrollLeft+=rect.left-box.left-(box.width-rect.width)/2;
    name.textContent=row.name+' ↗';
    name.href=maps.href=row.url;
    heading.textContent=row.label;
    story.textContent=row.summary;
    full.href='#'+row.target;
    full.onclick=e=>{
      if(more){e.preventDefault();more(row);return}
      const destination=document.getElementById(row.target);
      const disclosure=destination?.closest('details');
      if(disclosure)disclosure.open=true;
      if(destination){
        e.preventDefault();
        history.replaceState(null,'','#'+row.target);
        destination.setAttribute('tabindex','-1');
        destination.focus({preventScroll:true});
        destination.scrollIntoView({block:'start'});
      }
    };
    focus.onclick=()=>locate?.(row);
    photo.hidden=!row.image;
    if(row.image){
      img.alt=row.image.alt || row.label;
      img.src=row.image.src;
      const credit=row.image.closest?.('figure')?.querySelector('figcaption');
      source.hidden=false;
      if(row.image.credit){
        source.href=row.image.credit;
        source.onclick=null;
      }else if(credit){
        if(!credit.id)credit.id='credit-'+row.target+'-'+row.num;
        source.href='#'+credit.id;
        source.onclick=e=>{
          e.preventDefault();
          const d=credit.closest('details');
          if(d)d.open=true;
          credit.scrollIntoView({block:'center'});
        };
      }else source.hidden=true;
    }
    prev.disabled=index===0;
    next.disabled=index===rows.length-1;
    count.textContent=fa(index+1)+' از '+fa(rows.length);
  }
  function pick(index){
    if(!rows[index])return;
    show(index);
    choose?.(rows[index]);
  }
  function set(stops){
    rows=stops;
    rail.replaceChildren(...stops.map((s,i)=>{
      const b=el('button','rail-item');
      b.type='button';
      b.append(el('span','rail-num',fa(s.num)),el('span','rail-label',s.short||s.label));
      b.onclick=()=>pick(i);
      return b;
    }));
    footer.hidden=stops.length<2;
    show(0);
  }
  return {set,show,host};
}
