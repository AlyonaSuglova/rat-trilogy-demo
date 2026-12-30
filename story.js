
function storyLinks(){
 const target=$('.contName');
 target.insertAdjacentHTML('beforeend',`<nav class="storyLinks" aria-label="О романе">${act('blurb','О книге')}${act('recap','Что было раньше')}</nav>`);
}


// Номер слева — первый абзац после события. Сама страница ещё может быть не прочитана.
const stories=[
 {intro:'Восемнадцать августовских дней у моря. Студент возвращается на каникулы в родной город, засиживается с Крысой в баре Джея и знакомится с девушкой из магазина пластинок. Спустя годы он пробует записать это лето по памяти',
  prior:'',memory:[]}
];
function storyCard(recap){
 const v=state.v,b=BOOKS[v],desc=stories[v];
 const section=(title,copy)=>`<section class="storySlice"><h3>${esc(title)}</h3><p>${esc(copy)}</p></section>`;
 const through=n=>{
   if(guideMode)return BOOKS[n].events.filter(visited).slice(-3).map(e=>e.summary).join('. ');
   const bound=Math.min(S.mark[n]?.p??0,(nextObservation(n)?.p??Infinity)-1);
   return stories[n].memory.filter(([p])=>p<=bound).slice(-3).map(([,s])=>s).join('. ');
 };
 let body='';
 if(recap){
   const prev=v-1;
   if(v>0){
     const old=BOOKS[prev],past=through(prev),end=!nextObservation(prev)&&S.mark[prev]?.p>=old.chapters.at(-1).start;
     if(past&&!end)body+=section(old.title,past);
     if(end) body+=section(old.title,stories[prev].prior);
     else if(!past)body+=section(old.title,'Пересказ появится по мере чтения этой книги');
   }
   const mark=S.mark[v];
   body+=section(b.title+(mark?' · '+b.chapters[mark.c].short:''),through(v)||(mark?'Вы в самом начале книги. Пересказ появится после первых событий':'Вы ещё не начали эту книгу'));
 } else body=section(`${years[v]} · ${v===3?'Продолжение трилогии':'Том '+ID(v+1)}`,desc.intro)+section('О пробном фрагменте','Шесть коротких заметок помогут познакомиться с героями и местами романа. Текст романа в эту версию не входит.')+backgroundNote(v);
 sheet(recap?'Что было раньше':b.title,`<div class="storyScroll">${body}</div><div class="dashActions">${act('resume',`${S.mark[v]?'Продолжить':'Начать чтение'} ${ico('arrow',18)}`,'pill')}${act('close','К главам','textlink')}</div>`,'bookStory');
 if(recap){
   const parts=$$('.storySlice h3',modal);
   parts.forEach((title,i)=>title.dataset.titleInk=v-parts.length+1+i)
 }else $('.sheet-inner>header h2',modal).dataset.titleInk=v;
 const historyBox=$('.bookHistory',modal);
 if(historyBox)historyBox.ontoggle=()=>{
   // The toggle event may be delivered after a fast close or another sheet.
   if(!historyBox.open||!historyBox.isConnected)return;
   const pane=historyBox.closest('.storyScroll');
   pane?.scrollTo({top:historyBox.offsetTop,behavior:reduced()?'instant':'smooth'});
 };
}


const timeline=[
 ['1978–1979','В апреле 1978 года на бейсбольном матче в Токио Мураками вдруг решил, что сможет написать роман. После смены в джазовом баре он садился за кухонный стол. Через год «Слушай песню ветра» получила премию журнала «Гундзо» для начинающих авторов',
  'В августе 1970 года, пока друзья проводят лето у моря, в Осаке идёт первая в Азии Всемирная выставка. Её тема — прогресс и гармония для человечества. У двух завсегдатаев бара Джея на будущее куда меньше планов',
  'Парк выставки Expo ’70','https://www.expo70-park.jp/languages/english/expo70/'],

];
function backgroundNote(v){
 const [period,process,zeit,source,url]=timeline[v];
 const link=(name,href)=>`<a href="${href}" rel="noreferrer noopener" target="_blank">${name}</a>`;
 return `<details class="bookHistory"><summary>Историческая справка${ico('plus',18)}</summary>
 <div><h3>Как писалась книга · ${period}</h3><p>${esc(process)}</p>
 <h3>Япония · ${years[v]}</h3><p>${esc(zeit)}</p>
 <footer>${v===3?'Послесловие автора к роману':link('Предисловие Мураками','https://cdn.penguin.co.uk/dam-assets/books/9781529957747/9781529957747-sample.pdf#page=18')} · ${link('Хронология издательства «Синтёся»','https://www.shinchosha.co.jp/special/hm_works/timeline.html')} · ${link(esc(source),url)}</footer></div></details>`;
}

