const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const cards=[
 {n:'Dark Magician',a:2500,d:2100,t:'dark',art:'DM',s:'A master of the mystical arts.'},
 {n:'Blue-Eyes Dragon',a:3000,d:2500,t:'dragon',art:'BE',s:'A beautiful dragon with immense power.'},
 {n:'Curse of Dragon',a:2000,d:1500,t:'dragon',art:'CD',s:'An ancient dragon cloaked in flame.'},
 {n:'Celtic Guardian',a:1400,d:1200,t:'warrior',art:'CG',s:'An elf wielding a legendary sword.'},
 {n:'Summoned Skull',a:2500,d:1200,t:'fiend',art:'SS',s:'A demon born from the dark.'},
 {n:'Gaia the Fierce Knight',a:2300,d:2100,t:'warrior',art:'GA',s:'A noble knight charging into battle.'},
 {n:'Man-Eater Bug',a:450,d:600,t:'bug',art:'MB',s:'This insect flips monsters by force.'},
 {n:'Flame Swordsman',a:1800,d:1600,t:'warrior',art:'FS',s:'Forged in an eternal flame.'},
 {n:'Mystical Elf',a:800,d:2000,t:'spell',art:'ME',s:'A guardian of pure white magic.'},
 {n:'Red-Eyes Dragon',a:2400,d:2000,t:'dragon',art:'RE',s:'The ferocious red-eyed dragon.'}
];
let deck=cards.slice(0,5), hand=[], playerField=[], enemyField=[], enemyLP=8000, playerLP=8000, selected=null, drawn=0, grave=0, gameOver=false;

function cardEl(c,small=false){const el=document.createElement('button');el.className='card '+c.t+(small?' mini':'');el.innerHTML=`<div class="card-head">${small?'':'★ '.repeat(4)}</div><div class="art"><span>${c.art}</span><i></i></div><div class="card-name">${c.n}</div>${small?'':`<div class="stats">ATK / ${c.a}<em>DEF / ${c.d}</em></div>`}`;return el}
function renderDeck(){const g=$('#deckGrid');g.innerHTML='';cards.forEach((c,i)=>{const el=cardEl(c);el.onclick=()=>toggleDeck(i);const count=deck.filter(x=>x.n===c.n).length;if(count)el.classList.add('owned');g.appendChild(el)}) ;$('#deckSize').textContent=deck.length;$('#deckStatus').textContent=deck.length>=5?'Ready':'Add cards';$('#startBtn').disabled=deck.length<5}
function toggleDeck(i){const c=cards[i],n=deck.filter(x=>x.n===c.n).length;if(n>0)deck=deck.filter((x,j)=>!(x.n===c.n&&j===deck.findIndex(y=>y.n===c.n)));else if(deck.length<20)deck.push(c);renderDeck()}
function showModal(){renderDeck();$('#deckModal').classList.remove('hidden')}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),1400)}
function render(){const ph=$('#playerHand');ph.innerHTML='';hand.forEach((c,i)=>{const el=cardEl(c);el.onclick=()=>selectCard(i,el);ph.appendChild(el)});const eh=$('#enemyHand');eh.innerHTML='';for(let i=0;i<3;i++){const el=document.createElement('div');el.className='card enemy-card';el.innerHTML='<b>SHADOW<br>DUELS</b>';eh.appendChild(el)}renderZones()}
function renderZones(){const p=$('#playerMonsters'),e=$('#enemyMonsters');p.innerHTML='';e.innerHTML='';for(let i=0;i<5;i++){let z=document.createElement('div');z.className='zone';if(playerField[i]){let el=cardEl(playerField[i],true);el.onclick=()=>selectField(i);z.appendChild(el)}p.appendChild(z);let ez=document.createElement('div');ez.className='zone';if(enemyField[i]){let el=cardEl(enemyField[i],true);ez.appendChild(el)}e.appendChild(ez)};$('#battleBtn').disabled=!selectedField}
let selectedField=null;
function selectField(i){selectedField=i;$$('.monster-row.player-row .card').forEach(x=>x.classList.remove('selected'));const c=$('#playerMonsters').children[i].querySelector('.card');if(c)c.classList.add('selected');$('#battleBtn').disabled=false}
function selectCard(i,el){if(gameOver)return;if(playerField.length>=5){toast('Monster zones full');return}$$('.player-hand .card').forEach(x=>x.classList.remove('selected'));el.classList.add('selected');const c=hand.splice(i,1)[0];playerField.push(c);render();toast(c.n+' summoned!');$('#log p').textContent=c.n+' entered the field.'}
function draw(){if(gameOver)return;if(hand.length>=5){toast('Hand is full');return}if(drawn>=deck.length){toast('Deck exhausted');return}hand.push(deck[drawn++%deck.length]);render();$('#deckCount').textContent=Math.max(0,deck.length-drawn);$('#log p').textContent='You drew a card.'}
function enemyTurn(){if(gameOver)return;$('#phaseLabel').textContent='ENEMY TURN';$('#turnLabel').textContent='WAIT';let c=cards[(Math.floor(Math.random()*7)+3)%cards.length];setTimeout(()=>{if(enemyField.length<5)enemyField.push(c);render();$('#log p').textContent='Enemy summons '+c.n+'.';setTimeout(()=>{enemyField.length?playerLP=Math.max(0,playerLP-300):null;if(playerLP===0)end(true);else{$('#phaseLabel').textContent='MAIN PHASE';$('#turnLabel').textContent='YOUR TURN';$('#log p').textContent='Your move.'}},700)},500)}
function battle(){if(selectedField===null||!playerField[selectedField]){toast('Select a monster first');return}const atk=playerField[selectedField].a;if(enemyField.length){let e=enemyField.shift(),diff=atk-e.a;if(diff>=0){grave++;enemyLP=Math.max(0,enemyLP-diff);$('#log p').textContent=e.n+' destroyed! −'+diff+' LP';if(enemyLP===0)end(false)}else{let d=-diff;playerField.splice(selectedField,1);playerLP=Math.max(0,playerLP-d);$('#log p').textContent='Your monster was defeated! −'+d+' LP';if(playerLP===0)end(true)}}else{let dmg=atk;enemyLP=Math.max(0,enemyLP-dmg);$('#log p').textContent='Direct attack! −'+dmg+' LP';if(enemyLP===0)end(false)}selectedField=null;$('#enemyLP')?.remove();$('#graveCount').textContent=grave;render();setTimeout(enemyTurn,700)}
function end(win){gameOver=true;$('#log p').textContent=win?'Defeat — the shadow claims you.':'Victory — you conquered the duel!';toast(win?'DEFEAT':'VICTORY')}

$('#menu').onclick=showModal;$('#closeModal').onclick=()=>$('#deckModal').classList.add('hidden');$('#startBtn').onclick=()=>{$('#deckModal').classList.add('hidden');hand=[];playerField=[];enemyField=[];drawn=0;grave=0;enemyLP=8000;playerLP=8000;gameOver=false;render();draw();draw();draw();toast('Duel started')};$('#deckBtn').onclick=draw;$('#battleBtn').onclick=battle;$('#sound').onclick=()=>toast('Sound on');renderDeck();
// start with a duel-ready hand
hand=[deck[0],deck[1],deck[2]];playerField=[];enemyField=[cards[6],cards[8]];render();
