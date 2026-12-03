/* Карточка аромата в стиле «Новинки»: открывается по нажатию на фото или на кнопку «Карточка аромата». Данные — cards.js (window.CARDS). */
(function(){
  const C=window.CARDS||{},e=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const PL={top:'Верхние',heart:'Средние',base:'Базовые',all:'Ноты'};
  window.cardOf=d=>C[d.category+'|'+d.number];
  window.isNew=d=>{const c=cardOf(d);return !!(c&&c.new)};
  /* оформление как в клиентском каталоге: сочное поле, крупное имя, флакон на серой студии, наклейки нот */
  const HUES=['cherry','tangerine','lilac','lime','cobalt','bubble','amber'];
  const HUE_RULES=[
    ['cherry',/вишн|черешн|малин|клубник|земляник|пион|^роза|дамасская роза|питахай|франжипан|гранат|ягод|личи|ревен|смородин|ежевик|красн/],
    ['tangerine',/^апельсин$|красный апельсин|сицилийский апельсин|мандарин|грейпфрут|персик|абрикос|мёд|^мед|манго|папай|шафран|корица|кардамон|имбир|гвоздик|перец|юдзу|клементин|цитрус/],
    ['lilac',/лаванд|фиалк|ирис|слив|гелиотроп|лотос|глицин|сирен|черник|голубик|орхиде|шалфей/],
    ['lime',/яблок|бергамот|лайм|лимон|мят|^чай|зелён|зелен|огур|базилик|груш|бамбук|трав|листь|инжир|фисташ|петитгрейн|ананас/],
    ['cobalt',/морск|озон|водн|соль|^лёд|^лед|минерал|аквати|ветивер|кедр|пачул|^кожа|ладан|амброксан|мох|^уд$|можжевел|полын/],
    ['bubble',/сахарн|маршмел|сахар|пудр|мускус|жасмин|магноли|тубероз|апельсиновый цвет|цветок апельсин|флердоранж|нарцисс|ландыш|хлоп|сливк|молок|кокос|гардени|розовый/],
    ['amber',/ванил|карамел|какао|шоколад|кофе|тонка|пралине|бензоин|амбр(?!окс)|^ром$|коньяк|бренди|сандал|орех|миндал|табак|ириск|сухофрукт|финик|ладанник/]];
  const COL_HUE={pink:['cherry','bubble'],green:['lime'],brown:['amber'],yellow:['tangerine','amber'],mauve:['lilac']};
  const hueOf=(notes,col,extra)=>{const sc={};HUES.forEach(h=>sc[h]=0);
    notes.forEach((n,i)=>{const r=HUE_RULES.find(x=>x[1].test(String(n||'').toLowerCase().trim()));if(r)sc[r[0]]+=i===0?4:3});
    (extra||[]).forEach(n=>{const r=HUE_RULES.find(x=>x[1].test(String(n).toLowerCase().trim()));if(r)sc[r[0]]+=1});
    (COL_HUE[col]||[]).forEach((h,i)=>sc[h]+=i===0?2:1);return HUES.slice().sort((a,b)=>sc[b]-sc[a])};
  const cap=s=>{s=String(s||'');return s?s[0].toUpperCase()+s.slice(1):s};
  const norm=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^0-9a-zа-я]+/gi,' ').trim();
  const SECN={'ЖЕНСКИЕ':'Женские','МУЖСКИЕ':'Мужские','УНИСЕКС':'Унисекс','ПРЕМИУМ':'Премиум'};
  const TIERN={top:'Верхние ноты',heart:'Ноты сердца',base:'Базовые ноты',all:'Все ноты'};
  const split2=(nm,brand)=>{let n=String(nm||'').trim();const b=String(brand||'').trim(),low=n.toLowerCase();
    if(b){const bl=b.toLowerCase(),last=bl.split(/\s+/).pop();
      if(low.indexOf(bl+' ')===0)n=n.slice(b.length).trim();else if(low.indexOf('by '+bl+' ')===0)n=n.slice(b.length+3).trim();
      else if(last.length>2&&low.indexOf(last+' ')===0)n=n.slice(last.length).trim();}
    if(!n)n=nm;const w=n.split(/\s+/);if(w.length===1)return[n,''];let best=1,bd=1e9;
    for(let i=1;i<w.length;i++){const d=Math.abs(w.slice(0,i).join(' ').length-w.slice(i).join(' ').length);if(d<bd){bd=d;best=i}}
    return[w.slice(0,best).join(' '),w.slice(best).join(' ')]};
  const fit=()=>{const v=$('dCard').querySelector('.dc-vis');if(!v)return;const g=[...v.querySelectorAll('.dc-g')],max=matchMedia('(min-width:1080px)').matches?150:96;
    const sz=g.map(el=>{const sp=el.querySelector('span');el.style.fontSize='100px';const w=sp.offsetWidth;return w?Math.max(18,Math.min(max,Math.floor(el.clientWidth*100/w*.96))):max});
    g.forEach((el,i)=>el.style.fontSize=sz[i]+'px');v.style.setProperty('--gs',(sz[0]||80)+'px');v.style.setProperty('--gs2',(sz[1]||sz[0]||80)+'px')};
  addEventListener('resize',()=>{if($('dCard').open)fit()});
  window.openCard=k=>{
    const c=C[k],d=DATA.find(x=>x.category+'|'+x.number===k);if(!c||!d)return;
    const pyr=(c.pyr||[]).filter(p=>Array.isArray(p)&&p[1]),notes=(c.notes||[]).slice(0,3),ph=(c.ph||[]).slice(0,3);
    const hs=hueOf(notes,c.col,String((pyr[0]||[])[1]||'').split(',')),hue=hs[0],hue2=hs.find(h=>h!==hue&&h!=='cobalt')||'lilac';
    /* фото ноты — к своему ярусу пирамиды */
    const tierOf=notes.map(n=>{const q=norm(n),hit=q&&pyr.find(p=>(' '+norm(p[1])+' ').indexOf(' '+q+' ')!==-1);return hit?hit[0]:''});
    const used=new Set();
    const tiers=pyr.map(p=>{const i=tierOf.findIndex((t,j)=>t===p[0]&&ph[j]&&!used.has(j));if(i!==-1)used.add(i);
      const h=hueOf(String(p[1]).split(','),'')[0];
      return `<div class="dc-tier hx-${h}">${i!==-1?`<figure><img alt="" loading="lazy" src="${e(ph[i])}"><figcaption>${e(cap(notes[i]||''))}</figcaption></figure>`:''}<div><h4>${TIERN[p[0]]||'Ноты'}</h4><p>${e(cap(p[1]))}</p></div></div>`}).join('');
    const [l1,l2]=split2(d.nm,c.brand);
    const nst=[0,1,2].map(i=>ph[i]?`<figure class="dc-nst n${i}"><span><img alt="" src="${e(ph[i])}"></span>${notes[i]?`<figcaption>${e(notes[i])}</figcaption>`:''}</figure>`:'').join('');
    const fact=(l,v)=>v?`<div><dt>${l}</dt><dd>${e(cap(v))}</dd></div>`:'';
    const stk=(s,cls)=>String(s||'').split(/,\s*/).filter(Boolean).map((x,i)=>`<span class="dc-stk ${cls}" style="--r:${(i%2?1.5:-2)}deg">${e(x)}</span>`).join('');
    const tip=window.TIPS&&TIPS[k];
    const dlg=$('dCard');dlg.className='dc';
    dlg.innerHTML=`<div class="dc-sheet" tabindex="-1">
<div class="dc-top"><button class="dc-rb" type="button" data-close aria-label="Закрыть">×</button></div>
<div class="dc-grid"><div class="dc-vis hx-${hue}">
<p class="dc-g g1" aria-hidden="true"><span>${e(l1)}</span></p><div class="dc-stage"></div>
<div class="dc-btl">${c.bt?`<img class="nc-bt" alt="Флакон ${e(d.nm)}" src="${e(c.bt)}" onerror="this.remove()">`:''}</div>${nst}
${l2?`<p class="dc-g g2" aria-hidden="true"><span>${e(l2)}</span></p>`:''}</div>
<div class="dc-story"><div class="dc-stks">${c.new?'<span class="dc-stk dc-new" style="--r:-3deg">Новинка</span>':''}<span class="dc-stk hx-${hue2}" style="--r:2deg">${e(SECN[d.category]||d.category)}</span><span class="dc-stk dc-code" style="--r:-1.5deg">${e(d.number)}</span></div>
<h2 class="dc-name">${e(d.nm)}</h2>${c.pr?`<p class="dc-pr">Как читается: <b>${e(c.pr)}</b></p>`:''}
${c.dir?`<div class="dc-pills">${String(c.dir).split(/\s*·\s*/).map(x=>`<span>${e(x)}</span>`).join('')}</div>`:''}
<dl class="dc-facts">${fact('Производитель',c.brand)}${fact('Пол',c.sex)}${fact('Тип',String(c.type||'').replace(/\s*\/\s*/g,' и '))}</dl>
${tiers?`<section class="dc-sec"><h3 class="dc-h">Пирамида</h3>${tiers}</section>`:''}
${c.sound?`<section class="dc-sec"><h3 class="dc-h">Как звучит</h3><div class="dc-sound hx-${hue2}"><p>${e(c.sound)}</p></div></section>`:''}
${c.season||c.occ||c.style?`<section class="dc-sec"><h3 class="dc-h">Кому подойдёт</h3>${c.season?`<p class="dc-l">Сезон</p><div class="dc-stks2">${stk(c.season,'dc-w')}</div>`:''}${c.occ?`<p class="dc-l">Случай</p><div class="dc-stks2">${stk(c.occ,'hx-'+hue)}</div>`:''}${c.style?`<p class="dc-l">Стиль</p><p class="dc-who">${e(cap(c.style))}</p>`:''}</section>`:''}
${c.mkt?`<section class="dc-sec"><h3 class="dc-h">Маркетинговое описание</h3><p class="dc-mk">${e(c.mkt)}</p></section>`:''}
${c.ok||!(typeof admin!=='undefined'&&admin)?'':'<p class="dc-dr">Черновик: текст составлен по нотам, проверьте перед использованием.</p>'}
<div class="dc-cta">${tip?`<button class="dc-btn" type="button" data-ctip="${e(k)}">Как продать</button>`:''}<button class="dc-btn dc-sec2" type="button" data-close>Закрыть</button></div>
</div></div></div>`;
    dlg.showModal();fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(dlg.open)fit()});
    const sh=dlg.querySelector('.dc-sheet');sh.scrollTop=0;dlg.classList.remove('dc-past');sh.onscroll=()=>dlg.classList.toggle('dc-past',sh.scrollTop>(innerHeight*.45));sh.focus({preventScroll:true})};
  /* «Новинки» — отдельная кнопка рядом с «Закладками» */
  const nn=Object.values(C).filter(x=>x.new).length,nt=document.createElement('button');
  nt.type='button';nt.className='favtog newtog';window.onlyNew=false;
  const sync=()=>{nt.innerHTML=`<span>${window.onlyNew?'Показать все ароматы':'Новинки'}</span><b>${nn}</b>`;nt.setAttribute('aria-pressed',window.onlyNew)};
  nt.onclick=()=>{window.onlyNew=!window.onlyNew;sync();render()};sync();
  const at=document.getElementById('notes');if(at&&nn)at.insertAdjacentElement('afterend',nt);
  document.addEventListener('click',ev=>{
    const t=ev.target;
    const ob=t.closest&&t.closest('[data-card]');if(ob){ev.preventDefault();ev.stopPropagation();openCard(ob.dataset.card);return}
    const tb=t.closest&&t.closest('[data-ctip]');if(tb){$('dCard').close();openTip(tb.dataset.ctip);return}
    const bt=t.closest&&t.closest('#dCard .nc-bt');if(bt){$('zImg').src=bt.src;$('dZoom').showModal();return}
    if(t.closest&&t.closest('#dCard [data-close]'))$('dCard').close();
    if(t.id==='dCard')$('dCard').close()},true);
})();

/* защита фото: нет «сохранить как», копирования, перетаскивания и печати */
(function(){const hit=e=>{const t=e.target;return t&&t.closest&&t.closest('img,svg,.art,.nc-top,.nc-bt,.dc-vis,#dCard,#dZoom')};
  document.addEventListener('contextmenu',e=>{if(hit(e))e.preventDefault()},true);
  document.addEventListener('dragstart',e=>{if(hit(e))e.preventDefault()},true);
  document.addEventListener('copy',e=>{const s=getSelection();if(s.rangeCount&&s.getRangeAt(0).cloneContents().querySelector('img'))e.preventDefault()},true);
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&/^[sp]$/i.test(e.key))e.preventDefault()},true);
})();
