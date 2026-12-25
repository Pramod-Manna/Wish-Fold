(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  {
    let x=innerWidth*.5,y=innerHeight*.4,targetX=x,targetY=y,frame=0;
    const root=document.documentElement;
    const follow=()=>{x+=(targetX-x)*.19;y+=(targetY-y)*.19;root.style.setProperty('--pointer-x',`${x.toFixed(1)}px`);root.style.setProperty('--pointer-y',`${y.toFixed(1)}px`);if(Math.abs(targetX-x)+Math.abs(targetY-y)>.6)frame=requestAnimationFrame(follow);else frame=0;};
    document.addEventListener('pointermove',event=>{if(event.pointerType==='touch')return;targetX=event.clientX;targetY=event.clientY;if(!frame)frame=requestAnimationFrame(follow);},{passive:true});
    window.addEventListener('resize',()=>{targetX=Math.min(targetX,innerWidth);targetY=Math.min(targetY,innerHeight);if(!frame)frame=requestAnimationFrame(follow);},{passive:true});
  }
  const KEY = 'wishfold-standalone-v1';
  const colors = ['#f6d8d1','#f3e3a7','#dfd5f3','#d7edf0','#dce8d4','#f2d8e4','#f8ddc6','#d8e4f5','#f5edb7','#eadcf0','#d9ebe6','#e3e4c9','#e8c7c1','#d4e6df'];
  const stickers = ['🎂','🎈','✨','🌷','💌','🦋','🎁','🧡','🎉','🌼','💐','⭐','🌸','☀️','♡','🍰','🕯️','🪻','☁️','🪷'];
  const templates = [
    {id:'keepsake',name:'Keepsake',paper:'#d9edf0',ink:'#473e50',accent:'#dc796d',font:'classic',frame:'square'},
    {id:'midnight',name:'After hours',paper:'#1e3046',ink:'#f6e9ca',accent:'#efb76f',font:'modern',frame:'soft'},
    {id:'garden',name:'Garden party',paper:'#e4eadc',ink:'#344c43',accent:'#ca7180',font:'script',frame:'circle'},
    {id:'confetti',name:'Party pop',paper:'#f4d0c8',ink:'#522f4d',accent:'#ee5f87',font:'display',frame:'square'}
  ];
  const occasionDefaults = {
    'Birthday': ['Happy birthday','Make a wish, make it yours.'],
    'Anniversary': ['Happy anniversary','Here’s to all the little things that make us us.'],
    'Thank you': ['Thank you','For showing up, and making the ordinary brighter.'],
    'Wedding': ['For the happy couple','Wishing you a lifetime of choosing each other.'],
    'Festive': ['Season’s greetings','Wishing you warm light, good company, and a little extra joy.'],
    'Graduation': ['You did it!','Here’s to the hard work, the brave leap, and everything ahead.'],
    'New baby': ['Hello, little one','A tiny new person, and a whole lot of love.'],
    'Just because': ['Just because','No big reason. Just wanted you to know I’m thinking of you.']
  };
  let state = {
    occasion:'Birthday', color:colors[3], template:'keepsake', font:'classic', frame:'square', stickerSize:1, page:'cover', open:false, name:'Maya', cover:'Happy birthday',
    message:'Hope your day is filled with all the little things that make you smile.', from:'With love, Alex',
    photo:'', photoName:'', zoom:1, cropX:50, cropY:50,
    boxes:{cover:{x:12,y:16,w:76,h:68},note:{x:8,y:15,w:84,h:73}},
    stickers:{cover:[],inside:[]}
  };
  let toastTimer,videoPhotos=[],videoPhotoIndex=0;
  const videoConfig={title:'Happy Birthday',message:'Wishing you a day full of laughter, lovely surprises, and everything you love most.',signature:'With love',font:'serif',theme:'plum',photo:{x:12,y:10,w:76,h:42},wish:{x:9,y:57,w:82,h:33},stickers:[]};
  const stage = $('#cardStage');
  const stageCard = $('.card-spread', stage);
  const safeParse = (raw) => { try { return JSON.parse(raw); } catch { return null; } };
  const mergeSaved = () => {
    const v = safeParse(localStorage.getItem(KEY)); if (!v) return;
    state = {...state,...v, boxes:{...state.boxes,...v.boxes}, stickers:{...state.stickers,...v.stickers}};
  };
  const persist = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      $('#saveStatus').textContent = 'Saved on this device';
    } catch { $('#saveStatus').textContent = 'Storage full · download your card'; }
  };
  const toast = (message) => {
    const t = $('#toast'); t.textContent = message; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  };
  const applyBox = (kind) => {
    const el = kind === 'cover' ? $('#coverBox') : $('#noteBox'); const b = state.boxes[kind];
    Object.assign(el.style,{left:b.x+'%',top:b.y+'%',width:b.w+'%',height:b.h+'%'});
  };
  const render = () => {
    document.documentElement.style.setProperty('--card',state.color);
    stage.dataset.page = state.page; stage.classList.toggle('open',state.open);
    stage.dataset.template=state.template;stage.dataset.font=state.font;stage.dataset.frame=state.frame;
    $$('.template-choice').forEach(b=>b.classList.toggle('active',b.dataset.template===state.template));
    $('#openCard').textContent = state.open ? 'Close card ↙' : 'Open card ↗';
    $$('.page-tab').forEach(btn => { const active=btn.dataset.page===state.page; btn.classList.toggle('active',active); btn.setAttribute('aria-selected',String(active)); });
    $('#previewName').textContent = state.name ? state.name + (/[,.!?]$/.test(state.name)?'':',') : 'someone lovely,';
    $('#insideName').textContent = state.name || 'someone lovely'; $('#coverName').textContent = state.name || 'someone lovely';
    $('#coverTitle').textContent = state.cover || 'A little note';
    $('#insideTitle').textContent = state.cover || occasionDefaults[state.occasion]?.[0] || 'A little note';
    $('#previewMessage').textContent = state.message; $('#previewFrom').textContent = state.from;
    $('#nameInput').value=state.name; $('#coverInput').value=state.cover; $('#messageInput').value=state.message; $('#fromInput').value=state.from;
    $('#charCount').textContent=state.message.length;
    $('#fontSelect').value=state.font;$('#frameSelect').value=state.frame;$('#stickerSizeSlider').value=state.stickerSize;
    $$('.occasion-chip').forEach(b=>b.classList.toggle('active',b.dataset.occasion===state.occasion));
    $$('.moment-card').forEach(b=>b.classList.toggle('selected',b.dataset.occasion===state.occasion));
    $$('.swatch').forEach(b=>b.classList.toggle('active',b.dataset.color===state.color));
    const img=$('#previewPhoto'), frame=$('#photoFrame');
    if(state.photo){ img.src=state.photo; frame.classList.add('has-photo'); $('#cropTools').hidden=false; $('#uploadTitle').textContent=state.photoName||'Change your photo'; }
    else { img.removeAttribute('src'); frame.classList.remove('has-photo'); $('#cropTools').hidden=true; $('#uploadTitle').textContent='Choose a photo'; }
    img.style.transform=`translate(${(50-state.cropX)*0.55}%, ${(50-state.cropY)*0.55}%) scale(${state.zoom})`;
    $('#zoomSlider').value=state.zoom; $('#xSlider').value=state.cropX; $('#ySlider').value=state.cropY;
    applyBox('cover'); applyBox('note'); renderStickers('cover'); renderStickers('inside');
    $('#stickerCount').textContent=`${state.stickers[state.page].length} on this side`;
    $('#previewCaption').textContent=state.open?'The inside, made just for them.':'A little note, waiting to be opened.';
  };
  function renderStickers(page){
    const layer=page==='cover'?$('#coverStickers'):$('#insideStickers'); layer.replaceChildren();
    state.stickers[page].forEach((item,index)=>{
      if(!Number.isFinite(item.size))item.size=state.stickerSize;
      const el=document.createElement('div'); el.className='sticker'; el.textContent=item.char;
      el.style.left=item.x+'%';el.style.top=item.y+'%';el.style.transform=`translate(-50%,-50%) rotate(${item.rot||0}deg)`;el.dataset.index=index;el.title='Drag to move';
      el.style.fontSize=(25*item.size)+'px';el.style.width=(32*item.size)+'px';el.style.height=(32*item.size)+'px';
      const remove=document.createElement('button');remove.type='button';remove.className='sticker-remove';remove.textContent='×';remove.setAttribute('aria-label',`Remove ${item.char} sticker`);remove.title='Remove sticker';
      remove.addEventListener('click',event=>{event.stopPropagation();state.stickers[page].splice(index,1);persist();render();});
      const resize=document.createElement('button');resize.type='button';resize.className='sticker-resize';resize.textContent='↘';resize.setAttribute('aria-label',`Resize ${item.char} sticker`);resize.title='Drag to resize';
      el.append(remove,resize);layer.append(el);makeDraggable(el,layer,(x,y)=>{item.x=x;item.y=y;persist();});makeStickerResizable(resize,el,layer,item);
    });
    $('#stickerList').replaceChildren(...state.stickers[page].map((item,index)=>{
      const b=document.createElement('button');b.className='sticker-chip';b.type='button';b.textContent=`${item.char} ×`;b.title='Remove sticker';b.onclick=()=>{state.stickers[page].splice(index,1);persist();render();};return b;
    }));
  }
  function makeDraggable(el,parent,onMove){
    el.addEventListener('pointerdown',e=>{
      if(e.target.closest('.resize-handle,.sticker-remove,.sticker-resize'))return;
      e.preventDefault();el.setPointerCapture(e.pointerId);
      const rect=parent.getBoundingClientRect(), startX=e.clientX, startY=e.clientY;
      const initialX=parseFloat(el.style.left)||0, initialY=parseFloat(el.style.top)||0;
      const move=ev=>{const x=Math.max(0,Math.min(100,initialX+(ev.clientX-startX)/rect.width*100));const y=Math.max(0,Math.min(100,initialY+(ev.clientY-startY)/rect.height*100));el.style.left=x+'%';el.style.top=y+'%';onMove(x,y);};
      const up=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);persist();};
      el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
    });
  }
  function makeStickerResizable(handle,sticker,parent,item){
    handle.addEventListener('pointerdown',event=>{
      event.preventDefault();event.stopPropagation();handle.setPointerCapture(event.pointerId);
      const rect=parent.getBoundingClientRect(),startX=event.clientX,startY=event.clientY,startSize=item.size,base=Math.max(48,Math.min(rect.width,rect.height)*.32);
      const move=ev=>{const delta=((ev.clientX-startX)+(ev.clientY-startY))*.5;item.size=Math.max(.55,Math.min(2.6,startSize+delta/base));sticker.style.fontSize=`${25*item.size}px`;sticker.style.width=`${32*item.size}px`;sticker.style.height=`${32*item.size}px`;};
      const up=()=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',up);handle.removeEventListener('pointercancel',up);persist();};
      handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',up);handle.addEventListener('pointercancel',up);
    });
  }
  function makeBoxDraggable(el,parent,kind){
    el.addEventListener('pointerdown',e=>{
      if(e.target.closest('.resize-handle'))return;
      e.preventDefault();el.setPointerCapture(e.pointerId);
      const rect=parent.getBoundingClientRect(),b=state.boxes[kind],sx=e.clientX,sy=e.clientY,ix=b.x,iy=b.y;
      const move=ev=>{b.x=Math.max(0,Math.min(100-b.w,ix+(ev.clientX-sx)/rect.width*100));b.y=Math.max(0,Math.min(100-b.h,iy+(ev.clientY-sy)/rect.height*100));applyBox(kind);};
      const up=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);persist();};
      el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
    });
  }
  function makeResizable(handle,parent,kind){
    handle.addEventListener('pointerdown',e=>{
      e.preventDefault();e.stopPropagation();handle.setPointerCapture(e.pointerId);
      const rect=parent.getBoundingClientRect(),b=state.boxes[kind],sx=e.clientX,sy=e.clientY,iw=b.w,ih=b.h;
      const move=ev=>{b.w=Math.max(28,Math.min(98,iw+(ev.clientX-sx)/rect.width*100));b.h=Math.max(28,Math.min(96,ih+(ev.clientY-sy)/rect.height*100));b.x=Math.min(b.x,100-b.w);b.y=Math.min(b.y,100-b.h);applyBox(kind);};
      const up=()=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',up);handle.removeEventListener('pointercancel',up);persist();};
      handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',up);handle.addEventListener('pointercancel',up);
    });
  }
  function switchPage(page){state.page=page; if(page==='inside')state.open=true; else state.open=false;render();persist();}
  const palette=$('#palette'); colors.forEach(color=>{const b=document.createElement('button');b.type='button';b.className='swatch';b.style.background=color;b.dataset.color=color;b.setAttribute('aria-label',`Use ${color} card color`);b.onclick=()=>{state.color=color;persist();render();};palette.append(b);});
  const templatePicker=$('#templatePicker');templates.forEach(t=>{const b=document.createElement('button');b.type='button';b.className='template-choice';b.dataset.template=t.id;b.innerHTML=`<span class="template-mini" style="--mini-paper:${t.paper};--mini-accent:${t.accent}"><i></i><b></b></span><small>${t.name}</small>`;b.setAttribute('aria-label',`Use ${t.name} template`);b.onclick=()=>{state.template=t.id;state.color=t.paper;state.font=t.font;state.frame=t.frame;persist();render();};templatePicker.append(b);});
  const stickerPicker=$('#stickerPicker'); stickers.forEach(char=>{const b=document.createElement('button');b.type='button';b.className='sticker-choice';b.textContent=char;b.setAttribute('aria-label',`Add ${char} sticker to ${state.page} page`);b.onclick=()=>{state.stickers[state.page].push({char,x:50+(Math.random()*20-10),y:52+(Math.random()*20-10),rot:Math.random()*12-6,size:state.stickerSize});persist();render();};stickerPicker.append(b);});
  mergeSaved();if(!location.hash.startsWith('#card=')){state.open=false;state.page='cover';}render();
  makeBoxDraggable($('#coverBox'),$('.cover-face'),'cover');makeBoxDraggable($('#noteBox'),$('.inside-left'),'note');
  makeResizable($('.cover-box .resize-handle'),$('.cover-face'),'cover');makeResizable($('.note-box .resize-handle'),$('.inside-left'),'note');
  $$('.page-tab').forEach(b=>b.addEventListener('click',()=>switchPage(b.dataset.page)));
  $('#openCard').addEventListener('click',()=>{state.open=!state.open;state.page=state.open?'inside':'cover';render();persist();});
  $('#clearStickers').addEventListener('click',()=>{state.stickers[state.page]=[];persist();render();});
  $$('.occasion-chip,.moment-card').forEach(b=>b.addEventListener('click',()=>{state.occasion=b.dataset.occasion;state.cover=occasionDefaults[state.occasion][0];$('#coverInput').value=state.cover;persist();render();}));
  [['nameInput','name'],['coverInput','cover'],['messageInput','message'],['fromInput','from']].forEach(([id,key])=>$('#'+id).addEventListener('input',e=>{state[key]=e.target.value;if(key==='message')$('#charCount').textContent=state.message.length;renderPreviewOnly();persist();}));
  function renderPreviewOnly(){
    $('#previewName').textContent=state.name?state.name+( /[,.!?]$/.test(state.name)?'':','):'someone lovely,';
    $('#insideName').textContent=state.name||'someone lovely';$('#coverName').textContent=state.name||'someone lovely';$('#coverTitle').textContent=state.cover||'A little note';$('#insideTitle').textContent=state.cover||'A little note';$('#previewMessage').textContent=state.message;$('#previewFrom').textContent=state.from;
  }
  $('#photoInput').addEventListener('change',async e=>{
    const file=e.target.files?.[0];if(!file)return;
    if(!file.type.startsWith('image/')){toast('Choose an image file to add.');return;}
    try{const data=await compressImage(file);state.photo=data;state.photoName=file.name;state.zoom=1;state.cropX=50;state.cropY=50;persist();render();toast('Your photo is on the card.');}
    catch{toast('That photo could not be opened. Try another image.');}
    e.target.value='';
  });
  function compressImage(file){return new Promise((resolve,reject)=>{const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{URL.revokeObjectURL(url);const max=1500,scale=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/jpeg',.83));};img.onerror=()=>{URL.revokeObjectURL(url);reject();};img.src=url;});}
  $('#removePhoto').addEventListener('click',()=>{state.photo='';state.photoName='';persist();render();});
  [['zoomSlider','zoom'],['xSlider','cropX'],['ySlider','cropY']].forEach(([id,key])=>$('#'+id).addEventListener('input',e=>{state[key]=Number(e.target.value);render();persist();}));
  $('#fontSelect').addEventListener('change',e=>{state.font=e.target.value;persist();render();});
  $('#frameSelect').addEventListener('change',e=>{state.frame=e.target.value;persist();render();});
  $('#stickerSizeSlider').addEventListener('input',e=>{state.stickerSize=Number(e.target.value);persist();});
  $('#copyLink').addEventListener('click',async()=>{
    const share={...state,photo:''};const hash=btoa(unescape(encodeURIComponent(JSON.stringify(share))));const url=location.href.split('#')[0]+'#card='+hash;
    try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(url);else throw new Error('Clipboard API unavailable');toast('Card link copied. Photos stay on your device.');return;}catch{}
    const field=document.createElement('textarea');field.value=url;field.setAttribute('readonly','');field.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';document.body.append(field);field.select();field.setSelectionRange(0,field.value.length);
    let copied=false;try{copied=document.execCommand('copy');}catch{}field.remove();
    if(copied)toast('Card link copied. Photos stay on your device.');else{window.prompt('Copy your Wishfold card link:',url);toast('Your card link is ready to copy. Photos stay on your device.');}
  });
  const hero=$('#top'),heroPin=$('#heroPin'),heroBackdrop=$('#heroBackdrop'),heroCopy=$('#heroCopy');
  const cutout=$('#wordCutout'),outline=$('#wordOutline'),entryCards=$$('[data-entry-card]');
  const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
  const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
  const updateStoryScroll=()=>{
    const travel=Math.max(1,hero.offsetHeight-heroPin.offsetHeight);
    const progress=clamp((scrollY-hero.offsetTop)/travel);
    const zoom=1+4.4*ease(progress/.44);
    cutout.style.transform=`scale(${zoom.toFixed(3)})`;outline.style.transform=`scale(${zoom.toFixed(3)})`;
    const curtain=1-ease((progress-.32)/.2);
    $('.hero-word-mask').style.opacity=curtain.toFixed(3);
    const back=ease(progress/.52);
    heroBackdrop.style.opacity='1';
    heroBackdrop.style.transform=`scale(${(.95+.05*back).toFixed(3)})`;
    $('.backdrop-kicker').style.opacity=ease((progress-.51)/.12).toFixed(3);
    const copy=ease((progress-.52)/.15);
    heroCopy.style.opacity=copy.toFixed(3);heroCopy.style.transform=`translateY(${(42*(1-copy)).toFixed(1)}px)`;heroCopy.style.pointerEvents=copy>.85?'auto':'none';heroCopy.inert=copy<.85;heroCopy.setAttribute('aria-hidden',String(copy<.85));
    entryCards.forEach((card,index)=>{
      const rise=ease((progress-(.52+index*.025))/.15);
      const turn=ease((progress-(.68+index*.035))/.17);
      card.style.setProperty('--entry-opacity',rise.toFixed(3));
      card.style.setProperty('--entry-rise',`${(160*(1-rise)).toFixed(1)}px`);
      card.style.setProperty('--entry-open',`${(-168*turn).toFixed(1)}deg`);
      card.style.setProperty('--entry-scale','1');
      card.style.setProperty('--entry-shift',`${(-50*(1-turn)).toFixed(2)}%`);
      card.style.setProperty('--inside-reveal',ease((turn-.38)/.28).toFixed(3));
    });
    const chapter=progress<.32?['00','ARRIVAL']:progress<.52?['01','REVEAL']:progress<.70?['02','A NOTE']:progress<.86?['03','LIFT OFF']:['04','OPEN'];$('#entryChapter').textContent=chapter[0];$('#entryLabel').textContent=chapter[1];
    const max=document.documentElement.scrollHeight-innerHeight;$('#scrollProgress').style.width=(max>0?scrollY/max*100:0)+'%';
    updateChapters();
  };
  const chapterPanels=$$('[data-scroll-panel]').map(section=>({section,pin:$('.chapter-pin',section),content:$('.chapter-content',section)}));
  const videoStudio=$('#videoStudio');
  function updateVideoStudioMotion(){
    if(!videoStudio)return;
    const top=videoStudio.getBoundingClientRect().top,viewport=innerHeight;
    const reveal=(start,end)=>ease((viewport*start-top)/(viewport*(start-end)));
    const heading=reveal(.96,.68),preview=reveal(.91,.48),controls=reveal(.86,.38);
    videoStudio.style.setProperty('--studio-heading',heading.toFixed(3));
    videoStudio.style.setProperty('--studio-preview',preview.toFixed(3));
    videoStudio.style.setProperty('--studio-controls',controls.toFixed(3));
    $$('.video-control-group',videoStudio).forEach((group,i)=>{
      const groupTop=top+group.offsetTop;
      const amount=ease((viewport*(.9-i*.025)-groupTop)/(viewport*.38));
      group.style.setProperty('--group-reveal',amount.toFixed(3));
    });
  }
  let makerPieces=[],pieceBases=[],flightTrails=[],makerMeasured=false;
  const initMakerPieces=()=>{
    makerPieces=$$('.maker-chapter [data-maker-piece]');
    makerPieces.forEach((el,i)=>{
      el.classList.add('orbit-piece');el.dataset.pieceIndex=i;
      el.classList.remove('envelope-content-visible');el.style.removeProperty('width');el.style.removeProperty('height');el.style.removeProperty('display');el.style.removeProperty('transition');
      el.style.setProperty('--piece-x','0px');el.style.setProperty('--piece-y','0px');el.style.setProperty('--piece-rot','0deg');el.style.setProperty('--piece-scale','.84');el.style.setProperty('--piece-opacity','0');el.style.setProperty('--envelope-open','0');el.style.setProperty('--envelope-content','0');
      if(!$('.envelope-seal',el)){const seal=document.createElement('span');seal.className='envelope-seal';seal.setAttribute('aria-hidden','true');seal.innerHTML='<i class="seal-wing wing-left"></i><b>♥</b><i class="seal-wing wing-right"></i>';el.prepend(seal);}
      if(!$('.envelope-glitter',el)){const glitter=document.createElement('span');glitter.className='envelope-glitter';glitter.setAttribute('aria-hidden','true');el.prepend(glitter);}
    });
    const glass=$('#siteGlass');
    flightTrails=makerPieces.map((el,i)=>{let trail=$(`.flight-path[data-trail="${i}"]`,glass);if(!trail){trail=document.createElement('span');trail.className='flight-path';trail.dataset.trail=String(i);glass.append(trail);}return trail;});
  };
  const pieceMetrics=()=>{
    const wasVisible=makerPieces.map(el=>el.classList.contains('envelope-content-visible'));
    makerPieces.forEach(el=>{el.classList.add('envelope-content-visible');el.style.setProperty('--envelope-open','1');el.style.setProperty('--envelope-content','1');Object.assign(el.style,{transition:'none',width:'100%',height:'auto',display:'block'});});
    const metrics=makerPieces.map(el=>{const r=el.getBoundingClientRect();return {el,x:r.left+r.width/2,y:r.top+r.height/2,width:r.width,height:el.scrollHeight,index:Number(el.dataset.pieceIndex),side:el.closest('.tool-rail')?0:1};});
    makerPieces.forEach((el,i)=>{if(!wasVisible[i])el.classList.remove('envelope-content-visible');el.style.removeProperty('transition');el.style.removeProperty('width');el.style.removeProperty('height');el.style.removeProperty('display');el.style.setProperty('--envelope-open','0');el.style.setProperty('--envelope-content','0');});
    return metrics;
  };
  
  function updateChapters(){
    updateVideoStudioMotion();
    chapterPanels.forEach(({section,pin,content})=>{
      const travel=Math.max(1,section.offsetHeight-pin.offsetHeight),progress=clamp((scrollY-section.offsetTop)/travel);
      section.style.setProperty('--scroll-progress',progress.toFixed(3));
      const reveal=ease((progress-.08)/.48);
      content.style.opacity=reveal.toFixed(3);content.style.transform=`translateY(${(36*(1-reveal)).toFixed(1)}px) scale(${(.97+.03*reveal).toFixed(3)})`;
      section.classList.toggle('chapter-active',progress>.01&&progress<.99);
      if(section.dataset.scrollPanel==='moments'){
        const heading=$('.section-heading',section);const headingIn=ease((progress-.08)/.38);heading.style.opacity=headingIn.toFixed(3);heading.style.transform=`translateY(${(28*(1-headingIn)).toFixed(1)}px)`;
        $$('.moment-card',section).forEach((card,i)=>{const show=ease((progress-(.31+i*.045))/.22);card.style.opacity=show.toFixed(3);card.style.transform=`translateY(${(75*(1-show)).toFixed(1)}px) rotate(${((-5+i*1.4)*(1-show)).toFixed(1)}deg)`;});
      }
      if(section.dataset.scrollPanel==='story'){
        const first=$('.chapter-rail',section),copy=$('.story-intro-copy',section),quote=$('.intro-quote',section);
        const firstIn=ease((progress-.08)/.37),quoteIn=ease((progress-.3)/.38);
        [first,copy].forEach(el=>{el.style.opacity=firstIn.toFixed(3);el.style.transform=`translateY(${(26*(1-firstIn)).toFixed(1)}px)`;});
        quote.style.opacity=quoteIn.toFixed(3);quote.style.transform=`translateY(${(38*(1-quoteIn)).toFixed(1)}px) scale(${(.94+.06*quoteIn).toFixed(3)})`;
      }
      if(section.dataset.scrollPanel==='personal'){
        const image=$('.personal-image',section),copy=$('.personal-copy',section),imageIn=ease((progress-.08)/.46),copyIn=ease((progress-.26)/.43);
        image.style.opacity=imageIn.toFixed(3);image.style.transform=`translateY(${(42*(1-imageIn)).toFixed(1)}px) scale(${(.9+.1*imageIn).toFixed(3)})`;
        copy.style.opacity=copyIn.toFixed(3);copy.style.transform=`translateY(${(35*(1-copyIn)).toFixed(1)}px)`;
      }
      if(section.dataset.scrollPanel==='maker'){
        if(progress>.005&&!makerMeasured){makerPieces.forEach(el=>{el.style.setProperty('--piece-x','0px');el.style.setProperty('--piece-y','0px');el.style.setProperty('--piece-rot','0deg');el.style.setProperty('--piece-scale','1');el.style.setProperty('--piece-opacity','1');});pieceBases=pieceMetrics();makerMeasured=true;}
        const shell=$('.maker-shell',section);
        shell.classList.toggle('orbit-settled',progress>.91);
        const card=stage.getBoundingClientRect(),cx=card.left+card.width/2,cy=card.top+card.height/2;
        const sources=[[-.12,-.18],[.5,-.22],[1.12,.2],[1.13,.82],[.5,1.18],[-.13,.78]];
        pieceBases.forEach(({el,x,y,width,height,index,side})=>{
          const [sx,sy]=sources[index],sourceX=sx*innerWidth,sourceY=sy*innerHeight;
          const stagger=index*.012,arrive=ease((progress-(.04+stagger))/.63),assemble=ease((progress-(.67+stagger*.35))/.28);
          const mergeX=cx+((index%3)-1)*12,mergeY=cy+(index<3?-1:1)*10;
          const movingX=sourceX+(mergeX-sourceX)*arrive,movingY=sourceY+(mergeY-sourceY)*arrive;
          const scatterX=movingX+(x-movingX)*assemble,scatterY=movingY+(y-movingY)*assemble;
          const tx=scatterX-x,ty=scatterY-y;
          el.style.setProperty('--piece-x',`${tx.toFixed(1)}px`);el.style.setProperty('--piece-y',`${ty.toFixed(1)}px`);
          el.style.setProperty('--piece-rot',`${((index%2?1:-1)*(16*(1-arrive)+9*(1-assemble))).toFixed(1)}deg`);
          el.style.setProperty('--piece-scale',(.84+.16*assemble).toFixed(3));
          const flight=arrive*(1-assemble),envelopeOpen=ease((assemble-.84)/.16),envelopeFade=1-envelopeOpen,tileWidth=Math.min(260,innerWidth*.78),tileHeight=tileWidth/1.62;el.style.setProperty('--flight-glitter',flight.toFixed(3));el.style.setProperty('--envelope-open',envelopeOpen.toFixed(3));el.style.setProperty('--envelope-content',envelopeOpen.toFixed(3));el.style.setProperty('--envelope-border-alpha',(.17*envelopeFade).toFixed(3));el.style.setProperty('--envelope-fill-alpha',(.08*envelopeFade).toFixed(3));el.style.setProperty('--envelope-shadow-alpha',(.13*envelopeFade).toFixed(3));el.style.setProperty('--envelope-highlight-alpha',(.16*envelopeFade).toFixed(3));el.style.setProperty('--content-lift',`${(7*envelopeFade).toFixed(1)}px`);el.style.width=`${(tileWidth+(width-tileWidth)*envelopeOpen).toFixed(1)}px`;el.style.height=`${(tileHeight+(height-tileHeight)*envelopeOpen).toFixed(1)}px`;
          const trail=flightTrails[index],trailX=scatterX-sourceX,trailY=scatterY-sourceY;trail.style.left=`${sourceX.toFixed(1)}px`;trail.style.top=`${sourceY.toFixed(1)}px`;trail.style.width=`${Math.hypot(trailX,trailY).toFixed(1)}px`;trail.style.transform=`rotate(${(Math.atan2(trailY,trailX)*180/Math.PI).toFixed(2)}deg)`;trail.style.opacity=flight.toFixed(3);
          el.style.setProperty('--piece-opacity',ease((progress-(.02+stagger))/.12).toFixed(3));
          el.classList.toggle('envelope-in-flight',flight>.04);
          el.classList.toggle('envelope-content-visible',envelopeOpen>.02);
        });
      }
    });
  }
  initMakerPieces();pieceBases=pieceMetrics();updateChapters();
  document.addEventListener('scroll',updateStoryScroll,{passive:true});window.addEventListener('resize',()=>{initMakerPieces();makerMeasured=false;pieceBases=pieceMetrics();updateStoryScroll();},{passive:true});updateStoryScroll();
  if(location.hash.startsWith('#card=')){try{const share=JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(6)))));state={...state,...share,photo:''};render();toast('Shared card loaded. Add your own photo to personalize it.');}catch{}}
  function loadPhoto(src){return new Promise(resolve=>{if(!src)return resolve(null);const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=src;});}
  function getTemplate(){return templates.find(t=>t.id===state.template)||templates[0];}
  function textFont(size,kind='serif'){
    if(state.font==='modern')return `600 ${size}px Arial,sans-serif`;
    if(state.font==='display')return `600 ${size}px Impact,'Arial Narrow',sans-serif`;
    if(state.font==='script')return `italic 500 ${size}px 'Brush Script MT','Segoe Script',cursive`;
    return kind==='sans'?`500 ${size}px Arial,sans-serif`:`500 ${size}px Georgia,serif`;
  }
  function drawExport(ctx,w,h,coverAngle,photoImg,cameraYaw=0.8){
    const CW=560,CH=360,HALF=CW/2,scale=w<h?1.78:.82,cx=w/2,groundY=h*.75,pitch=.34;
    const open=Math.max(0,Math.min(Math.PI*.56,coverAngle)),opening=open/(Math.PI*.56),theta=(Math.PI-open)/2,template=getTemplate();
    const ca=Math.cos(cameraYaw),sa=Math.sin(cameraYaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const project=(x,y,z)=>({x:cx+(x*ca-z*sa)*scale,y:groundY-y*cp*scale+(x*sa+z*ca)*sp*scale});
    const pagePoint=(phi,u,v,reverse=false)=>{const d=reverse?HALF-u:u;return [d*Math.cos(phi),CH-v,d*Math.sin(phi)];};
    const panel=(phi,paint)=>{
      const reverse=Math.cos(phi+cameraYaw)<0,p0=project(...pagePoint(phi,0,0,reverse)),p1=project(...pagePoint(phi,HALF,0,reverse)),p2=project(...pagePoint(phi,0,CH,reverse));
      const a=(p1.x-p0.x)/HALF,b=(p1.y-p0.y)/HALF,c=(p2.x-p0.x)/CH,d=(p2.y-p0.y)/CH;
      ctx.save();ctx.transform(a,b,c,d,p0.x,p0.y);ctx.beginPath();ctx.rect(0,0,HALF,CH);ctx.clip();
      ctx.shadowColor='#09070caf';ctx.shadowBlur=13;ctx.shadowOffsetY=7;ctx.fillStyle='#eee6df';roundRect(ctx,0,0,HALF,CH,9);ctx.fill();ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.fillStyle='#ffffff';ctx.strokeStyle='#ffffffa8';ctx.lineWidth=2;ctx.strokeRect(8,8,HALF-16,CH-16);paint(reverse);ctx.restore();
    };
    ctx.clearRect(0,0,w,h);
    const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#24202b');bg.addColorStop(.52,'#38303e');bg.addColorStop(1,'#191820');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    const floor=ctx.createRadialGradient(cx,groundY+24,8,cx,groundY+24,w*.48);floor.addColorStop(0,'#f2a5c922');floor.addColorStop(.45,'#b47dbd15');floor.addColorStop(1,'#17151c00');ctx.fillStyle=floor;ctx.fillRect(0,groundY-90,w,h-groundY+90);
    ctx.save();ctx.fillStyle='#08070c99';ctx.shadowColor='#000a';ctx.shadowBlur=42;ctx.beginPath();ctx.ellipse(cx,groundY+22,Math.min(w*.46,HALF*scale*1.35),38,0,0,Math.PI*2);ctx.fill();ctx.restore();
    ctx.save();ctx.strokeStyle='#ffffff18';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-w*.36,groundY+30);ctx.quadraticCurveTo(cx,groundY+53,cx+w*.36,groundY+30);ctx.stroke();ctx.restore();
    ctx.save();ctx.globalAlpha=.12;ctx.fillStyle='#f4d9c0';ctx.font="700 84px Impact,'Arial Narrow',sans-serif";ctx.textAlign='center';ctx.fillText('WISHFOLD',cx,h*.105);ctx.restore();
    for(let i=0;i<15;i++){const px=(i*137+80)%w,py=(i*83+42)%(groundY-140);ctx.fillStyle=i%3?'#eed5b733':'#f7a8a033';ctx.beginPath();ctx.arc(px,py,(i%3)+1,0,Math.PI*2);ctx.fill();}

    const coverPhi=theta-Math.PI;
    const reveal=ease((opening-.09)/.38),drawRightPage=()=>{if(reveal<=0)return;ctx.save();ctx.globalAlpha=reveal;panel(-theta,flip=>drawInsideRightPanel(ctx,HALF,CH,photoImg,template,flip));ctx.restore();};
    const drawTurningCover=()=>panel(coverPhi,reverse=>{
      const face=Math.cos(coverPhi+cameraYaw),frontVisibility=ease((face-.12)/.55),backVisibility=ease((-face-.12)/.55),coverBack=face<0;
      const grad=ctx.createLinearGradient(0,0,HALF,CH);grad.addColorStop(0,coverBack?'#fffaf2':state.color);grad.addColorStop(1,coverBack?'#eee3da':state.color);ctx.fillStyle=grad;roundRect(ctx,0,0,HALF,CH,9);ctx.fill();
      ctx.strokeStyle=coverBack?'#ddcfc9':'#ffffffb0';ctx.lineWidth=2;ctx.strokeRect(14,14,HALF-28,CH-28);ctx.strokeStyle='#ffffff70';ctx.lineWidth=1;ctx.strokeRect(22,22,HALF-44,CH-44);
      if(frontVisibility>0){ctx.save();ctx.globalAlpha=frontVisibility;const coverX=HALF/2,ink=contrastInk(state.color);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;ctx.font=textFont(18,'sans');ctx.fillText('A LITTLE SOMETHING',coverX,CH*.22);drawFittedText(ctx,state.cover||occasionDefaults[state.occasion][0],coverX,CH*.47,HALF*.76,CH*.25,49,25,ink);ctx.fillStyle=template.accent;ctx.font=textFont(36);ctx.fillText(state.template==='garden'?'❀':'✿',coverX,CH*.7);drawFittedText(ctx,`for ${state.name||'someone lovely'}`,coverX,CH*.84,HALF*.8,CH*.09,17,10,ink,'sans');drawStickerSet(ctx,reverse?state.stickers.cover.map(item=>({...item,x:100-item.x})):state.stickers.cover,0,0,HALF,CH);ctx.restore();}
      if(backVisibility>0){ctx.save();ctx.globalAlpha=backVisibility;const ink=contrastInk('#fffaf2');ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=template.accent;ctx.font=textFont(17,'sans');ctx.fillText('A NOTE, JUST FOR YOU',HALF/2,CH*.18);drawFittedText(ctx,state.message,HALF/2,CH*.51,HALF*.78,CH*.48,22,12,ink,'sans');drawFittedText(ctx,state.from,HALF/2,CH*.84,HALF*.8,CH*.08,16,10,ink);const insideLeft=state.stickers.inside.filter(item=>item.x<=50).map(item=>({...item,x:(reverse?100-(item.x*2):item.x*2)}));drawStickerSet(ctx,insideLeft,0,0,HALF,CH);ctx.restore();}
    });
    const coverDepth=Math.sin(coverPhi+cameraYaw),insideDepth=Math.sin(-theta+cameraYaw);
    if(coverDepth>=insideDepth){drawRightPage();drawTurningCover();}else{drawTurningCover();drawRightPage();}
    const seamTop=project(0,CH,0),seamBottom=project(0,0,0);ctx.strokeStyle='#ffffffb0';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(seamTop.x,seamTop.y);ctx.lineTo(seamBottom.x,seamBottom.y);ctx.stroke();
    ctx.textAlign='center';ctx.fillStyle='#f1e8f0';ctx.font='600 16px Arial,sans-serif';ctx.fillText('WISHFOLD  ·  MADE FOR SOMEONE',cx,h*.94);
  }
  function drawInsideRightPanel(ctx,half,height,photoImg,template,reverse=false){
    ctx.fillStyle=state.color;roundRect(ctx,0,0,half,height,9);ctx.fill();
    const x=70,y=37,w=half-140,h=175;ctx.save();ctx.fillStyle='#fff';roundRect(ctx,x-8,y-8,w+16,h+16,8);ctx.fill();
    ctx.beginPath();if(state.frame==='circle')ctx.arc(x+w/2,y+h/2,Math.min(w,h)/2,0,Math.PI*2);else ctx.roundRect(x,y,w,h,state.frame==='soft'?20:3);ctx.clip();ctx.fillStyle='#e8e8df';ctx.fillRect(x,y,w,h);
    if(photoImg){const box=w/h,ratio=photoImg.width/photoImg.height;let sw,sh,sx,sy;if(ratio>box){sh=photoImg.height/state.zoom;sw=sh*box;sx=(photoImg.width-sw)*state.cropX/100;sy=(photoImg.height-sh)*state.cropY/100;}else{sw=photoImg.width/state.zoom;sh=sw/box;sx=(photoImg.width-sw)*state.cropX/100;sy=(photoImg.height-sh)*state.cropY/100;}ctx.drawImage(photoImg,sx,sy,sw,sh,x,y,w,h);}else{ctx.textAlign='center';ctx.fillStyle=template.accent;ctx.font=textFont(48);ctx.fillText('✧',x+w/2,y+h/2);}ctx.restore();
    const ink=contrastInk(state.color);drawFittedText(ctx,state.cover||occasionDefaults[state.occasion][0],half/2,height*.69,half*.85,height*.14,29,17,ink);drawFittedText(ctx,`for ${state.name||'someone lovely'}  ♡`,half/2,height*.82,half*.86,height*.08,15,10,ink,'sans');
    const stickersOnPage=state.stickers.inside.filter(item=>item.x>50).map(item=>{const x=(item.x-50)*2;return {...item,x:reverse?100-x:x};});drawStickerSet(ctx,stickersOnPage,0,0,half,height);
  }
  function contrastInk(hex){const match=/^#?([0-9a-f]{6})$/i.exec(hex||'');if(!match)return '#342c3a';const n=parseInt(match[1],16),toLinear=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);},l=.2126*toLinear((n>>16)&255)+.7152*toLinear((n>>8)&255)+.0722*toLinear(n&255);return l<.39?'#fffaf2':'#342c3a';}
  function drawFittedText(ctx,text,cx,centerY,maxWidth,maxHeight,baseSize,minSize,color,kind='serif'){
    const words=String(text||'').trim().split(/\s+/).filter(Boolean);if(!words.length)return;let size=baseSize,lines=[];
    const layout=()=>{ctx.font=textFont(size,kind);lines=[];let line='';words.forEach(word=>{const next=line?`${line} ${word}`:word;if(ctx.measureText(next).width>maxWidth&&line){lines.push(line);line=word;}else line=next;});if(line)lines.push(line);};
    layout();while(size>minSize&&(lines.length*size*1.18>maxHeight||lines.some(line=>ctx.measureText(line).width>maxWidth))){size=Math.max(minSize,size-1);layout();}
    ctx.font=textFont(size,kind);ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';const lineHeight=size*1.18,start=centerY-(lines.length-1)*lineHeight/2;lines.forEach((line,index)=>ctx.fillText(line,cx,start+index*lineHeight,maxWidth));
  }
  function drawIsoPlane(ctx,width,height,scale,cx,cy,yaw,paint){
    const ca=Math.cos(yaw),sa=Math.sin(yaw),a=ca*scale,b=sa*scale,c=-ca*scale,d=sa*scale;
    const e=cx+(-width/2+height/2)*ca*scale,f=cy+(-width/2-height/2)*sa*scale;
    ctx.save();ctx.transform(a,b,c,d,e,f);paint();ctx.restore();
  }
  function drawInsideLocal(ctx,half,height,photoImg,template,view){
    const drawPanel=(startX,paint)=>{
      const top=view.project(startX,0),right=view.project(startX+half,0),bottom=view.project(startX,height);
      const a=(right.x-top.x)/half,b=(right.y-top.y)/half,c=(bottom.x-top.x)/height,d=(bottom.y-top.y)/height;
      ctx.save();ctx.transform(a,b,c,d,top.x,top.y);ctx.beginPath();ctx.rect(0,0,half,height);ctx.clip();paint();ctx.restore();
    };
    drawPanel(0,()=>{ctx.fillStyle='#fffaf2';roundRect(ctx,0,0,half,height,10);ctx.fill();drawInsideLeftLocal(ctx,half,height,template);
      drawStickerSet(ctx,state.stickers.inside.filter(item=>item.x<=50).map(item=>({...item,x:item.x*2})),0,0,half,height);});
    drawPanel(half,()=>{
      ctx.fillStyle=state.color;roundRect(ctx,0,0,half,height,10);ctx.fill();
      const x=70,y=37,w=half-140,h=175;ctx.save();ctx.fillStyle='#fff';roundRect(ctx,x-8,y-8,w+16,h+16,8);ctx.fill();
      ctx.beginPath();if(state.frame==='circle')ctx.arc(x+w/2,y+h/2,Math.min(w,h)/2,0,Math.PI*2);else ctx.roundRect(x,y,w,h,state.frame==='soft'?20:3);ctx.clip();ctx.fillStyle='#e8e8df';ctx.fillRect(x,y,w,h);
      if(photoImg){const box=w/h,ratio=photoImg.width/photoImg.height;let sw,sh,sx,sy;if(ratio>box){sh=photoImg.height/state.zoom;sw=sh*box;sx=(photoImg.width-sw)*state.cropX/100;sy=(photoImg.height-sh)*state.cropY/100;}else{sw=photoImg.width/state.zoom;sh=sw/box;sx=(photoImg.width-sw)*state.cropX/100;sy=(photoImg.height-sh)*state.cropY/100;}ctx.drawImage(photoImg,sx,sy,sw,sh,x,y,w,h);}else{ctx.textAlign='center';ctx.fillStyle=template.accent;ctx.font=textFont(48);ctx.fillText('✧',x+w/2,y+h/2);}ctx.restore();
      ctx.fillStyle=template.accent;ctx.font=textFont(29);wrapText(ctx,state.cover||occasionDefaults[state.occasion][0],half/2,height*.69,half*.85,34);ctx.fillStyle=template.ink;ctx.font=textFont(15,'sans');ctx.textAlign='center';ctx.fillText(`for ${state.name||'someone lovely'}  ♡`,half/2,height*.81);
      drawStickerSet(ctx,state.stickers.inside.filter(item=>item.x>50).map(item=>({...item,x:(item.x-50)*2})),0,0,half,height);
    });
    const foldTop=view.project(half,8),foldBottom=view.project(half,height-8);ctx.strokeStyle='#897d7828';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(foldTop.x,foldTop.y);ctx.lineTo(foldBottom.x,foldBottom.y);ctx.stroke();
  }
  function HALF_CENTER(half){return half/2;}
  function drawInsideLeftLocal(ctx,half,height,template){
    const center=half/2;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=template.accent;ctx.font=textFont(15,'sans');ctx.fillText('A NOTE, JUST FOR YOU',center,height*.2);
    ctx.fillStyle=template.ink;ctx.font=textFont(34);ctx.fillText('Dear',center,height*.34);
    ctx.fillStyle=template.accent;ctx.font=textFont(34);ctx.fillText((state.name||'someone lovely')+',',center,height*.45);
    ctx.fillStyle=template.ink;ctx.font=textFont(17,'sans');wrapText(ctx,state.message,center,height*.59,half*.78,23);
    ctx.fillStyle=template.accent;ctx.font=textFont(19);ctx.fillText(state.from,center,height*.8);
  }
  function drawStickerSet(ctx,list,x,y,w,h){list.forEach(s=>{ctx.save();ctx.translate(x+w*s.x/100,y+h*s.y/100);ctx.rotate((s.rot||0)*Math.PI/180);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${Math.round(h*.095*(Number.isFinite(s.size)?s.size:state.stickerSize))}px sans-serif`;ctx.fillText(s.char,0,0);ctx.restore();});}
  function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
  function wrapText(ctx,text,cx,y,maxWidth,lineHeight){const words=String(text||'').split(/\s+/),lines=[];let line='';words.forEach(word=>{const next=line?line+' '+word:word;if(ctx.measureText(next).width>maxWidth&&line){lines.push(line);line=word;}else line=next;});if(line)lines.push(line);lines.slice(0,4).forEach((line,i)=>ctx.fillText(line,cx,y+i*lineHeight));}
  function drawCelebrationExport(ctx,w,h,seconds,photos){
    ctx.clearRect(0,0,w,h);const cx=w/2,photoSpan=2.8,slide=Math.min(photos.length-1,Math.floor(seconds/photoSpan)),local=seconds-slide*photoSpan,photo=videoConfig.photo,wish=videoConfig.wish;
    const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#33223f');bg.addColorStop(.48,'#654765');bg.addColorStop(1,'#b77366');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    const px=w*photo.x/100,py=h*photo.y/100,pw=w*photo.w/100,ph=h*photo.h/100;
    const drawPhoto=(img,alpha=1,zoom=1)=>{if(!img||alpha<=0)return;ctx.save();ctx.beginPath();ctx.roundRect(px,py,pw,ph,28);ctx.clip();ctx.globalAlpha=alpha;const ratio=Math.max(pw/img.width,ph/img.height)*zoom,iw=img.width*ratio,ih=img.height*ratio;ctx.drawImage(img,px+(pw-iw)/2,py+(ph-ih)/2,iw,ih);ctx.restore();};
    ctx.save();ctx.shadowColor='#130d1d77';ctx.shadowBlur=35;ctx.fillStyle='#ffffff';roundRect(ctx,px-9,py-9,pw+18,ph+18,30);ctx.fill();ctx.restore();
    drawPhoto(photos[slide],1,1+.055*Math.min(1,local/photoSpan));
    if(slide<photos.length-1&&local>photoSpan-.65)drawPhoto(photos[slide+1],Math.min(1,(local-(photoSpan-.65))/.65),1);
    const shade=ctx.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#170e2450');shade.addColorStop(.48,'#160e2415');shade.addColorStop(1,'#160e244c');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
    for(let i=0;i<115;i++){
      const speed=65+(i%9)*19,x=(i*157+seconds*(28+(i%7)*5))%w,y=(i*103+seconds*speed)%h,rotation=seconds*(1.2+(i%5)*.35)+i;
      ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.globalAlpha=.42+.48*((Math.sin(seconds*2+i)+1)/2);ctx.fillStyle=['#ffe39a','#ff9cae','#a6f2ec','#f9e6ff'][i%4];
      if(i%4===0){ctx.font=`${12+i%13}px Georgia`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('✦',0,0);}else{ctx.fillRect(-3,-8,6,16+(i%4)*3);}ctx.restore();
    }
    const titles={plum:['#fff8f3','#382741','#ffffff4c'],rose:['#442a3d','#f8d8dd','#ffffffb0'],sky:['#173a49','#d8f2ef','#ffffffb0'],gold:['#513927','#ffe9b7','#ffffffa0']},colorset=titles[videoConfig.theme]||titles.plum;
    const bx=w*wish.x/100,by=h*wish.y/100,bw=w*wish.w/100,bh=h*wish.h/100;
    const pop=Math.max(0,Math.min(1,(seconds-.55)/.9)),bounce=pop<1?1+Math.sin(pop*Math.PI)*.11:1;
    ctx.save();ctx.translate(bx+bw/2,by+bh/2);ctx.scale(bounce,bounce);ctx.shadowColor='#130c1c77';ctx.shadowBlur=35;ctx.fillStyle=colorset[1]+'db';roundRect(ctx,-bw/2,-bh/2,bw,bh,28);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle=colorset[2];ctx.lineWidth=2;roundRect(ctx,-bw/2,-bh/2,bw,bh,28);ctx.stroke();
    ctx.globalAlpha=pop;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=colorset[0];ctx.font=`600 ${Math.max(17,Math.min(35,bw*.045))}px Georgia,serif`;ctx.fillText('✦  ✧  ✦',0,-bh*.34);
    drawVideoFittedText(ctx,videoConfig.title,0,-bh*.12,bw*.84,bh*.25,Math.min(82,bw*.13),22,colorset[0],videoConfig.font);
    drawVideoFittedText(ctx,videoConfig.message,0,bh*.16,bw*.82,bh*.34,Math.min(34,bw*.052),15,colorset[0],'sans');
    ctx.fillStyle=colorset[0];ctx.font=`italic 500 ${Math.max(15,Math.min(28,bw*.042))}px Georgia,serif`;ctx.fillText(videoConfig.signature,0,bh*.37);ctx.restore();
    videoConfig.stickers.forEach(sticker=>{ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${w*sticker.size/100}px sans-serif`;ctx.fillText(sticker.char,w*sticker.x/100,h*sticker.y/100);ctx.restore();});
    ctx.save();ctx.fillStyle='#fffaf0cc';ctx.font='500 18px Arial,sans-serif';ctx.textAlign='center';ctx.fillText('MADE WITH LOVE · WISHFOLD',cx,h*.95);ctx.restore();
  }
  function drawVideoFittedText(ctx,text,cx,cy,maxWidth,maxHeight,baseSize,minSize,color,fontStyle){
    const family=fontStyle==='sans'?'Arial,sans-serif':fontStyle==='display'?'Impact,"Arial Narrow",sans-serif':fontStyle==='script'?'"Brush Script MT","Segoe Script",cursive':'Georgia,serif';
    const words=String(text||'').trim().split(/\s+/).filter(Boolean);if(!words.length)return;let size=baseSize,lines=[];
    const layout=()=>{ctx.font=`600 ${size}px ${family}`;lines=[];let line='';words.forEach(word=>{const next=line?`${line} ${word}`:word;if(ctx.measureText(next).width>maxWidth&&line){lines.push(line);line=word;}else line=next;});if(line)lines.push(line);};
    layout();while(size>minSize&&(lines.length*size*1.12>maxHeight||lines.some(line=>ctx.measureText(line).width>maxWidth))){size-=1;layout();}
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';const lineHeight=size*1.12;lines.forEach((line,index)=>ctx.fillText(line,cx,cy+(index-(lines.length-1)/2)*lineHeight,maxWidth));
  }
  async function downloadAnimation(style='fold',btn=$('#downloadCard')){
    const label=style==='celebration'?$('#downloadVideoLabel'):btn.querySelector('span');
    btn.disabled=true;label.textContent=style==='celebration'?'Making your photo video…':'Making your MP4…';
    try{
      if(!('VideoEncoder' in window)){throw new Error('This browser cannot encode MP4 video. Try the latest Chrome, Edge, or Safari.');}
      // Load the small media toolkit only when export is requested. The canvas
      // and every encoded frame keep this exact 3:4 portrait size.
      const media=await import('https://esm.sh/mediabunny@1.66.8');
      const {Output,Mp4OutputFormat,BufferTarget,CanvasSource,Quality,getFirstEncodableVideoCodec}=media;
      const w=1080,h=1440,fps=30,bitrate=5000000;
      const quality=new Quality({bitrate});
      const codec=await getFirstEncodableVideoCodec(['avc'],{width:w,height:h,frameRate:fps,quality});
      if(!codec)throw new Error('This browser does not have an MP4 video encoder available. Try the latest Chrome, Edge, or Safari.');
      const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
      const ctx=canvas.getContext('2d',{alpha:false});
      if(!ctx)throw new Error('Could not prepare the video canvas. Please try again.');
      const output=new Output({format:new Mp4OutputFormat(),target:new BufferTarget()});
      const video=new CanvasSource(canvas,{codec,quality,sizeChangeBehavior:'deny'});
      output.addVideoTrack(video,{frameRate:fps});
      const photoImg=await loadPhoto(state.photo);
      let celebrationImages=[];
      if(style==='celebration'){
        celebrationImages=await Promise.all(videoPhotos.map(loadPhoto));celebrationImages=celebrationImages.filter(Boolean);
        if(!celebrationImages.length&&photoImg)celebrationImages=[photoImg];
        if(!celebrationImages.length)throw new Error('Choose at least one photo for your celebration video.');
      }
      await output.start();
      const closedHold=1000,openDuration=5600,renderDuration=style==='celebration'?Math.max(8000,celebrationImages.length*2800+2200):9200;
      const frameCount=Math.ceil(renderDuration/1000*fps);
      const easeInOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
      for(let i=0;i<frameCount;i++){
        const seconds=i/fps,t=seconds*1000,p=Math.max(0,Math.min(1,(t-closedHold)/openDuration));
        if(style==='celebration')drawCelebrationExport(ctx,w,h,seconds,celebrationImages);
        else{const eased=easeInOut(p),angle=Math.PI*.56*eased,cameraYaw=.95*(1-eased)+.04;drawExport(ctx,w,h,angle,photoImg,cameraYaw);}
        await video.add(seconds,1/fps);
        if(i%6===0)await new Promise(requestAnimationFrame);
      }
      video.close();
      await output.finalize();
      const blob=new Blob([output.target.buffer],{type:'video/mp4'}),url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download=style==='celebration'?'wishfold-celebration.mp4':'wishfold-card.mp4';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
      toast(style==='celebration'?'Your 3:4 celebration video is ready to share.':'Your 3:4 MP4 card is ready to share.');
    }catch(error){
      console.error('Wishfold MP4 export failed:',error);
      toast(error?.message||'The MP4 could not be created. Please try again in a supported browser.');
    }finally{btn.disabled=false;label.textContent=style==='celebration'?'Download video MP4':'Download MP4 card';}
  }
  $('#downloadCard').addEventListener('click',()=>downloadAnimation());
  $('#downloadVideo').addEventListener('click',()=>downloadAnimation('celebration',$('#downloadVideo')));
  function updateVideoLayout(){
    [['videoLayoutPhoto',videoConfig.photo],['videoLayoutWish',videoConfig.wish]].forEach(([id,box])=>{const el=$('#'+id);el.style.left=box.x+'%';el.style.top=box.y+'%';el.style.width=box.w+'%';el.style.height=box.h+'%';});
    $('#videoPreviewTitle').textContent=videoConfig.title||'A little wish';$('#videoPreviewMessage').textContent=videoConfig.message;$('#videoPreviewSignature').textContent=videoConfig.signature;$('#videoLayoutWish').dataset.theme=videoConfig.theme;$('#videoPreviewTitle').dataset.font=videoConfig.font;
    const source=videoPhotos[videoPhotoIndex]||state.photo;const image=$('#videoLayoutPhotoImage'),placeholder=$('.video-photo-placeholder');if(source){image.src=source;image.hidden=false;placeholder.hidden=true;}else{image.removeAttribute('src');image.hidden=true;placeholder.hidden=false;}
    const thumbs=$('#videoPhotoThumbs');thumbs.replaceChildren(...videoPhotos.map((photo,index)=>{const button=document.createElement('button');button.type='button';button.className='video-photo-thumb'+(index===videoPhotoIndex?' active':'');button.innerHTML=`<img src="${photo}" alt="Celebration photo ${index+1}"><span>${index+1}</span>`;button.title=`Preview photo ${index+1}`;button.onclick=()=>{videoPhotoIndex=index;updateVideoLayout();};return button;}));
    const layer=$('#videoLayoutStickers');layer.replaceChildren(...videoConfig.stickers.map((sticker,index)=>{const item=document.createElement('div');item.className='video-layout-sticker';item.style.left=sticker.x+'%';item.style.top=sticker.y+'%';item.style.fontSize=`${sticker.size}cqw`;item.dataset.index=index;item.innerHTML=`<span class="video-layout-sticker-char">${sticker.char}</span><button type="button" class="video-sticker-remove" aria-label="Remove sticker">×</button><button type="button" class="video-sticker-resize" aria-label="Resize sticker">↘</button>`;item.querySelector('.video-sticker-remove').onclick=event=>{event.stopPropagation();videoConfig.stickers.splice(index,1);updateVideoLayout();};makeVideoStickerDraggable(item,sticker);makeVideoStickerResizable(item.querySelector('.video-sticker-resize'),item,sticker);layer.append(item);return item;}));
  }
  function makeVideoObjectMovable(element,box){
    element.addEventListener('pointerdown',event=>{
      if(event.target.closest('.video-object-resize'))return;event.preventDefault();element.setPointerCapture(event.pointerId);
      const rect=$('#videoStudioStage').getBoundingClientRect(),startX=event.clientX,startY=event.clientY,initialX=box.x,initialY=box.y;
      const move=ev=>{box.x=Math.max(0,Math.min(100-box.w,initialX+(ev.clientX-startX)/rect.width*100));box.y=Math.max(0,Math.min(100-box.h,initialY+(ev.clientY-startY)/rect.height*100));updateVideoLayout();};
      const up=()=>{element.removeEventListener('pointermove',move);element.removeEventListener('pointerup',up);element.removeEventListener('pointercancel',up);};element.addEventListener('pointermove',move);element.addEventListener('pointerup',up);element.addEventListener('pointercancel',up);
    });
  }
  function makeVideoObjectResizable(handle,element,box){
    handle.addEventListener('pointerdown',event=>{event.preventDefault();event.stopPropagation();handle.setPointerCapture(event.pointerId);const rect=$('#videoStudioStage').getBoundingClientRect(),sx=event.clientX,sy=event.clientY,iw=box.w,ih=box.h;
      const move=ev=>{box.w=Math.max(26,Math.min(96,iw+(ev.clientX-sx)/rect.width*100));box.h=Math.max(12,Math.min(78,ih+(ev.clientY-sy)/rect.height*100));box.x=Math.min(box.x,100-box.w);box.y=Math.min(box.y,100-box.h);updateVideoLayout();};
      const up=()=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',up);handle.removeEventListener('pointercancel',up);};handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',up);handle.addEventListener('pointercancel',up);
    });
  }
  makeVideoObjectMovable($('#videoLayoutPhoto'),videoConfig.photo);makeVideoObjectMovable($('#videoLayoutWish'),videoConfig.wish);makeVideoObjectResizable($('#videoLayoutPhoto .video-object-resize'),$('#videoLayoutPhoto'),videoConfig.photo);makeVideoObjectResizable($('#videoLayoutWish .video-object-resize'),$('#videoLayoutWish'),videoConfig.wish);
  function makeVideoStickerDraggable(element,sticker){element.addEventListener('pointerdown',event=>{if(event.target.closest('button'))return;event.preventDefault();element.setPointerCapture(event.pointerId);const rect=$('#videoStudioStage').getBoundingClientRect(),sx=event.clientX,sy=event.clientY,ix=sticker.x,iy=sticker.y;const move=ev=>{sticker.x=Math.max(0,Math.min(100,ix+(ev.clientX-sx)/rect.width*100));sticker.y=Math.max(0,Math.min(100,iy+(ev.clientY-sy)/rect.height*100));element.style.left=sticker.x+'%';element.style.top=sticker.y+'%';};const up=()=>{element.removeEventListener('pointermove',move);element.removeEventListener('pointerup',up);element.removeEventListener('pointercancel',up);};element.addEventListener('pointermove',move);element.addEventListener('pointerup',up);element.addEventListener('pointercancel',up);});}
  function makeVideoStickerResizable(handle,element,sticker){handle.addEventListener('pointerdown',event=>{event.preventDefault();event.stopPropagation();handle.setPointerCapture(event.pointerId);const sx=event.clientX,sy=event.clientY,start=sticker.size;const move=ev=>{sticker.size=Math.max(5,Math.min(16,start+((ev.clientX-sx)+(ev.clientY-sy))/18));element.style.fontSize=`${sticker.size}cqw`;};const up=()=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',up);handle.removeEventListener('pointercancel',up);};handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',up);handle.addEventListener('pointercancel',up);});}
  videoConfig.title=state.occasion==='Birthday'?'Happy Birthday':(state.cover||occasionDefaults[state.occasion]?.[0]||'A little celebration');videoConfig.message=state.message||videoConfig.message;videoConfig.signature=state.from||videoConfig.signature;
  $('#videoTitleInput').value=videoConfig.title;$('#videoMessageInput').value=videoConfig.message;$('#videoSignatureInput').value=videoConfig.signature;$('#videoFontInput').value=videoConfig.font;$('#videoThemeInput').value=videoConfig.theme;
  updateVideoLayout();
  [['videoTitleInput','title'],['videoMessageInput','message'],['videoSignatureInput','signature']].forEach(([id,key])=>$('#'+id).addEventListener('input',event=>{videoConfig[key]=event.target.value;updateVideoLayout();}));
  $('#videoFontInput').addEventListener('change',event=>{videoConfig.font=event.target.value;updateVideoLayout();});$('#videoThemeInput').addEventListener('change',event=>{videoConfig.theme=event.target.value;updateVideoLayout();});
  const videoStickers=['🎂','🎈','✨','🎉','💖','🌟','🦋','🌸','🎁','💐','♡','✦'];
  const videoStickerPicker=$('#videoStickerPicker');videoStickers.forEach(char=>{const button=document.createElement('button');button.type='button';button.textContent=char;button.title=`Add ${char} sticker`;button.onclick=()=>{videoConfig.stickers.push({char,x:48+(Math.random()*12-6),y:48+(Math.random()*12-6),size:8});updateVideoLayout();};videoStickerPicker.append(button);});
  $('#videoPhotosInput').addEventListener('change',async event=>{
    const files=[...event.target.files||[]].slice(0,6);
    if(event.target.files.length>6)toast('You can add up to 6 photos.');
    try{
      videoPhotos=await Promise.all(files.map(file=>compressImage(file)));videoPhotoIndex=0;updateVideoLayout();
      if(videoPhotos.length)toast(`${videoPhotos.length} photo${videoPhotos.length===1?'':'s'} added to your video.`);
    }catch{videoPhotos=[];updateVideoLayout();toast('One of those photos could not be opened.');}
    event.target.value='';
  });
})();
