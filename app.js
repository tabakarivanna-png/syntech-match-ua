const products={map:{name:'Syntech Map for Creatio',url:'https://marketplace.creatio.com/app/syntech-map-creatio',why:'Покаже клієнтів і об’єкти на карті, допоможе планувати маршрути та бачити географію процесів у CRM.'},pivot:{name:'Syntech Pivot for Creatio',url:'https://marketplace.creatio.com/app/syntech-pivot-creatio',why:'Перетворить великі масиви даних на зрозумілі багатовимірні зрізи — без постійних вивантажень в Excel.'},kanban:{name:'Syntech Kanban View for Creatio',url:'https://marketplace.creatio.com/app/syntech-kanban-view-creatio',why:'Зробить рух лідів, угод і завдань прозорим: етапи видно одразу, а керування працює drag-and-drop.'},gantt:{name:'Syntech Gantt View for Creatio',url:'https://marketplace.creatio.com/app/syntech-gantt-view-creatio',why:'Дає спільне бачення термінів, критичних залежностей і реального стану робіт на одній часовій шкалі.'},manufacturing:{name:'Syntech Manufacturing',url:'https://syntechmanufacturing.com/',why:'Об’єднає виробничі замовлення, сировину, залишки та цехові операції в керований наскрізний процес.'},pms:{name:'Syntech Project Management Studio',url:'https://syntechdigital.cloud/project-management-studio',why:'Допоможе керувати завантаженням команди, часом і виконанням робіт у єдиному середовищі.'},whiteboard:{name:'Syntech Whiteboard',url:'https://syntechwhiteboard.digital/',why:'Створить простір для спільного планування, схем процесів і швидких рішень у реальному часі.'}};
const cards=[
 {tag:'TEAM CAPACITY',key:'pms',q:'Нові задачі беруть у роботу, хоча ключові фахівці вже перевантажені?',d:'Ресурсний конфлікт стає очевидним лише тоді, коли дедлайн зірвано або команда починає працювати у режимі пожежі.'},
 {tag:'SALES CONTROL',key:'kanban',q:'Угода «зависла», але про це дізнаються лише на планірці або наприкінці місяця?',d:'Наступний крок не зафіксований, відповідальний змінюється, а реальний стан воронки захований у нотатках і чатах.'},
 {tag:'PROJECT RISK',key:'gantt',also:'pms',q:'Одна затримана задача непомітно зсуває весь проєкт — і ніхто не бачить цього заздалегідь?',d:'Команда виконує свою частину роботи, але залежності між задачами та критичний шлях не видно в одному плані.'},
 {tag:'PRODUCTION FLOW',key:'manufacturing',q:'Клієнт питає про готовність партії, а відповідь доводиться збирати телефоном по цехах?',d:'Статус замовлення, виробіток, залишки та етапи деталей не пов’язані в єдиний процес — тому обіцянки клієнту роблять навмання.'},
 {tag:'PROJECT ECONOMICS',key:'pms',q:'Ви не можете чесно відповісти, скільки часу команда вже витратила на проєкт і чи є він прибутковим?',d:'Трудовитрати згадують постфактум, а менеджер керує завантаженням на відчуттях — без єдиної картини по людях і задачах.'},
 {tag:'EXECUTION CLARITY',key:'kanban',also:'gantt',q:'Команда постійно «зайнята», але неможливо одним поглядом зрозуміти, що реально рухає результат?',d:'Робота розчиняється в задачах, чатах і таблицях: пріоритети змінюються, вузькі місця не видно, а контроль потребує ручних статусів.'},
 {tag:'DEADLINE CONTROL',key:'gantt',q:'Термін, який пообіцяли клієнту, існує окремо від реального плану робіт?',d:'Через невидимі залежності команда погоджує нові дати «на око», а про ризик зриву дізнається надто пізно.'},
 {tag:'INVENTORY RISK',key:'manufacturing',q:'Сировина закінчується саме тоді, коли виробництво вже запланувало запуск?',d:'Закупівлі, склад і виробничі замовлення бачать різні картини. Наслідок — простої, термінові закупівлі й втрата маржі.'},
 {tag:'PRODUCTION COMMITMENT',key:'manufacturing',q:'Відділ продажів уже пообіцяв дату клієнту, але цех не підтверджував, що її реально витримати?',d:'Виробниче планування, залишки та фактичний стан замовлення не синхронізовані — тому бізнес ризикує репутацією й маржею.'}
];
let index=0,yes=[],dragStart=0,dragX=0;
const $=id=>document.getElementById(id),card=$('swipeCard');
const WEBHOOK_URL='https://webhooks.creatio.com/webhooks/d61cb27f-d526-40df-97d0-c189724c8cae';
function sendWebhook(){
  const payload={
    name:$('name').value.trim(),
    company:$('company').value.trim(),
    phone:$('phone').value.trim(),
    email:$('email').value.trim(),
    formType:'consultation',
    tracking:{submitted_from:'https://syntech.digital/ua',submitted_at:new Date().toISOString()}
  };
  console.log('[webhook] sending',payload);
  fetch(WEBHOOK_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),keepalive:true})
    .then(async res=>{
      if(res.ok) console.log('[webhook] success',res.status,payload);
      else console.error('[webhook] failed',res.status,await res.text());
    })
    .catch(err=>console.error('[webhook] error',err));
}
$('briefForm').addEventListener('submit',e=>{e.preventDefault();sendWebhook();$('intro').classList.add('hidden');$('game').classList.remove('hidden');$('step').textContent='02 / 02';renderCard()});
function renderCard(){const c=cards[index];$('cardIndex').textContent=`Картка ${index+1} з ${cards.length}`;$('progressFill').style.width=`${index/cards.length*100}%`;$('badge').textContent=c.tag;$('question').textContent=c.q;$('details').textContent=c.d;card.style.cssText='';}
function vote(isYes){const c=cards[index];if(isYes)yes.push(c);card.style.transform=`translateX(${isYes?700:-700}px) rotate(${isYes?18:-18}deg)`;card.style.opacity=0;setTimeout(()=>{index++;if(index===cards.length)showResult();else renderCard()},260)}
function showResult(){ $('game').classList.add('hidden');$('result').classList.remove('hidden');$('step').textContent='MATCH';$('score').textContent=Math.min(99,95+yes.length);const company=$('company').value.trim();const industry=$('industry').value.trim();const pain=$('pain').value.toLowerCase();const priority=['pms','kanban','gantt','manufacturing'];const votes=Object.fromEntries(priority.map(key=>[key,0]));yes.forEach(c=>{votes[c.key]++;if(c.also)votes[c.also]++});const keywords=[['вироб','manufacturing'],['цех','manufacturing'],['сировин','manufacturing'],['продаж','kanban'],['лід','kanban'],['воронк','kanban'],['дедлайн','gantt'],['термін','gantt'],['проєкт','pms'],['команд','pms'],['завантаж','pms']];keywords.forEach(([word,key])=>{if(pain.includes(word))votes[key]+=2});const selected=priority.sort((a,b)=>votes[b]-votes[a]).slice(0,2);$('resultTitle').innerHTML=`Для ${escapeHtml(company)} —<br><em>ідеальний match.</em>`;$('resultCopy').textContent=`На основі відповідей і контексту «${industry}» ми підібрали рішення, яке зробить ключові процеси вашої команди прозорішими та керованими.`;$('solutions').innerHTML=selected.map((key,n)=>solutionHtml(products[key],n)).join('');}
function solutionHtml(p,n){return `<article class="solution"><span class="solution-label">${n?'Secondary solution':'Primary solution'}</span><h3><a href="${p.url}" target="_blank" rel="noopener">${p.name} ↗</a></h3><p>${p.why}</p></article>`}
function escapeHtml(s){const d=document.createElement('div');d.textContent=s;return d.innerHTML}
$('yesButton').onclick=()=>vote(true);$('noButton').onclick=()=>vote(false);document.addEventListener('keydown',e=>{if(!$('game').classList.contains('hidden')){if(e.key==='ArrowRight')vote(true);if(e.key==='ArrowLeft')vote(false)}});
card.addEventListener('pointerdown',e=>{dragStart=e.clientX;dragX=0;card.setPointerCapture(e.pointerId);card.style.transition='none'});card.addEventListener('pointermove',e=>{if(!dragStart)return;dragX=e.clientX-dragStart;card.style.transform=`translateX(${dragX}px) rotate(${dragX/18}deg)`;card.querySelector(dragX>0?'.yes':'.no').style.display=Math.abs(dragX)>35?'block':'none'});card.addEventListener('pointerup',()=>{card.style.transition='';card.querySelectorAll('.choice').forEach(x=>x.style.display='');if(Math.abs(dragX)>85)vote(dragX>0);else card.style.transform='';dragStart=0});
$('restart').onclick=()=>{index=0;yes=[];$('result').classList.add('hidden');$('intro').classList.remove('hidden');$('step').textContent='01 / 02';$('briefForm').reset()};
