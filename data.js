
'use strict';
const signs={
 wind:'M3 9h12a3 3 0 1 0-3-3M2 13h17a2 2 0 1 0-2-2M5 17h8a2 2 0 1 1-2 2',
 twins:'M3 5h7v14H3zM14 5h7v14h-7z',
 dance:'M4 13h4l3-9 3 16 3-10 1 3h3',
 sheep:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 switchboard:'M3 4h18v16H3zM7 8v1m5-1v1m5-1v1M7 14c0 5 10 5 10 0M12 14v1',
 office:'M3 3h18v18H3zM7 7h10M7 11h4v6H7zM14 11h3M14 14h3M14 17h3',
 lobby:'M2 5h20v14H2zM7 13v6m5-6v6m5-6v6M6 5v7h2V5m7 0v7h2V5',
 lift:'M5 3h14v18H5zM9 10l3-3 3 3m0 4-3 3-3-3',
 home:'M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z',
 bookmark:'M6 3h12v18l-6-4.5L6 21z',
 prefs:'M3 7h10m5 0h3m-18 10h3m5 0h10 M18 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M11 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
 back:'M21 12H3m8-8-8 8 8 8', arrow:'M3 12h18m-8-8 8 8-8 8', 
 prev:'m15 6-6 6 6 6', next:'m9 6 6 6-6 6',close:'M5 5l14 14m0-14L5 19',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 map:'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16m6-14v16',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 chart:'M4 20v-6m5 6V7m6 13V3m5 17v-9',
 flight:'M2 9h11a3 3 0 1 0-3-3M1 12h18a3 3 0 1 0-3-3M4 15h9a3 3 0 1 1-3 3',
 star:'m12 2 2.8 6.7 7.2.6-5.5 4.7 1.7 7-6.2-3.7L5.8 21l1.7-7L2 9.3l7.2-.6Z',
 pin:'M17 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 14l7 3q2 3-1 3l-6-2zM22 14l-7 3q-2 3 1 3l6-2z',
 scan:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M2 12h20',
 check:'m4 12 5 5L20 6', list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 vinyl:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M5 12a7 7 0 0 1 7-7m7 7a7 7 0 0 1-7 7',
 bar:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',
 moon:'M20 15a9.5 9.5 0 0 1-11-12A9.5 9.5 0 1 0 20 15Z',
 light:'M5 7h14l-4 6v8H9v-8zM9 13h6M12 2v2M5 2l2 2m12-2-2 2',
 press:'M3 5h14v14H5a2 2 0 0 1-2-2V5m14 4h4v8a2 2 0 0 1-2 2h-2M6 9h8M6 12h8M6 15h4',
 note:'M15 4H4v16h16V9M9 15l4-1 9-9-3-3-9 9z',
 save:'M4 17v4h16v-4M12 3v13m-5-5 5 5 5-5', plus:'M4 12h16M12 4v16',
 trash:'M3 6h18M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7',
 copy:'M8 8h13v13H8zM4 16H3V3h13v1',
 mail:'M2 5h20v14H2zM2 5l10 8L22 5',
 wave:'M2 8q2-3 5 0t5 0t5 0t5 0M2 13q2-3 5 0t5 0t5 0t5 0M2 18q2-3 5 0t5 0t5 0t5 0',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 15v2',play:'M6 3v18l14-9z',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14', mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
 quote:'M3 6h7v7l-4 6H3l3-6H3zM14 6h7v7l-4 6h-3l3-6h-3z'
};
const ico=(k,n=20)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${signs[k]}"/></svg>`;
const ID=n=>String(n).padStart(2,'0');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const strip=s=>s.replace(/⟦[^⟧]*⟧/g,'');
const symbols=['flight','pin','star','lift'],tones=['#e3ff70','#ff8eb9','#8bece9','#ffad72'];
const jp=['風の歌を聴け','1973年のピンボール','羊をめぐる冒険','ダンス・ダンス・ダンス'];
const years=['1970','1973','1978','1983'];
const moments=[
[[13,'note','О хорошем тексте','Рассказчик вспоминает Хартфильда и пробует понять, с чего начинается собственный текст','Записать мысль'],
[30,'bar','За стойкой Джея','Летом рассказчик и Крыса проводят вечера в подвале у Джея. На старой гравюре над стойкой рассказчику мерещатся две зелёные обезьяны','Войти в бар'],
[199,'wave','У моря','Вечером герой сидит в машине у моря и слушает радио. Ему хочется увидеть людей, и он едет в бар','Настроить радио'],
[351,'scan','Счёт у Джея','Рассказчик так и не дождался Крысу. Он оставляет полстакана пива и просит у Джея счёт','Расплатиться у Джея'],
[479,'vinyl','Магазин пластинок','У порта герой узнаёт в продавщице девушку, с которой уже встречался. Она отодвигает квитанции и ставит пластинку','Поставить пластинку'],
[765,'pin','В дальнем углу','Герой и Крыса играют в пинбол. В шести партиях рассказчик дважды выигрывает у своего друга','Что изменилось в баре?'],
]];
const guideMode=typeof window.createGuide==='function';
if(guideMode)window.BOOKS=window.createGuide(moments);
// A scene keeps its stable ID in both editions. Only the reader's paragraph index changes.
function readingAnchor(v,source){
 if(!guideMode)return source;
 const entries=moments[v];
 const next=entries.findIndex(row=>row[0]>=source);
 return (next<0?entries.length-1:next)*3+1;
}
const chapterFor=(v,p)=>BOOKS[v].chapters.findIndex(c=>p>=c.start&&p<c.end);
const pageSize=900;
BOOKS.forEach((b,v)=>{
 let offset=0;b.offsets=b.p.map(s=>{const x=offset;offset+=strip(s).length+1;return x});b.pages=guideMode?b.chapters.length:Math.ceil(offset/pageSize);
 b.events=moments[v].map(([source,kind,title,summary,cta],i)=>{
   const p=readingAnchor(v,source);
   return {v,p,source,kind,title,summary,cta,i,c:chapterFor(v,p),id:`${v}-${source}`};
 });
 b.chapters.forEach((c,j)=>{c.events=b.events.filter(e=>e.c===j);c.short=guideMode?'Эпизод '+(j+1):c.num?(v===2?`Ч. ${c.group} · гл. ${c.num}`:`Глава ${c.num}`):c.title});
});
const quantity=(n,one,two,many)=>n+' '+(n%100>=11&&n%100<=14?many:n%10===1?one:n%10>=2&&n%10<=4?two:many);


// Неразрывный пробел имеет ту же длину, что и обычный. Исходные абзацы FB2 не меняются.
function bindWords(text){
 return String(text).replace(/(?<=^|[\s([{«„"“—–-])(в|во|к|ко|у|о|об|обо|с|со|от|ото|за|на|под|подо|над|надо|до|по|при|из|изо|из-за|из-под|без|безо|для|перед|через|про|меж|между|после|из‑за|из‑под|около|вне|ради|сквозь|вдоль|кроме|и|а|да|но|не|ни|как|я|мы|вы|ты|он|же|бы|что|то|ли|или|уж|—|–)[ \u202f](?=\S)/giu,'$1\u00a0')
}
function typeset(node){
 const visit=t=>{
   if(!t.parentElement||!t.data.includes(' ')||t.parentElement.closest('script,style,pre,code,textarea,input,[contenteditable],.prose>p,.pressLine,[data-literal]'))return;
   const val=bindWords(t.data);if(t.data!==val)t.data=val
 };
 if(node.nodeType===3)visit(node);
 else if(node.nodeType===1){
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);while(walker.nextNode())visit(walker.currentNode)
 }
}
const typeObserver=new MutationObserver(changes=>{for(const r of changes){if(r.type==='characterData'){typeset(r.target);continue}for(const node of r.addedNodes)typeset(node)}});
typeObserver.observe(document.body,{subtree:true,characterData:true,childList:true});

