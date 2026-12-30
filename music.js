
'use strict';
const recordings=[
 {id:'0-479',src:'assets/port.mp3',name:'У порта',scene:'Магазин пластинок',chapter:guideMode?'Том 01 · Эпизод 5':'Том 01 · Глава 15'},
];
const artistImages=[
 ["assets/artists/00.jpg", "Fotopersbureau De Boer", "https://commons.wikimedia.org/wiki/File:Performance_of_Johnny_Hallyday%2C_1963_-_08.jpg", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/"],
 ["assets/artists/01.jpg", "Mercury Records", "https://commons.wikimedia.org/wiki/File:Brook_Benton_1959.jpg", "Public domain", ""],
 ["assets/artists/02.jpg", "Fantasy Records", "https://commons.wikimedia.org/wiki/File:Creedence_Clearwater_Revival_1968.jpg", "Public domain", ""],
 ["assets/artists/03.jpg", "Capitol Records", "https://commons.wikimedia.org/wiki/File:Beach_Boys_1967_(cropped_and_restored).jpg", "Public domain", ""],
 ["assets/artists/04.jpg", "Joseph Karl Stieler", "https://commons.wikimedia.org/wiki/File:Joseph_Karl_Stieler%27s_Beethoven_mit_dem_Manuskript_der_Missa_solemnis.jpg", "Public domain", ""],
 ["assets/artists/05.jpg", "Richard Avedon", "https://commons.wikimedia.org/wiki/File:Glenn_Gould_1961_(cropped).jpg", "Public domain", ""],
 ["assets/artists/06.jpg", "Tempo Press", "https://commons.wikimedia.org/wiki/File:Miles_Davis_Press_Photo.jpg", "Public domain", ""],
 ["assets/artists/07.png", "CMA / Warner Bros. / Seven Arts Records", "https://commons.wikimedia.org/wiki/File:Harpers_Bizarre.png", "Public domain", ""],
 ["assets/artists/08.jpg", "Don Hunstein", "https://commons.wikimedia.org/wiki/File:Bob_Dylan_1963_promo_photo_by_Don_Hunstein.jpg", "Public domain", ""],
 ["assets/artists/09.jpg", "Feihua · Lew Soloff", "https://commons.wikimedia.org/wiki/File:Lew_Soloff_with_the_Manhattan_Jazz_Orchestra.jpg", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/"],
 ["assets/artists/10.jpg", "Balthasar Denner (атрибуция)", "https://commons.wikimedia.org/wiki/File:George_Frideric_Handel_by_Balthasar_Denner.jpg", "Public domain", ""],
 ["assets/artists/11.jpg", "Happy Joe · барочная блокфлейта", "https://commons.wikimedia.org/wiki/File:Recorder.jpg", "Public domain", ""],
 ["assets/artists/12.png", "Iowa State University Library, Curation Services", "https://commons.wikimedia.org/wiki/File:Wayne_Newton.png", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
 ["assets/artists/13.jpg", "Автор неизвестен", "https://commons.wikimedia.org/wiki/File:Bix_Beiderbecke_cropped.jpg", "Public domain", ""],
 ["assets/artists/14.jpg", "General Artists Corporation", "https://commons.wikimedia.org/wiki/File:Woody_Herman_ca.1943.jpg", "Public domain", ""],
 ["assets/artists/15.jpg", "Автор неизвестен", "https://commons.wikimedia.org/wiki/File:Bunny_Berrigan.jpg", "Public domain", ""],
 ["assets/artists/16.jpg", "Johann Nepomuk della Croce", "https://commons.wikimedia.org/wiki/File:The_Mozart_Family_-_Wolfgang_Amadeus_Mozart_headshot.jpg", "Public domain", ""],
 ["assets/artists/17.jpg", "Elias Gottlob Haussmann", "https://commons.wikimedia.org/wiki/File:Johann_Sebastian_Bach.jpg", "Public domain", ""],
 ["assets/artists/18.jpg", "Dezo Hoffmann / Capitol Records", "https://commons.wikimedia.org/wiki/File:The_Beatles_1963_Dezo_Hoffman_Capitol_Records_press_photo_2.jpg", "Public domain", ""],
 ["assets/artists/19.jpg", "Maurice / La Presse", "https://commons.wikimedia.org/wiki/File:Percy_Faith%2C_1908-1976_(cropped).jpg", "Public domain", ""],
 ["assets/artists/20.jpg", "James J. Kriegsmann", "https://commons.wikimedia.org/wiki/File:Benny_Goodman_1942.jpg", "Public domain", ""],
 ["assets/artists/21.jpg", "Charles B. Nadell / DownBeat", "https://commons.wikimedia.org/wiki/File:Charlie_Christian_(1939-10_Waldorf-Astoria_portrait).jpg", "Public domain", ""],
 ["assets/artists/22.jpg", "Sallyfrjersey", "https://commons.wikimedia.org/wiki/File:Bill_Evans_(left)_Sam_Distefano_(right).jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"]
];
const discography=[
 [0,311,'Джонни Алиди',0,'Моряк у стойки ищет его пластинки в музыкальном автомате'],
 [0,374,'Брук Бентон',1,'В жаркий день радиоведущий ставит «Дождливую Джорджию»'],
 [0,374,'Криденс Клиавотер Ревайвал',2,'Следом в радиоэфире звучит «Кто остановит дождь?»'],
 [0,404,'Бич Бойз',3,'Песня в эфире напоминает о пластинке, которую рассказчик взял у одноклассницы'],
 [0,446,'Бич Бойз',3,'В магазине у порта рассказчик просит пластинку с «Девушками Калифорнии»'],
 [0,450,'Людвиг ван Бетховен',4,'Следующая покупка в магазине — Третий фортепианный концерт'],
 [0,453,'Глен Гульд',5,'Из двух записей концерта рассказчик выбирает исполнение Гульда'],
 [0,456,'Майлз Дэвис',6,'Третьей в заказе становится пластинка с «Девушкой в ситце»'],
 [0,479,'Харперз Бизар',7,'В магазине у порта девушка откладывает квитанции и ставит пластинку группы'],
 [0,531,'Боб Дилан',8,'Во время телефонного разговора рассказчик различает голос певца на заднем плане'],
 [0,720,'Манхэттэнский джазовый квинтет',9,'После ужина они моют посуду и возвращаются к столу под джаз'],
].map(([v,p,name,photo,desc],i)=>({v,p,name,photo,desc,i,c:chapterFor(v,readingAnchor(v,p))}));
// Metadata only. A scene tag is shown only when its paragraph is available.
// Album references do not imply the novel names individual tracks.
// https://www.thebeatles.com/rubber-soul • https://milesdavis.com/albums/the-musings-of-miles/
// https://ci.nii.ac.jp/ncid/BA68421671 • https://www.jazzdisco.org/manhattan-jazz-quintet/catalog/
// https://www.si.edu/object/i-cant-get-started-prisoners-song%3Anmah_674234
const artistSets=[
 ['Johnny Hallyday','Retiens la nuit','Le Pénitencier','Que je t’aime'],
 ['Brook Benton',['Rainy Night in Georgia','0-374'],'It’s Just a Matter of Time'],
 ['Creedence Clearwater Revival',['Who’ll Stop the Rain','0-374'],'Proud Mary','Bad Moon Rising'],
 ['The Beach Boys',['California Girls','0-404 0-446'],['Surfin’ U.S.A.','3-1201'],['Help Me, Rhonda','3-1201'],'God Only Knows'],
 ['Ludwig van Beethoven',['Piano Concerto No. 3, Op. 37','0-450'],'Piano Sonata No. 14, Op. 27 No. 2'],
 ['Glenn Gould',['Beethoven · Piano Concerto No. 3','0-453'],'Bach · Goldberg Variations, BWV 988'],
 ['Miles Davis',['A Gal in Calico','0-456'],'So What','Blue in Green'],
 ['Harpers Bizarre','The 59th Street Bridge Song (Feelin’ Groovy)','Come to the Sunshine'],
 ['Bob Dylan',['A Hard Rain’s A-Gonna Fall','3-1667'],'Like a Rolling Stone','Blowin’ in the Wind'],
 ['Manhattan Jazz Quintet','Summertime','Milestones','Rosario'],
 ['George Frideric Handel','Recorder Sonata in A minor, HWV 362','Recorder Sonata in C major, HWV 365'],
 ['Hans-Martin Linde','Handel · Recorder Sonata HWV 360','Handel · Recorder Sonata HWV 362'],
 ['Wayne Newton','Danke Schoen','Red Roses for a Blue Lady'],
 ['Bix Beiderbecke','In a Mist','Singin’ the Blues'],
 ['Woody Herman','Woodchopper’s Ball','Four Brothers'],
 ['Bunny Berigan','I Can’t Get Started','The Prisoner’s Song'],
 ['Wolfgang Amadeus Mozart','Piano Concerto No. 21, K. 467','Clarinet Concerto in A major, K. 622'],
 ['Johann Sebastian Bach','Cello Suite No. 1, BWV 1007','Goldberg Variations, BWV 988'],
 ['The Beatles',...['Drive My Car','Norwegian Wood (This Bird Has Flown)',"You Won’t See Me",'Nowhere Man','Think for Yourself','The Word','Michelle','What Goes On','Girl','I’m Looking Through You','In My Life','Wait','If I Needed Someone','Run for Your Life'].map(title=>[title,'1-458 1-1177','С альбома Rubber Soul'])],
 ['Percy Faith Orchestra',['Perfidia','2-2424'],'Delicado','Theme from A Summer Place'],
 ['Benny Goodman',['Air Mail Special','2-2933'],'Sing, Sing, Sing','Moonglow'],
 ['Charlie Christian',['Air Mail Special','2-2933'],'Seven Come Eleven','Solo Flight'],
 ['Bill Evans','Peace Piece','Waltz for Debby','Very Early']
].map(([artist,...titles])=>({artist,tracks:titles.map(t=>{
 const [title,ids='',tag='Из сцены']=typeof t==='string'?[t]:t;
 return {title,ids:ids.split(' '),tag}
})}));
const musicServices=[
 ['Яндекс Музыка','https://music.yandex.ru/search?text='],
 ['Apple Music','https://music.apple.com/search?term='],
 ['Spotify','https://open.spotify.com/search/'],
 ['SoundCloud','https://soundcloud.com/search/sounds?q=']
];
S.discs??=[];
function musicAvailable(){return S.played.includes('3-1614')||S.played.includes('3-3727')||recordings.some(r=>(TRIAL||S.played.includes(r.id)))}
// The text names four songs, without specifying the recordings or performers.
const jukeboxSongs=guideMode?['Everyday People','Woodstock','Spirit in the Sky','Hey There Lonely Girl']:[...BOOKS[0].p[769].matchAll(/"([^"]+)"/g)].map(([,title])=>title);
function canPlayQueue(){
 return musicAvailable()||!!$('dialog.m-jukebox[open]')
}
function catalogPassage(v,p){
 if(guideMode){
   let changed=false;
   for(const a of discography){
     if(v!==a.v||p!==readingAnchor(v,a.p))continue;
     const key=v+'-'+a.p;
     if(!S.discs.includes(key)){S.discs.push(key);changed=true}
   }
   if(changed)persist();
   return
 }
 if(!discography.some(a=>a.v===v&&a.p===p))return;
 const key=v+'-'+p;
 if(!S.discs.includes(key)){S.discs.push(key);persist()}
}
function musicButton(){
 return act('music',`<span class="meterIcon" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`,'audio-switch','Музыка для чтения')
}
function refreshMusic(){
 const enabled=musicAvailable();
 refreshBookMusic();
 for(const button of $$('.audio-switch'))button.classList.toggle('playing',!!player&&!player.paused&&!player.muted);
 const nav=$('.music-nav');
 if(nav)nav.innerHTML=(enabled?'':ico('lock',16))+'Музыка';
 const meter=$('.tapcopy');
 if(enabled&&meter&&!meter.querySelector('button')){
   meter.innerHTML=musicButton();
   meter.querySelector('button').classList.toggle('playing',!!player&&!player.paused&&!player.muted);
 }
}

const levels=[[67, 45, 57, 52, 34, 84, 54, 44, 95, 50, 65, 61, 42, 67, 43, 33, 72, 45, 72, 86, 40, 86, 65, 39, 80, 52, 88, 67, 53, 74, 51, 34, 92, 51, 67, 72, 43, 90, 53, 57, 84, 61, 82, 76, 58, 66, 64, 42, 29, 23, 18, 23, 17, 21, 23, 27, 81, 53, 58, 46], [2, 1, 1, 83, 56, 57, 92, 67, 32, 56, 87, 52, 20, 88, 49, 17, 92, 60, 30, 76, 87, 39, 33, 90, 53, 45, 81, 41, 41, 36, 93, 52, 25, 88, 50, 31, 95, 55, 34, 54, 75, 47, 44, 51, 55, 43, 73, 58, 57, 50, 72, 79, 64, 72, 48, 40, 83, 92, 85, 83]];


levels.push([24, 33, 52, 55, 60, 20, 63, 73, 81, 71, 38, 58, 98, 74, 76, 87, 54, 42, 72, 74, 67, 64, 91, 92, 85, 87, 64, 47, 25, 88, 73, 65, 80, 55, 61, 66, 51, 36, 71, 76, 95, 84, 64, 53, 52, 50, 60, 51, 62, 74, 48, 46, 58, 33, 39, 54, 37, 81, 63, 23]);

// The reader can keep a private, origin-local copy of the chosen audio.
// Reading progress never contains the files or their paths.
const recordShelf=(()=>{
 let open, chain=Promise.resolve(), revision=0;
 function db(){
   if(!open)open=new Promise((resolve,reject)=>{
     const req=indexedDB.open('records-'+keyName,1);
     req.onupgradeneeded=()=>req.result.createObjectStore('songs',{keyPath:'id'});
     req.onsuccess=()=>{req.result.onversionchange=()=>{req.result.close();open=null};resolve(req.result)};
     req.onerror=()=>reject(req.error);req.onblocked=()=>reject(new Error('blocked'))
   }).catch(err=>{open=null;throw err});
   return open
 }
 async function transaction(mode,action){
   const base=await db();
   return new Promise((resolve,reject)=>{
     const tx=base.transaction('songs',mode);
     const req=action(tx.objectStore('songs'));
     tx.oncomplete=()=>resolve(req?.result);
     tx.onabort=tx.onerror=()=>reject(tx.error)
   })
 }
 function write(action){
   const v=++revision;
   chain=chain.then(()=>transaction('readwrite',action)).catch(()=>{
     if(v===revision)tip('Браузер не смог обновить сохранённую очередь')
   });
   return chain
 }
 const pack=({id,name,by,artistKey,file,added})=>({id,name,by,artistKey,file,added});
 function save(records){if(S.keepRecords)write(s=>{for(const r of records)s.put(pack(r))})}
 return {
   save,
   restore:async()=>{
     if(!S.keepRecords)return [];
     try{
       const items=await transaction('readonly',s=>s.getAll());
       if(!S.keepRecords)return [];
       return items.sort((a,b)=>a.added-b.added).filter(r=>r.file instanceof Blob&&r.file.size)
     }catch{tip('Браузер не смог открыть сохранённые записи');return []}
   },
   remove(r){if(S.keepRecords)write(s=>s.delete(r.id))},
   remember(enabled){
     S.keepRecords=enabled;persist();
     if(enabled)save(musicQueue.filter(r=>r.local));else write(s=>s.clear())
   }
 }
})();
const trackKey=s=>s.normalize('NFKD').toLowerCase().replace(/['’‘ʼ]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const albumNames=artistSets.flatMap(({artist,tracks},id)=>tracks.map(({title},i)=>({
 artist,title,key:id+'-'+i,order:i,match:[title,title.replace(/\s*\(.+\)$/,'')].map(trackKey),
 aliases:[artist,discography.find(d=>d.photo===id)?.name].filter(Boolean).map(trackKey)
})));
function matchTrack(filename,album){
 const token=trackKey(filename.replace(/\.[^.]*$/,'')).replace(/^(?:(?:cd|disc)?\d+\s+){1,2}/,'').replace(/\s+(?:remaster(?:ed)?|stereo|mono)(?:\s+\d+)?$/,'');
 const list=album?albumNames.filter(c=>c.artist===album):albumNames;
 const hits=list.filter(c=>c.match.some(t=>token===t||c.aliases.some(a=>token===a+' '+t||token===t+' '+a||token.startsWith(a+' ')&&token.endsWith(' '+t))));
 return hits.length===1?hits[0]:null
}
const musicQueue=recordings.map(r=>({...r}));
const beatles=artistSets.find(set=>set.artist==='The Beatles').artist;
// Group by the artist the reader chose, not by position in the global queue.
// The files may have arrived in several batches or been restored from disk.
function ownedTracks(artist){
 const order=r=>r.artistKey?Number(r.artistKey.split('-')[1]):Number.MAX_SAFE_INTEGER;
 return musicQueue.map((r,i)=>({r,i})).filter(({r})=>r.local&&!r.failed&&r.by===artist)
   .sort((a,b)=>order(a.r)-order(b.r)||a.i-b.i).map(({i})=>i)
}
let player=null,playingIndex=0;
const readingAudio=(()=>{
 const queue=musicQueue;
 let mix=null,update=null,repeat='all',notice='',album=null;
 const level=()=>Math.min(1,Math.max(0,Number(S.volume??.72)));
 function sync(message=''){
   notice=message;
   if(message&&!update)tip(message);
   refreshMusic();update?.();
 }
 function stopMix(){
   if(!mix)return;
   const pending=mix;
   mix=null;
   clearInterval(pending.timer);
   if(pending.from!==player)pending.from.pause();
   if(pending.to!==player)pending.to.pause();
   player.volume=level()
 }
 function next(dir,auto=false){
   if(album){
     const ids=ownedTracks(album),pos=ids.indexOf(playingIndex);
     if(!ids.length)return -1;
     if(pos<0)return ids[0];
     if(auto&&repeat==='off'&&pos===ids.length-1)return -1;
     return ids[(pos+dir+ids.length)%ids.length]
   }
   for(let n=1;n<queue.length;n++){
     const target=playingIndex+dir*n;
     if(auto&&repeat==='off'&&target>=queue.length)return -1;
     const i=(target+queue.length)%queue.length;
     if(!queue[i].failed)return i
   }
   return -1
 }
 function get(index){
   const rec=queue[index];
   if(rec.deck)return rec.deck;
   const el=rec.deck=new Audio(rec.src);
   el.preload=rec.local?'metadata':'auto';
   // Some local preview servers don't support seeking by HTTP byte ranges.
   // Use the packaged file directly as a seekable blob in this case.
   if(!rec.local&&/^https?:$/.test(location.protocol)&&rec.src.startsWith('assets/')){
     el.addEventListener('loadedmetadata',async()=>{
       if(el.seekable.length&&el.seekable.end(0)>0)return;
       try{
         const response=await fetch(rec.src,{mode:'same-origin',cache:'force-cache'});
         if(!response.ok)return;
         const blob=await response.blob();
         if(!el.paused||el.currentTime||rec.deck!==el)return;
         el.src=rec.cached=URL.createObjectURL(blob)
       }catch{}
     },{once:true})
   }
   el.addEventListener('play',()=>{if(el===player)sync()});
   el.addEventListener('pause',()=>{
     if(el!==player||!el.paused)return;
     if(!el.ended)stopMix();
     sync()
   });
   el.addEventListener('timeupdate',()=>{
     if(el!==player||mix||el.paused||el.muted||repeat==='one'||!canPlayQueue())return;
     const i=next(1,true);
     // Overlap only the original soundtrack. Play files provided by the
     // reader from beginning to end without trimming, fades or processing.
     if(i<0||rec.local||queue[i].local)return;
     if(el.duration-el.currentTime<=lead(playingIndex))advance(1,true)
   });
   el.addEventListener('ended',()=>{
     if(el===player&&!mix&&el.ended&&S.sound&&canPlayQueue())advance(1,true)
   });
   return el
 }
 const lead=i=>[6.2,3.8,4.35][i]??0;
 function activate(index){
   player=get(index);playingIndex=index;
   player.loop=repeat==='one';
   if(!queue[index].local){
     S.disc=index;
     // Keep the following deck seekable before a manual or automatic handoff.
     get((index+1)%recordings.length)
   }
   persist();sync()
 }
 function select(index,reset=false){
   if(player&&playingIndex===index&&!reset)return player;
   stopMix();player?.pause();
   activate(index);
   player.muted=!S.sound;
   player.volume=level();
   if(reset||player.ended)player.currentTime=0;
   return player
 }
 function resume(){
   S.sound=true;if(!level())S.volume=.72;
   player.muted=false;player.volume=level();persist();
   const selected=player;
   selected.play().catch(err=>{
     if(player!==selected||!selected.paused||err.name==='AbortError')return;
     if(err.name==='NotSupportedError')queue[playingIndex].failed=true;
     sync(err.name==='NotSupportedError'?'Не удалось прочитать файл':!update&&album===beatles?'Нажмите «Rubber Soul», чтобы включить музыку':'Нажмите «Воспроизвести»')
   });
   sync()
 }
 function toggle(){
   if(player.paused||player.muted)resume();
   else{player.pause();stopMix();sync()}
 }
 function advance(dir,auto=false){
   const index=next(dir,auto);
   if(index<0){sync();return}
   if(index===playingIndex){
     player.currentTime=0;
     if(auto||player.paused)resume();
     return
   }
   switchTo(index,auto,album)
 }
 function switchTo(index,auto=false,group=null){
   if(!queue[index])return;
   album=group;
   if(!player){select(index,true);resume();return}
   if(index===playingIndex){toggle();return}
   stopMix();
   const rec=queue[index],from=player,to=get(index);
   if(!auto){S.sound=true;if(!level())S.volume=.72}
   const remaining=from.duration-from.currentTime;
   const duration=from.paused||rec.local||queue[playingIndex].local||!Number.isFinite(remaining)?0:Math.min(remaining,auto?lead(playingIndex):.7);
   to.currentTime=index===1&&(!auto||remaining<3)?3.6:0;
   to.muted=false;
   to.volume=duration>0?0:level();
   to.loop=repeat==='one';
   const exchange=mix={from,to};
   function finish(){
     if(exchange!==mix)return;
     stopMix();sync()
   }
   to.play().then(()=>{
     if(exchange!==mix)return;
     activate(queue.indexOf(rec));
     if(!duration||to.volume>.001||from.paused){finish();return}
     const start=performance.now();
     const overlap=Math.min(duration,from.duration-from.currentTime);
     const delay=overlap>4?Math.min(overlap*.52,3.4):0;
     function tick(){
       const elapsed=(performance.now()-start)/1000;
       if(elapsed>=overlap||from.paused){finish();return}
       const progress=Math.max(0,(elapsed-delay)/(overlap-delay))*Math.PI*.5;
       from.volume=level()*Math.cos(progress);to.volume=level()*Math.sin(progress)
     }
     exchange.timer=setInterval(tick,34);
     tick()
   }).catch(err=>{
     if(exchange!==mix)return;
     stopMix();
     if(err.name==='NotAllowedError'){
       // Respect playback restrictions and keep the selected file ready.
       select(queue.indexOf(rec),true);
       sync('Нажмите «Воспроизвести»');
       return
     }
     if(err.name==='AbortError')return;
     rec.failed=true;
     const upcoming=next(1,auto);
     if((auto||from.paused)&&upcoming>=0&&upcoming!==playingIndex)advance(1,auto);
     sync('Не удалось прочитать файл')
   })
 }
 function volume(n){
   S.volume=n;S.sound=n>0;
   if(!n){stopMix();player.pause()}
   player.muted=!n;if(!mix)player.volume=n;
   persist();sync()
 }
 function listen(artist){
   const ids=ownedTracks(artist);
   if(!ids.length)return false;
   switchTo(ids.includes(playingIndex)?playingIndex:ids[0],false,artist);
   return true
 }
 function add(files,credit=null,collection=null){
   const start=queue.length,items=[];
   for(const file of files){
     if(!file.size||(!file.type.startsWith('audio/')&&!/\.(mp3|m4a|aac|ogg|opus|wav|flac|aiff?|weba)$/i.test(file.name)))continue;
     const link=credit||matchTrack(file.name,collection);
     const id=[file.name,file.size,file.lastModified,link?.key||collection||''].join('/');
     if(queue.some(r=>r.id===id)||items.some(r=>r.id===id))continue;
     items.push({id,file,order:link?.order??999,local:true,src:URL.createObjectURL(file),artistKey:link?.key,by:link?.artist||collection,name:link?.title||file.name.replace(/\.[^.]+$/,'')||file.name})
   }
   if(!items.length){sync('Нет новых аудиофайлов');return}
   if(collection)items.sort((a,b)=>a.order-b.order);
   const now=Date.now();items.forEach((r,i)=>{r.added=now+i/1000;queue.push(r)});
   recordShelf.save(items);
   sync();switchTo(start,false,collection||credit?.artist||null)
 }
 const ready=recordShelf.restore().then(items=>{
   for(const entry of items){
     if(queue.some(r=>r.id===entry.id))continue;
     queue.push({...entry,local:true,src:URL.createObjectURL(entry.file)})
   }
   if(items.length)sync()
 });
 function disposeTrack(r){
   if(r.deck){r.deck.pause();r.deck.removeAttribute('src');r.deck.load();r.deck=null}
   if(r.local)URL.revokeObjectURL(r.src);
   if(r.cached)URL.revokeObjectURL(r.cached)
 }
 function remove(index){
   const rec=queue[index];
   if(!rec?.local)return;
   stopMix();
   const active=index===playingIndex,wasPlaying=!player.paused;
   queue.splice(index,1);recordShelf.remove(rec);
   if(active){
     const rest=album?ownedTracks(album):null;
     const current=rest?(rest.find(i=>i>=index)??rest[0]??0):(index<queue.length?index:0);
     if(!rest?.length)album=null;
     select(queue[current].failed?0:current,true);
     if(wasPlaying&&(!rest||rest.length))resume()
   }else if(index<playingIndex)playingIndex--;
   disposeTrack(rec);sync()
 }
 window.addEventListener('pagehide',e=>{
   if(e.persisted)return;
   stopMix();queue.forEach(disposeTrack)
 });
 function cycle(){
   repeat=({all:'one',one:'off',off:'all'})[repeat];
   player.loop=repeat==='one';sync()
 }
 return {select,advance,toggle,volume,level,switchTo,add,remove,cycle,listen,ready,
   all(){album=null},
   get album(){return album},
   stop(){stopMix();player?.pause()},
   get repeat(){return repeat},get message(){return notice},
   seek(t){stopMix();player.currentTime=t},watch(fn){update=fn}}
})();
function selectAudio(index,reset=false){readingAudio.all();return readingAudio.select(index,reset)}

// Keep the author's exact text selectable. Buttons inside a paragraph are
// treated as footnotes and excluded by the note editor, so use an inline span.
function listeningText(html,v){
 if(v!==1&&v!==2)return html;
 return html.replace(/Битлз|Rubber[\s\u00a0]Soul/g,word=>
   `<span class="listen-word" data-album="beatles">${word}</span>`)
}
function refreshBookMusic(){
 const links=$$('.prose [data-album="beatles"]',root);
 if(!links.length)return;
 const enabled=musicAvailable()&&!S.quiet;
 const active=!!player&&!player.paused&&!player.muted&&musicQueue[playingIndex]?.by===beatles;
 const label=active?'Приостановить':ownedTracks(beatles).length?'Слушать':'Добавить записи';
 for(const link of links){
   if(!enabled){
     for(const attr of ['role','aria-label','tabindex','title','aria-pressed'])link.removeAttribute(attr);
     continue
   }
   link.tabIndex=0;
   link.setAttribute('role','button');
   link.setAttribute('aria-pressed',String(active));
   link.title=label+' · The Beatles · Rubber Soul';
   link.setAttribute('aria-label',link.title)
 }
}
function playFromBook(){
 if(!musicAvailable()||S.quiet)return;
 if(readingAudio.listen(beatles))return;
 sheet('The Beatles',`<div class="listen-import">
   <p>Выберите свои записи «Rubber Soul». Альбом заиграет прямо здесь. Чтобы поставить на паузу, коснитесь названия в книге</p>
   <input type="file" accept="audio/*" hidden multiple>
   <label class="m-privacy"><input type="checkbox" class="listen-remember" ${S.keepRecords?'checked disabled':''}><span>Сохранять мою музыку в этом браузере</span></label>
   <button type="button" class="mainbtn">${ico('plus',18)} Выбрать записи</button>
 </div>`);
 const field=$('.listen-import input[type=file]'),remember=$('.listen-remember');
 $('.listen-import button').onclick=()=>field.click();
 field.oncancel=e=>e.stopPropagation();
 field.onchange=()=>{
   if(!field.files.length)return;
   const files=Array.from(field.files);
   if(remember.checked&&!S.keepRecords)recordShelf.remember(true);
   dismiss();readingAudio.add(files,null,beatles)
 }
}
function listenAtPassage(){
 const book=readerFlush;
 document.fonts.ready.then(()=>requestAnimationFrame(()=>{
   if(readerFlush===book&&book.current().page===firstPage)book.restorePosition({p:readingAnchor(1,473),ratio:0})
 }));
 const firstPage=book.current().page;
 readingAudio.ready.then(()=>{
   if(readerFlush!==book||modal.open)return;
   if(!ownedTracks(beatles).length){tip('Коснитесь «Rubber Soul», чтобы добавить свои записи');return}
   if(!player||player.paused||player.muted||musicQueue[playingIndex]?.by!==beatles)readingAudio.listen(beatles)
 })
}

let lastArtist=null,releasePrime;
function jukeboxAvailable(){
 return TRIAL||S.events.includes('0-769')||S.played.includes('0-769')
}
// The initial tap is the only reliable user gesture on iOS. Start the reading
// soundtrack here, before the cabinet's reveal animation has finished.
window.primeJukebox=function primeJukebox(){
 if(!modal.open||!jukeboxAvailable())return;
 releasePrime?.();
 const cancel=()=>{
   if(!musicAvailable())readingAudio.stop();
   releasePrime?.()
 };
 const timer=setTimeout(cancel,4000);
 modal.addEventListener('close',cancel);
 releasePrime=()=>{
   clearTimeout(timer);
   modal.removeEventListener('close',cancel);
   releasePrime=null
 };
 selectAudio(1);
 if(player.paused||player.muted)readingAudio.toggle()
};
// A second native modal keeps the bar canvas, camera and its listeners mounted.
// The regular router still tears down both layers when a passage is opened.
window.visitMusic=function visitMusic(onReturn,{jukebox=false}={}){
 if(!modal.open||$('dialog.visit-music[open]'))return false;
 const layer=document.createElement('dialog'),previousClose=closeAction,disposeBar=disposeDialog;
 let disposeMusic,closed=false;
 function finish(resume=true){
   if(closed)return;
   closed=true;
   disposeMusic?.();
   layer.close();layer.remove();
   closeAction=previousClose;disposeDialog=disposeBar;
   if(resume)onReturn?.();
   else disposeBar?.()
 }
 const overlay={
   jukebox:jukebox&&jukeboxAvailable(),
   mount(cls,title,html,close){
     layer.className=cls+' visit-music';layer.setAttribute('aria-label',title);
     layer.innerHTML=html;document.body.append(layer);
     layer.addEventListener('cancel',e=>{if(e.target===layer){e.preventDefault();close()}});
     layer.addEventListener('close',()=>finish());
     closeAction=close;
     disposeDialog=()=>finish(false);
     layer.showModal()
   },
   clean(fn){disposeMusic=fn},
   back(){finish()}
 };
 try {musicRoom(overlay)}catch(err){finish();throw err}
 return true
};
function musicRoom(overlay=null){
 const mount=overlay?.mount||dialog;
 const exit=overlay?.back||dismiss;
 const jukebox=!!overlay?.jukebox;
 if(!jukebox&&!musicAvailable()){
   const title='Музыка для чтения';
   const message='<p>Дойдите до пятого эпизода и поставьте пластинку, чтобы открыть плеер</p>';
   if(overlay){
     mount('sheet',title,`<div class="sheet-inner"><header><h2>${title}</h2>${btn('visitBack','close','В бар')}</header>${message}<div class="obActions">${act('chapterMusic',`К главе ${ico('arrow',17)}`,'pill')}${act('visitBack','В бар','textlink')}</div></div>`,exit);
     const sheetLayer=$('dialog.visit-music');
     sheetLayer.onclick=e=>{if(e.target===sheetLayer||e.target.closest('[data-do=visitBack]'))exit()}
   }else sheet(title,`${message}<div class="obActions">${act('chapterMusic',`К главе ${ico('arrow',17)}`,'pill')}${act('close','Закрыть','textlink')}</div>`);
   $('[data-do=chapterMusic]').onclick=()=>{
     const [v,p]=state.v===3?[3,1614]:recordings[state.v===1?1:0].id.split('-').map(Number);
     openRead(v,chapterFor(v,readingAnchor(v,p)),readingAnchor(v,p))
   };
   return
 }
 const passages=jukebox?[]:discography.filter(a=>TRIAL||S.discs.includes(a.v+'-'+a.p)||S.played.includes(a.v+'-'+a.p)||S.seen[a.v]?.includes('p'+a.p)).sort((a,b)=>a.v-b.v||a.p-b.p);
 const artists=[...new Set(passages.map(a=>a.photo))];
 const found=artists.map(id=>passages.find(a=>a.photo===id&&a.v===state.v)||passages.find(a=>a.photo===id));
 const songs=a=>artistSets[a.photo];
 const locations=a=>passages.filter(item=>item.photo===a.photo);
 const sceneOf=(a,t)=>locations(a).find(row=>t.ids.includes(row.v+'-'+row.p));
 const chapter=a=>`Том ${ID(a.v+1)} · ${BOOKS[a.v].chapters[a.c].short.replace(' ','\u00a0')}`;
 function portrait(a){
   return `<span class="m-photo m-photo-${a.photo}"><img src="${artistImages[a.photo][0]}" alt="" draggable="false">${a.photo===11?'<span>H. M. Linde</span>':''}</span>`
 }
 function credit(photo){
   const [,author,url,license,terms]=artistImages[photo];
   const link=(href,txt)=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${esc(txt)}</a>`;
   return `<p>${link(url,author)} · ${terms?link(terms,license):license}</p>`
 }
 if(!player)selectAudio(recordings[S.disc]?S.disc:state.v===3?2:0);
 const priority=[found.find(a=>a.photo===lastArtist?.photo),TRIAL&&state.v===3&&found.find(a=>a.photo===22),TRIAL&&found.find(a=>a.photo===18),found.find(a=>a.v===state.v&&a.v+'-'+a.p===musicQueue[playingIndex].id),found.find(a=>a.v===state.v)];
 let current=Math.max(0,found.indexOf(priority.find(a=>found.includes(a))));
 const skip=`<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 5Q5 4 6 4.6L16 11Q17.5 12 16 13L6 19.4Q5 20 5 19Z"/><rect x="17" y="4" width="2.1" height="16" rx="1"/></svg>`;
 const cycle=`<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 2 3 3-3 3M18 5H8a5 5 0 0 0-5 5v2m6 10-3-3 3-3m-3 3h10a5 5 0 0 0 5-5v-2"/></svg>`;
 const count=found.length;
 let view='art',previousView='art',deckMode=count?'songs':'queue';
 let service=musicServices[S.musicService]?Number(S.musicService):3;
 const wide=window.matchMedia('(min-width:920px) and (min-height:530px)');
 function close(){
   if(view==='songs'){show(previousView);return}
   if(view!=='art')show('art');else exit()
 }
 mount('full musicDialog'+(jukebox?' m-jukebox':''),jukebox?'Из музыкального автомата':'Музыка',`<div class="soundstage" data-view="art">
   <header class="music-head">${act('mBack',ico('back'),'ib','Назад')}<h1>Музыка</h1>${act('mIndex',ico('list',21),'ib','Все исполнители')}</header>
   <div class="musicContent">
     <section class="m-feature">
       <button class="m-count" type="button" aria-label="Все исполнители в книгах"><span>Исполнители</span><span class="m-number"></span></button>
       <div class="musicians" role="group" aria-label="Исполнители в книгах">
         <div class="m-halo" aria-hidden="true"><i></i><i></i></div>
         <div class="m-reel"></div>
       </div>
       <div class="m-artist">
         ${act('artistPrev',ico('prev',23),'m-shift','Предыдущий исполнитель')}
         <div class="m-caption" aria-live="polite">
           <h2></h2>
           <button class="m-songs" type="button">${ico('list',17)}Плейлист <span></span></button>
           <button class="m-text" type="button"><span></span><i></i>К абзацу ${ico('arrow',15)}</button>
         </div>
         ${act('artistNext',ico('next',23),'m-shift','Следующий исполнитель')}
       </div>
     </section>
     <section class="m-list" aria-label="Исполнители в книгах">
       <div class="m-search"><input type="search" placeholder="Найти исполнителя" aria-label="Найти исполнителя" autocomplete="off"></div>
       ${found.map((a,i)=>`<div class="m-performer" data-index="${i}">
         ${act('mus:'+i,`${portrait(a)}<span>${esc(a.name)}<small>${esc(songs(a).artist)}</small></span>`,'m-card',a.name+' · К пластинке')}
         ${act('mTracks:'+i,'Плейлист '+ico('next',16),'m-open-songs','Плейлист · '+a.name)}
       </div>`).join('')}
       <p class="m-empty-index" hidden>Исполнитель не найден</p>
       <details><summary>Изображения · Wikimedia Commons</summary>${artists.map(credit).join('')}</details>
     </section>
   </div>
   <section class="m-album" aria-label="Плейлист исполнителя">
     <header class="m-setheader">
       <div class="m-identity"></div>
       <button class="m-to-queue" type="button">Для чтения ${ico('list',18)}</button>
     </header>
     <div class="m-setbody">
       <div class="m-service"><label>Искать в сервисе
         <select aria-label="Музыкальный сервис">${musicServices.map(([title],i)=>`<option value="${i}">${title}</option>`).join('')}</select>
       </label></div>
       <div class="m-import"><button type="button" class="m-add-album">${ico('plus',16)}Свои файлы</button><span class="m-matched"></span></div>
       <input class="m-album-files" type="file" accept="audio/*" multiple hidden>
       <div class="m-songlist"></div>
       <p class="m-mine">${ico('plus',15)} Добавьте свои записи для прослушивания здесь. Лупа открывает поиск в выбранном сервисе</p>
       <div class="m-passages"></div>
     </div>
     <input class="m-match-file" type="file" accept="audio/*" hidden>
   </section>
   <section class="m-queue" aria-label="Для чтения">
     <div class="m-queue-title"><h2>Очередь</h2>${act('mFiles',ico('plus',17)+'Добавить файлы','m-load','Добавить аудиофайлы')}</div>
     <label class="m-privacy"><input type="checkbox" class="m-keep" ${S.keepRecords?'checked':''}><span>Хранить мои записи в этом браузере<small>Выключите, чтобы удалить локальные копии</small></span></label>
     <div class="m-entries"></div>
   </section>
   <section class="m-controller" aria-label="Музыка для чтения">
     <input class="m-file" type="file" accept="audio/*" multiple hidden>
     <div class="m-meta">
       <div class="m-titling"><small></small><div class="m-track" data-literal></div></div>
       ${act('mPlaylist','Очередь '+ico('list',17),'m-playlist','Очередь для чтения')}
       ${act('mFiles',ico('plus',20),'m-load m-quick','Добавить аудиофайлы')}
     </div>
     <div class="m-scrub"><span class="m-time"></span><div class="waveSeek"><div class="seekLines"></div><input aria-label="Позиция в записи" type="range" min="0" max="90" value="0" step=".1"></div><span class="m-length"></span></div>
     <div class="m-controls">
       ${act('musicRepeat',cycle,'m-repeat','Повтор плейлиста')}
       ${act('musicPrev',skip,'m-prev','Предыдущая запись')}
       ${act('musicPlay','','m-play m-center','Воспроизвести')}
       ${act('musicNext',skip,'m-next','Следующая запись')}
       ${act('musicMute',ico('sound'),'m-sound','Громкость')}
     </div>
     <div class="volumeAdjust" hidden><label>Громкость<input aria-label="Громкость" type="range" min="0" max="1" step=".01"></label></div>
     <span class="m-feedback" role="status" hidden></span>
   </section>
 </div>`,close);
 const stage=$('.soundstage'),host=$('.musicians'),panel=$('.m-artist'),catalog=$('.m-list'),heading=$('.music-head h1');
 const toggler=$('[data-do=mIndex]'),playlist=$('.m-playlist'),name=$('.m-track'),rows=$('.m-entries');
 const feedback=$('.m-feedback');
 let toastTimer;
 function toast(message){
   clearTimeout(toastTimer);
   feedback.hidden=!message;feedback.textContent=message;
   if(message)toastTimer=setTimeout(()=>{feedback.hidden=true},2600)
 }
 function show(target){
   const fromView=view,fromDeck=deckMode;
   if(target==='songs'||target==='queue')deckMode=target;
   view=(target==='queue'||target==='songs')&&wide.matches?'art':target;
   stage.dataset.deck=deckMode;
   stage.dataset.view=view;
   const back=$('[data-do=mBack]',stage);
   back.title=view==='art'&&overlay?'В бар':'Назад';back.setAttribute('aria-label',back.title);
   heading.textContent=jukebox?'Бар Джея':view==='index'?'Исполнители':view==='songs'?'Плейлист':view==='queue'?'Для чтения':'Музыка';
   toggler.innerHTML=ico(view==='index'?'vinyl':'list',21);
   toggler.title=view==='index'?'К пластинке':'Все исполнители';
   toggler.setAttribute('aria-label',toggler.title);
   playlist.setAttribute('aria-expanded',String(view==='queue'));
   if(jukebox&&view==='queue'){
     playlist.innerHTML='К автомату '+ico('vinyl',17);
     playlist.setAttribute('aria-label','К автомату')
   }else{
   playlist.innerHTML=view==='queue'?'Альбом '+ico('vinyl',17):'Очередь '+ico('list',17);
   playlist.setAttribute('aria-label',view==='queue'?'К пластинке':'Очередь для чтения');
   }
   if(view==='queue')$('.m-item[aria-current=true]',rows)?.scrollIntoView({block:'nearest'});
   if(view==='index')$('.m-list button[aria-current=true]')?.scrollIntoView({block:'nearest'});
   scene.resize();
   if(fromView!==view){
     const surface={art:'.m-feature',index:'.m-list',queue:'.m-queue',songs:'.m-album'}[view];
     floatIn($(surface,stage),24,0,490);
     floatIn(heading,9,0,360)
   }
   if(wide.matches&&fromDeck!==deckMode){
     floatIn($(deckMode==='songs'?'.m-album':'.m-queue',stage),20,0,480)
   }
 }
 $('[data-do=mBack]').onclick=close;
 toggler.onclick=$('.m-count').onclick=()=>show(view==='index'?'art':'index');
 playlist.onclick=()=>show(view==='queue'?'art':'queue');
 const listButtons=$$('.m-card',catalog);
 const search=$('.m-search input'),performers=$$('.m-performer',catalog);
 search.oninput=()=>{
   const q=search.value.toLowerCase().trim();
   performers.forEach((row,i)=>{
     const a=found[i];
     row.hidden=![a.name,songs(a).artist,...songs(a).tracks.map(t=>t.title)].some(name=>name.toLowerCase().includes(q))
   });
   $('.m-empty-index').hidden=performers.some(row=>!row.hidden);
   catalog.scrollTop=0
 };
 const select=$('.m-service select'),match=$('.m-match-file'),body=$('.m-setbody'),songList=$('.m-songlist'),refs=$('.m-passages');
 let attach=null;
 select.value=String(service);
 select.onchange=()=>{
   S.musicService=service=Number(select.value);persist();renderAlbum(found[current])
 };
 match.onchange=()=>{
   const file=match.files[0];match.value='';
   if(file&&attach)readingAudio.add([file],attach);
   attach=null
 };
 function openSongs(){
   if(!count)return;
   previousView=view==='index'?'index':'art';
   show('songs');body.scrollTop=0;
   if(wide.matches)select.focus({preventScroll:true})
 }
 $('.m-to-queue').onclick=()=>show('queue');
 function renderAlbum(a){
   if(jukebox){
     const key={photo:'jukebox'};
     renderTracks(key,'',jukeboxSongs.map(title=>({title})));
     return
   }
   if(!a)return;
   const {artist,tracks}=songs(a),scenes=locations(a);
   $('.m-identity').innerHTML=`${portrait(a)}<span>${esc(artist)}<small>Плейлист · ${ID(tracks.length)}</small></span>`;
   renderTracks(a,artist,tracks);
   refs.innerHTML=scenes.map(row=>`<button type="button"><small>${esc(chapter(row))} ${ico('arrow',15)}</small>${esc(row.desc)}</button>`).join('');
   $$('button',refs).forEach((btn,i)=>btn.onclick=()=>{const {v,c,p}=scenes[i];openRead(v,c,readingAnchor(v,p))})
 }
 function renderTracks(a,artist,tracks){
   const [store,base]=musicServices[service];
   const attached=tracks.filter((t,i)=>musicQueue.some(r=>r.artistKey===a.photo+'-'+i&&!r.failed)).length;
   $('.m-matched').textContent=attached?'В очереди '+attached+' из '+tracks.length:a.photo===18?'Rubber Soul · 1965':'';
   $('.m-import').hidden=jukebox;
   songList.innerHTML=tracks.map((t,i)=>{
     const scene=!jukebox&&sceneOf(a,t);
     const url=base+encodeURIComponent([artist,t.title].filter(Boolean).join(' '));
     const local=musicQueue.findIndex(r=>r.artistKey===a.photo+'-'+i&&!r.failed);
     const localHere=local>=0;
     const label=localHere?'Слушать':'Добавить свою запись';
     return `<div class="m-song">
       <button class="m-attach" data-file="${local}" type="button" aria-label="${label} · ${esc(t.title)}" title="${label}">
         <span class="m-order">${ID(i+1)}</span>
         <span class="m-composition" data-literal>${esc(t.title)}<small>${localHere?'Ваша запись':jukebox?'Из сцены':a.photo===18?(i<7?'Rubber Soul · A':'Rubber Soul · B'):scene?esc(t.tag):'Подборка'}</small></span>
         <span class="m-file-action">${ico(local===-1?'plus':'play',16)}</span>
       </button>
       <a class="m-lookup" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(t.title)} · Открыть поиск · ${store}" title="Найти в ${store}">
         <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
       </a>
     </div>`
   }).join('');
   $$('.m-attach',songList).forEach((btn,i)=>btn.onclick=()=>{
     if(+btn.dataset.file>=0){readingAudio.switchTo(+btn.dataset.file,false,musicQueue[+btn.dataset.file].by);return}
     attach={artist:jukebox?'Из автомата':artist,key:a.photo+'-'+i,title:tracks[i].title};match.click()
   });
   reflectArtist(a);
 }
 function reflectArtist(a){
   if(!a)return;
   const sounding=!!player&&!player.paused&&!player.muted;
   for(const btn of $$('.m-attach:not([data-file="-1"])',songList)){
     const active=+btn.dataset.file===playingIndex&&sounding;
     if(btn.getAttribute('aria-pressed')===String(active))continue;
     btn.setAttribute('aria-pressed',String(active));
     $('.m-file-action',btn).innerHTML=active?'<span class="pauseIcon"></span>':ico('play',16);
     btn.title=active?'Пауза':'Слушать';
     btn.setAttribute('aria-label',btn.title+' · '+musicQueue[+btn.dataset.file].name)
   }
   if(jukebox)return;
   const disc=$('.featured',host),artist=songs(a).artist;
   const available=ownedTracks(artist).length>0;
   const playing=sounding&&musicQueue[playingIndex].by===artist;
   const title=(playing?'Пауза':available?'Слушать':'Добавить записи')+' · '+artist;
   if(disc.title===title)return;
   disc.title=title;disc.setAttribute('aria-label',title);
   disc.setAttribute('aria-pressed',String(playing));
   $('.m-badge',disc).innerHTML=playing?'<span class="pauseIcon"></span>':ico(available?'play':'plus',17)
 }
 function displayArtist(i){
   if(!count)return;
   current=i;
   const a=lastArtist=found[i];
   $('.m-number').textContent=ID(i+1)+' / '+ID(count);
   $('h2',panel).textContent=a.name;
   $('.m-songs span',panel).textContent=ID(songs(a).tracks.length);
   renderAlbum(a);body.scrollTop=0;
   $('.m-text span',panel).textContent=chapter(a);
   $('.m-text',panel).setAttribute('aria-label','К абзацу · '+chapter(a));
   listButtons.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
   floatIn($('.m-caption',panel),12,0,385);
   if(wide.matches&&deckMode==='songs')floatIn(songList,16,15,440)
 }
 const goToText=()=>{const a=found[current];if(a)openRead(a.v,a.c,readingAnchor(a.v,a.p))};
 const scene=portraitReel(host,found,current,portrait,displayArtist,()=>{
   const a=found[current];
   if(!a)return;
   if(!readingAudio.listen(songs(a).artist))$('.m-add-album').click()
 });
 $('.m-songs').onclick=openSongs;
 $$('.m-open-songs',catalog).forEach((b,i)=>b.onclick=()=>{scene.set(i);openSongs()});
 show('art');
 $('[data-do=artistPrev]').onclick=()=>scene.turn(-1);
 $('[data-do=artistNext]').onclick=()=>scene.turn(1);
 $('.m-text').onclick=goToText;
 listButtons.forEach((b,i)=>b.onclick=()=>{show('art');scene.set(i)});
 if(count<2)$$('.m-shift').forEach(el=>{el.disabled=true});
 if(!count){
   $('.m-count').hidden=$('.m-songs').hidden=toggler.hidden=$('.m-text').hidden=true;
   $('h2',panel).textContent='Здесь появятся исполнители из прочитанных глав';
   panel.classList.add('m-empty')
 }
 if(jukebox){
   $('.m-album').setAttribute('aria-label','Из музыкального автомата');
   $('.m-identity').innerHTML='<span>Из музыкального автомата<small>Том 01 · '+esc(BOOKS[0].chapters[chapterFor(0,readingAnchor(0,769))].short)+'</small></span>';
   $('.m-service').insertAdjacentHTML('beforebegin',`<div class="m-box-cuts">${recordings.slice(0,2).map((item,i)=>`<button type="button" aria-label="Фон · ${item.name}">${ico('play',15)}${item.name}</button>`).join('')}</div>`);
   $$('.m-box-cuts button').forEach((btn,i)=>btn.onclick=()=>readingAudio.switchTo(i));
   $('.m-mine').innerHTML=ico('plus',15)+' Добавьте свои записи песен из книги, чтобы слушать их здесь';
   $('.m-queue-title h2').textContent='Для чтения'
 }
 const time=$('.m-time'),end=$('.m-length'),play=$('.m-play'),mute=$('.m-sound'),dots=$('.seekLines'),range=$('.waveSeek input'),volume=$('.volumeAdjust input'),repeat=$('.m-repeat');
 function format(sec){
   sec=Math.floor(sec||0);
   return (sec>=3600?Math.floor(sec/3600)+':'+ID(Math.floor(sec/60)%60):Math.floor(sec/60))+':'+ID(sec%60)
 }
 const titles=['Повтор плейлиста','Повтор записи','Без повтора'];
 function renderQueue(){
   rows.innerHTML=musicQueue.map((rec,i)=>`<div class="m-row">
     <button class="m-item" type="button" ${rec.failed?'disabled':''} data-track="${i}">
       <span class="m-idx">${ID(i+1)}</span>
       <span><span class="m-name" data-literal>${esc(rec.name)}</span><small>${rec.failed?'Не удалось прочитать файл':rec.local?(rec.by?esc(rec.by):'С устройства'):rec.scene}</small></span>
       <span class="m-it-state">${ico('play',17)}</span>
     </button>
     ${rec.local?act('mRemove:'+i,ico('close',17),'m-remove','Убрать из плейлиста'):''}
   </div>`).join('');
   $$('.m-item',rows).forEach(b=>b.onclick=()=>readingAudio.switchTo(+b.dataset.track));
   $$('.m-remove',rows).forEach(b=>b.onclick=()=>readingAudio.remove(+b.dataset.do.split(':')[1]))
 }
 let rowCount=-1,lastFailed=-1,track=null,previous=-1,lastMessage='';
 function sync(){
   if(!time.isConnected)return;
   const rec=musicQueue[playingIndex],failed=musicQueue.filter(r=>r.failed).length;
   if(musicQueue.length!==rowCount||failed!==lastFailed){
     renderQueue();renderAlbum(found[current]);rowCount=musicQueue.length;lastFailed=failed;track=null
   }
   if(track!==rec){
     track=rec;
     name.textContent=name.title=rec.name;
     $('.m-titling small').textContent=rec.local?(rec.by||'С устройства'):'Фон для чтения';
     dots.classList.toggle('m-line',!!rec.local);
     dots.innerHTML=rec.local?'':levels[playingIndex].map(h=>`<i style="height:${Math.max(8,h)}%"></i>`).join('');
     previous=-1;
     $$('.m-item',rows).forEach((el,i)=>el.setAttribute('aria-current',String(i===playingIndex)));
     play.dataset.state=''
   }
   const dur=Number.isFinite(player.duration)?player.duration:0;
   range.disabled=!dur;range.max=dur||1;range.value=player.currentTime;
   time.textContent=format(player.currentTime);end.textContent=dur?format(dur):'–:––';
   range.setAttribute('aria-valuetext',time.textContent+' / '+end.textContent);
   const ratio=dur?Math.min(1,player.currentTime/dur):0;
   const ticks=Math.round(60*ratio);
   if(previous!==ticks){[...dots.children].forEach((el,k)=>el.classList.toggle('past',k<ticks));previous=ticks}
   dots.style.setProperty('--pos',ratio*100+'%');
   const paused=player.paused||player.muted;
   if(play.dataset.state!==String(paused)){
     play.dataset.state=String(paused);
     play.innerHTML=paused?ico('play',23):'<span class="pauseIcon"></span>';
     play.title=paused?'Воспроизвести':'Пауза';play.setAttribute('aria-label',play.title);
     stage.classList.toggle('m-playing',!paused);
     if(jukebox)$$('.m-box-cuts button').forEach((btn,i)=>{
       const active=i===playingIndex&&!paused;
       btn.setAttribute('aria-pressed',String(active));
       btn.innerHTML=(active?'<span class="pauseIcon"></span>':ico('play',15))+recordings[i].name
     });
     $$('.m-it-state',rows).forEach((el,i)=>el.innerHTML=i===playingIndex&&!paused?'<span class="pauseIcon"></span>':ico('play',17))
   }
   reflectArtist(jukebox?{photo:'jukebox'}:found[current]);
   const mode=readingAudio.repeat;
   if(repeat.dataset.mode!==mode){
     repeat.dataset.mode=mode;repeat.title=titles[['all','one','off'].indexOf(mode)];
     repeat.setAttribute('aria-label',repeat.title);
   }
   volume.value=player.muted?0:readingAudio.level();
   const icon=+volume.value?'sound':'mute';
   if(mute.dataset.icon!==icon){mute.dataset.icon=icon;mute.innerHTML=ico(icon,19)}
   if(readingAudio.message!==lastMessage){lastMessage=readingAudio.message;if(lastMessage)toast(lastMessage)}
 }
 const input=$('.m-file'),albumFiles=$('.m-album-files'),keep=$('.m-keep');
 keep.onchange=()=>recordShelf.remember(keep.checked);
 let albumTitle=null;
 $('.m-add-album').onclick=()=>{
   if(!found[current])return;
   albumTitle=songs(found[current]).artist;albumFiles.click()
 };
 albumFiles.onchange=()=>{
   const files=Array.from(albumFiles.files);albumFiles.value='';
   if(files.length)readingAudio.add(files,null,albumTitle)
 };
 // A cancelled file chooser also dispatches a bubbling cancel event.
 for(const field of [input,match,albumFiles])field.addEventListener('cancel',e=>e.stopPropagation());
 $$('.m-load').forEach(b=>b.onclick=()=>input.click());
 input.onchange=()=>{
   const files=Array.from(input.files);
   input.value='';
   if(!files.length)return;
   show('queue');readingAudio.add(files)
 };
 range.oninput=()=>{readingAudio.seek(+range.value);sync()};
 play.onclick=()=>readingAudio.toggle();
 $('.m-next').onclick=()=>readingAudio.advance(1);
 $('.m-prev').onclick=()=>readingAudio.advance(-1);
 repeat.onclick=()=>{readingAudio.cycle();toast(repeat.title)};
 mute.onclick=()=>{const v=$('.volumeAdjust');v.hidden=!v.hidden;mute.setAttribute('aria-expanded',String(!v.hidden))};
 volume.oninput=()=>readingAudio.volume(+volume.value);
 const resize=()=>show(view);
 wide.addEventListener('change',resize);
 readingAudio.watch(sync);sync();
 const clock=setInterval(sync,350);
 const dispose=()=>{
   clearInterval(clock);clearTimeout(toastTimer);
   wide.removeEventListener('change',resize);readingAudio.watch(null);scene.destroy();
   if(jukebox&&!musicAvailable())readingAudio.stop();
   refreshMusic()
 };
 if(overlay)overlay.clean(dispose);else disposeDialog=dispose;
 if(jukebox){
   releasePrime?.();
   selectAudio(1);
   if(player.paused||player.muted)readingAudio.toggle()
 }
}


// Move one straight, bounded row of records. The hit targets below the
// pictures never move. The selected image stays upright during playback.
function portraitReel(host,list,initial,portrait,changed,open){
 const reel=$('.m-reel',host),count=list.length,still=reduced();
 const mod=i=>(i%count+count)%count;
 const slots=count>1?[-2,-1,0,1,2]:[0];
 const discs=slots.map(k=>{
   const el=document.createElement('button');
   el.type='button';el.className='songNode'+(k===0?' featured':'');
   el.tabIndex=k===0?0:-1;
   if(k!==0)el.setAttribute('aria-hidden','true');
   el.innerHTML='<span class="m-vinyl"><span class="m-face"></span></span>'+(k===0&&count?'<span class="m-badge"></span>':'');
   if(!count)el.disabled=true;
   reel.append(el);
   el.onclick=e=>{
     if(e.detail&&performance.now()<suppress)return;
     if(!k)open();else turn(Math.sign(k))
   };
   return {k,el,face:el.querySelector('.m-face')}
 });
 let index=initial,size=0,pitch=0,shift=0,anim=0,drag=null,suppress=0,wheel=0;
 function draw(d){
   shift=d;
   host.style.setProperty('--shift',(d*pitch*.25).toFixed(2)+'px');
   for(const {k,el} of discs){
     const x=k+d,a=Math.abs(x),f=Math.min(1,a);
     el.style.visibility=a>1.91?'hidden':'visible';
     el.style.zIndex=String(10-Math.round(4*a));
     el.style.transform=`translate3d(calc(-50% + ${(x*pitch).toFixed(2)}px),calc(-50% + ${(f*size*.059).toFixed(2)}px),0) rotate(${(x*11).toFixed(1)}deg) scale(${(1-.397*f).toFixed(4)})`;
     el.style.opacity=String(Math.max(0,1-.48*f-Math.max(0,a-1)*.84));
     el.style.filter=`blur(${(f*1.35).toFixed(2)}px)`
   }
 }
 function resize(){
   if(host.clientWidth<1||host.clientHeight<1)return;
   size=Math.floor(Math.min(412,host.clientWidth*.626,host.clientHeight*.79));
   pitch=Math.max(size*.87,host.clientWidth*.446);
   host.style.setProperty('--record',size+'px');draw(shift)
 }
 function set(next){
   cancelAnimationFrame(anim);anim=0;
   if(!count)return;
   index=mod(next);
   for(const {k,el,face} of discs){
     const a=list[mod(index+k)];
     face.innerHTML=portrait(a);
     if(k)el.setAttribute('aria-label',a.name)
   }
   draw(0);changed(index)
 }
 function turn(dir){
   if(count<2)return;
   if(anim){cancelAnimationFrame(anim);anim=0}
   if(still){set(index+dir);return}
   const start=performance.now(),from=shift;
   const duration=220+120*Math.min(1,Math.abs(dir+from));
   function step(t){
     const time=Math.max(0,Math.min(1,(t-start)/duration));
     draw(from-(from+dir)*(1-Math.pow(1-time,3)));
     if(time<1)anim=requestAnimationFrame(step);
     else if(dir)set(index+dir);
     else{anim=0;draw(0)}
   }
   anim=requestAnimationFrame(step)
 }
 host.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||count<2)return;
   drag={start:e.clientX,id:e.pointerId,at:performance.now(),moved:false};
   (e.target.closest('button')||host).setPointerCapture(e.pointerId)
 };
 host.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.start;
   if(Math.abs(dx)<6&&!drag.moved)return;
   if(anim){cancelAnimationFrame(anim);anim=0}
   drag.moved=true;
   if(!still)draw(Math.max(-1,Math.min(1,dx/pitch)))
 };
 function release(e){
   if(!drag||drag.id!==e.pointerId)return;
   const hand=drag;drag=null;
   if(!hand.moved)return;
   suppress=performance.now()+240;
   const dx=e.clientX-hand.start;
   const threshold=performance.now()-hand.at<285?20:Math.min(60,pitch*.23);
   turn(e.type==='pointerup'&&Math.abs(dx)>threshold?-Math.sign(dx):0)
 }
 host.onpointerup=host.onpointercancel=host.onlostpointercapture=release;
 host.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();turn(e.key==='ArrowRight'?1:-1)
 };
 host.onwheel=e=>{
   const horizontal=e.shiftKey?e.deltaY:e.deltaX;
   if(Math.abs(horizontal)<4||(!e.shiftKey&&Math.abs(e.deltaY)>Math.abs(horizontal)))return;
   e.preventDefault();
   const t=performance.now();
   if(t-wheel>340)turn(Math.sign(horizontal));
   wheel=t
 };
 const observer=new ResizeObserver(resize);observer.observe(host);
 resize();set(index);
 return {set,turn,resize,destroy(){observer.disconnect();cancelAnimationFrame(anim)}}
}

