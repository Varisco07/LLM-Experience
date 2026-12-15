function setupLab(section){
 const box=section.querySelector('.lab');
 const output=document.createElement('output');
 output.addEventListener('animationend',()=>output.classList.remove('changed'));
 new MutationObserver(()=>output.classList.add('changed')).observe(output,{childList:true});
 const controls=document.createElement('div');
 controls.style.display='contents';
 box.replaceChildren(controls,output);
 function button(label,action){
  const el=document.createElement('button');
  el.textContent=label;
  el.onclick=action;
  controls.append(el);
  return el;
 }
 function choices(labels,explain,start=0){
  const buttons=labels.map((label,i)=>button(label,()=>choose(i)));
  function choose(i){
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
   output.textContent=explain(i);
   if(section.id==='esplora')section.querySelector('.dock').dataset.label=labels[i];
  }
  choose(start);
 }
 switch(section.id){
 case 'esplora':
 {
  const stages=section.querySelector('.stages');
  const [back,next]=section.querySelectorAll('.phases button');
  const names=['Input','Token','Embedding','Modello','Attention','Previsione','Risposta'];
  const explanations=[
 '«Il cielo è» entra come testo insieme alle istruzioni disponibili.',
 'Il tokenizer converte i frammenti in identificatori numerici.',
 'Ogni identificatore richiama un vettore. Il modello incorpora anche informazioni sulla posizione.',
 'Una serie di blocchi trasforma i vettori. Dentro ogni blocco operano attenzione e reti feed-forward.',
 'Alla posizione di «è» una testa potrebbe dare peso a «cielo» per aggiornare la rappresentazione.',
 'Dai punteggi si ottengono probabilità. «Blu» è una possibile continuazione.',
 'Con «Il cielo è blu» il modello ripete il calcolo per generare il token successivo.'
  ];
  function select(index){
   section.dataset.phase=index;
   [...stages.children].forEach((el,j)=>el.setAttribute('aria-pressed',j===index));
   section.querySelector('aside h3').innerHTML='<span>0'+(index+1)+'</span>'+names[index];
   output.textContent=explanations[index];
   const sample=section.querySelector('.sample');
   const examples=[
    ['Il cielo è'],['Il','·cielo','·è'],['Il  →  [0,2   −0,4   0,7   …]'],
    ['vettori','blocco 1','…','blocco N'],['cielo','←','è'],
    ['blu  52%','sereno  31%','altro  17%'],['Il cielo è','blu']
   ];
   sample.replaceChildren();
   for(const token of examples[index]){
    const piece=document.createElement('span');
    piece.textContent=token;
    sample.append(piece);
   }
   sample.dataset.step=index;
   back.disabled=index===0;
   next.disabled=index===6;
   section.dispatchEvent(new Event('layerchange'));
  }
  stages.replaceChildren();
  names.forEach((name,index)=>{
   const el=button(name,()=>select(index));
   el.innerHTML='<span>0'+(index+1)+'</span>'+name;
   stages.append(el);
  });
  back.onclick=()=>select(Number(section.dataset.phase)-1);
  next.onclick=()=>select(Number(section.dataset.phase)+1);
  select(0);
  break;
 }
 // LABS
 case 'token': {
  const input=document.createElement('input');
  input.maxLength=120;
  input.setAttribute('aria-label','Frase da dividere, massimo 120 caratteri');
  controls.append(input);
  const fragments=document.createElement('div');
  function split(){
   fragments.replaceChildren();
   const tokens=input.value.match(/[\p{L}\p{M}]{1,4}|./gu)||[];
   let offset=0;
   tokens.forEach((token,i)=>{
    const start=offset;
    offset+=token.length;
    const piece=document.createElement('button');
    piece.textContent=token.replace(/ /g,'·');
    piece.style.background=['#ccdcff','#bfeee2','#ffdeb9'][i%3];
    piece.onclick=()=>{
     for(const fragment of fragments.children)fragment.classList.toggle('picked',fragment===piece);
     input.focus();input.setSelectionRange(start,start+token.length)};
    fragments.append(piece);
   });
   output.textContent=tokens.length?tokens.length+' token simulati · Gli spazi contano. Un tokenizer reale può dare confini diversi.':'Inserisci una frase.';
  }
  input.oninput=split;
  for(const sample of ['Incredibile!','L’IA scrive.'])button(sample,()=>{input.value=sample;split()});
  controls.append(fragments);
  input.value='Incredibile!';
  split();
  break;
 }
 case 'vettori':
 case 'attenzione': {
  const map=section.id==='vettori';
  const labels=map?['gatto','cane','tigre','bus','treno','tram']:['Ada','legge','perché','lei','ama','i','libri'];
  const positions=map?[[65,48],[115,90],[40,124],[249,106],[218,60],[281,40]]:labels.map((_,i)=>[22+i*46,116]);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('aria-hidden','true');
  controls.append(svg);
  let zoom=1,selected=0;
  function paint(i){
   selected=i;
   const [x,y]=positions[i];
   const vx=zoom===1?0:Math.min(160,Math.max(0,x-80));
   const vy=zoom===1?0:Math.min(80,Math.max(0,y-40));
   svg.setAttribute('viewBox',[vx,vy,320/zoom,160/zoom].join(' '));
   const weights=[[1],[.8,.2],[.2,.6,.2],[.75,.1,.05,.1],[.25,.1,.05,.5,.1],[.05,.05,.05,.1,.65,.1],[.1,.3,.05,.05,.3,.15,.05]];
   const neighbors=[];
   svg.replaceChildren();
   function shape(tag,attrs,label=''){
    const el=document.createElementNS(svg.namespaceURI,tag);
    Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,value));
    el.textContent=label;
    svg.append(el);
    return el;
   }
   positions.forEach(([a,b],j)=>{
    if(i===j)return;
    const weight=map? (Math.hypot(x-a,y-b)<100?.6:0):weights[i][j];
    if(!weight)return;
    neighbors.push(labels[j]);
    shape('path',{d:map?'M'+x+' '+y+' L'+a+' '+b:'M'+x+' '+y+' Q'+(a+x)/2+' '+(105-34*(i-j))+' '+a+' '+b,fill:'none',stroke:'var(--blue)',opacity:.23+weight,'stroke-width':.65+weight*4});
   });
   positions.forEach(([a,b],j)=>{
    const color=i===j?'var(--blue)':'currentColor';
    if(i===j){
     shape('circle',{cx:a,cy:b,r:12,stroke:color,fill:color,'fill-opacity':.14,'stroke-width':.5});
    }
    if(!map && weights[i][j]){
     shape('text',{x:a,y:b+32,fill:color,'text-anchor':'middle','font-size':9},Math.round(weights[i][j]*100)+'%').onclick=()=>buttons[j].click();
    }
    shape('circle',{cx:a,cy:b,r:i===j?7:4,fill:color}).onclick=()=>buttons[j].click();
    shape('text',{x:a,y:b+19,fill:color,'text-anchor':'middle','font-size':12},labels[j]).onclick=()=>buttons[j].click();
   });
   return map?labels[i]+' · Vicini nella mappa 2D illustrativa: '+neighbors.join(', ')+'.':[
    'Ada apre la frase. Nessun token precedente.',
    'Chi legge? Il soggetto Ada ha il peso maggiore.',
    'La congiunzione introduce una causa per «legge».',
    'Il legame più forte indica Ada, possibile referente di «lei».',
    'Il verbo si lega al soggetto «lei».',
    'L’articolo segue il verbo «ama».',
    '«Libri» richiama sia «legge» sia «ama».'
   ][i]+' Pesi illustrativi, non misurati.';
  }
  let buttons=[];
  choices(labels,paint,map?0:3);
  buttons=[...controls.querySelectorAll('button')];
  if(map){
   const zoomButton=button('Ingrandisci ×2',()=>{
    zoom=3-zoom;
    zoomButton.textContent=zoom===2?'Riduci ×1':'Ingrandisci ×2';
    paint(selected);
   });
   zoomButton.className='zoom';
  }
  break;
 }
 case 'previsione': {
  let phrase='Il cielo',step=0;
  const options=[['è','sembra','diventa'],['blu','grigio','rosso'],['oggi','al tramonto','a dicembre'],['.','!','?']];
  const label=document.createElement('label');
  label.textContent='Temperatura ';
  const slider=document.createElement('input');
  slider.type='range';slider.min=.2;slider.max=2;slider.step=.1;slider.value=1;
  label.append(slider);box.prepend(label);
  function update(){
   label.firstChild.data='Temperatura '+slider.value;
   const logits=step===2&&phrase.endsWith('rosso')?[1.5,2.7,.5]:[2.6,1.7,.8];
   const scores=logits.map(n=>Math.exp(n/slider.value));
   const sum=scores.reduce((a,b)=>a+b);
   controls.replaceChildren();
   output.textContent=phrase+(step===4?'　Fine della frase.':' …');
   options[step]?.forEach((word,i)=>{
    const percent=(100*scores[i]/sum).toFixed(1)+'%';
    const choice=button(word+'　'+percent,()=>{
     phrase+=(step<3?' ':'')+word;step++;update();
     (controls.firstChild||section.querySelector('.reset')).focus();
    });
    choice.replaceChildren(document.createTextNode(word));
    const number=document.createElement('span');
    number.textContent=percent.replace('.',',');
    choice.append(number);
    choice.className='bar';choice.style.setProperty('--amount',percent);
   });
  }
  slider.oninput=update;update();break;
 }
 case 'contesto': {
  const queue=['Destinazione Roma','Partenza lunedì'];
  const slots=document.createElement('ol');
  slots.className='memory';
  controls.append(slots);
  const messages=['Due persone','In treno','Rientro venerdì','Visita al museo','Pranzo al parco','Arrivo alle 10'];
  let n=0;
  const meter=document.createElement('progress');meter.max=4;meter.setAttribute('aria-label','Spazio occupato');
  controls.append(meter);
  function refresh(){
   const lost=queue.length>4?queue.shift():'';
   meter.value=queue.length;
   slots.replaceChildren();
   for(let i=0;i<4;i++){
    const slot=document.createElement('li');
    slot.textContent=queue[i]||'—';
    slots.append(slot);
   }
   output.textContent=queue.length+'/4 posti occupati. '+(lost?'Fuori contesto: '+lost+'.':queue.length===4?'Il prossimo messaggio sostituirà il più vecchio.':'Aggiungi un messaggio per riempire la finestra.');

  }
  button('+ Messaggio',()=>{queue.push(messages[n++%messages.length]);refresh()});refresh();break;
 }
 case 'training': {
  let w=0;
  const graph=document.createElementNS('http://www.w3.org/2000/svg','svg');
  graph.setAttribute('viewBox','0 0 360 136');
  graph.setAttribute('aria-hidden','true');
  graph.innerHTML='<path d="M20 6V115H338M20 61H338M20 7H338" stroke="currentColor" opacity=".3" fill="none"/><path d="M20 7Q178 223 336 7" stroke="var(--blue)" stroke-width="2.5" fill="none"/><g fill="currentColor" font-size="10"><text x="1" y="12">4</text><text x="1" y="65">2</text><text x="1" y="118">0</text><text x="17" y="133">0</text><text x="154" y="133">peso = 2</text><text x="332" y="133">4</text><text x="144" y="18">Errore</text></g><circle cx="20" cy="7" r="6" fill="var(--amber)" stroke="white"/>';
  controls.append(graph);
  const meter=document.createElement('progress');meter.max=4;meter.setAttribute('aria-label','Errore di addestramento');
  controls.append(meter);
  const measures=document.createElement('dl');
  measures.className='metrics';measures.setAttribute('aria-live','polite');
  controls.append(measures);
  function evaluateWeight(){
   meter.value=(w-2)**2;
   graph.querySelector('circle').style.transform='translate('+(w*79)+'px,'+(108-27*meter.value)+'px)';
   measures.replaceChildren();
   for(const [name,value] of [['Peso',w],['Errore',meter.value],['Prova · x = 3',3*w]]){
    const group=document.createElement('div'), label=document.createElement('dt'), result=document.createElement('dd');
    label.textContent=name;
    result.textContent=value.toLocaleString('it-IT',{maximumFractionDigits:5});
    if(value>0&&value<.00001)result.textContent='< 0,00001';
    group.append(label,result);
    measures.append(group);
   }
   output.textContent='Per x = 1 il peso è anche la previsione. Obiettivo 2. Sul dato di prova il risultato atteso è 6.';
  }
  button('Aggiorna il peso',()=>{w-=.5*(w-2);evaluateWeight()});evaluateWeight();break;
 }
 case 'verifica': {
  const link=document.createElement('a');
  link.href='https://arxiv.org/abs/1706.03762';link.textContent='Consulta il documento originale ↗';link.target='_blank';link.rel='noopener';
  box.append(link);
  const statements=['Il lavoro è del 2017','Lo ha scritto Vaswani','Ha vinto il Nobel per il Transformer nel 2018'];
  const answers=['Corretto. La prima versione su arXiv risale a giugno 2017.','Incompleto. Ashish Vaswani è il primo di otto autori.','Inventato. Nessun Nobel del 2018 è stato assegnato per il Transformer.'];
  output.textContent='Controlla anno, elenco degli autori e premi.';
  statements.forEach((text,i)=>{
   const claim=button(text,()=>{
    controls.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',el===claim));
    output.textContent=answers[i];
   });
  });
  const nobel=link.cloneNode();nobel.href='https://www.nobelprize.org/all-nobel-prizes-2018/';nobel.textContent='Premi del 2018 ↗';box.append(nobel);break;
 }
 case 'persone':
 choices(['Lavoro','Creatività','Scuola','Società'],i=>[
 'Un sistema smista le richieste. Può sostituire la classificazione manuale. Agli operatori servono competenze per riconoscere e correggere gli errori.',
 'Una grafica confronta bozze generate. Prima di pubblicare controlla licenze, diritti sulle immagini e attribuzioni.',
 'Una classe confronta due soluzioni. Il docente valuta il ragionamento e protegge i dati degli studenti evitando di caricare elaborati identificabili.',
 'Un comune usa riassunti per esaminare domande di contributo. Il funzionario verifica gli originali e spiega come chiedere un riesame.'
 ][i]);break;
 case 'futuro':
 choices(['Accesso condiviso','Due velocità','Uso selettivo'],i=>[
 'La scuola offre strumenti accessibili e laboratori guidati. Il consiglio di istituto verifica se migliorano autonomia e inclusione.',
 'Solo chi può pagare ha accesso alle funzioni avanzate. Valutare il prodotto finale rischia di premiare il reddito familiare.',
 'La classe usa il modello per confrontare ipotesi e sostiene una prova autonoma. Il docente misura anche errori, costi e consumo di risorse.'
 ][i]);break;
 }
 section.querySelector('.reset').onclick=()=>{setupLab(section);section.querySelector('.stages button,.lab button')?.focus({preventScroll:true})};
}
