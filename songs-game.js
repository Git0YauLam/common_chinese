/* 🎵 香港歌詞大冒險 — 遊戲程式（songs-game.js）
   以後更新：成個檔案換走就得，songs.html 入面嘅歌詞唔會受影響 */
const $=s=>document.querySelector(s);
const app=$('#app');
const SHK='hkSongs_shared',PK='hkSongs_p_',OLDK='hkSongs_v1';
function load(k){try{return JSON.parse(localStorage.getItem(k))||null;}catch(e){return null;}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}

/* ---------- 💾 共用資料（歌詞）+ 每個玩家自己嘅進度 ---------- */
let SH=load(SHK);
if(!SH){const old=load(OLDK);
  SH={edits:(old&&old.edits)||{},wordlist:(old&&old.wordlist)||'',players:[],cur:''};
  if(old&&(old.learned||old.stamps||old.chars)){delete old.edits;delete old.wordlist;SH.players=['小朋友'];SH.cur='小朋友';put(PK+'小朋友',old);}
  put(SHK,SH);}
function fixSH(){SH.edits=SH.edits||{};SH.wordlist=SH.wordlist||'';SH.players=SH.players||[];SH.cur=SH.cur||'';}
fixSH();
let S={};
function fixS(){S.chars=S.chars||{};S.wrong=S.wrong||{};S.stamps=S.stamps||{};S.learned=S.learned||{};S.tokens=S.tokens||0;}
fixS();
function save(){if(SH.cur)put(PK+SH.cur,S);put(SHK,SH);}
function loadPlayer(n){S=load(PK+n)||{};fixS();SH.cur=n;save();}

const HAN=/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/;
const han=s=>Array.from(s||'').filter(c=>HAN.test(c));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const VAR={'裡':'裏','着':'著','綫':'線','衞':'衛','啓':'啟','峯':'峰','麪':'麵','祢':'你','袮':'你','妳':'你','祂':'他','爲':'為','眞':'真','説':'說','衆':'眾','麽':'麼'};
const norm=c=>VAR[c]||c;
const COLLOQ=new Set(Array.from('嘅咗佢唔喺啲嘢冇哋噉嚟啱乜咩嗰喇囉喎嘞吖啩嚿搵晒冚嘥攰瞓咪畀睇氹'));
const countable=c=>!COLLOQ.has(c);
const LEVELS=[[0,'🐣 字BB'],[100,'🐥 識字小兵'],[300,'🦊 字仔'],[700,'🐯 字俠'],[1200,'🦁 字王'],[2000,'🐉 字霸'],[3000,'👑 字神']];

function getSong(id){const b=SONGS.find(x=>x.id===id);const e=SH.edits[id]||{};
  return Object.assign({},b,{yt:e.yt!=null?e.yt:b.yt,lyrics:e.lyrics!=null?e.lyrics:b.lyrics,times:e.times||b.times||[]});}
function lines(sg){return (sg.lyrics||'').split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('#')&&han(l).length);}
function ytId(u){u=(u||'').trim();if(/^[\w-]{11}$/.test(u))return u;const m=u.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/);return m?m[1]:'';}
function hasTiming(sg){return !!(ytId(sg.yt)&&sg.times&&sg.times.length);}
function stars(id){const s=S.stamps[id]||{};return (s.listen?1:0)+((s.dict||0)>=80?1:0)+((s.word||0)>=8?1:0);}
function starStr(id){const n=stars(id);return '⭐'.repeat(n)+'☆'.repeat(3-n);}
function levelName(n){let t=LEVELS[0][1];LEVELS.forEach(([k,v])=>{if(n>=k)t=v;});return t;}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function addTok(n){S.tokens=Math.max(0,S.tokens+n);save();const t=$('.tok');if(t){t.textContent='🪙 '+S.tokens;t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop');}}
function party(e){const list=e?[e,'✨']:['🎉','⭐','🎵','🪙','✨'];for(let i=0;i<16;i++){const s=document.createElement('span');s.className='fly';s.textContent=list[i%list.length];s.style.left=Math.random()*90+'vw';s.style.top=(60+Math.random()*30)+'vh';s.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(s);setTimeout(()=>s.remove(),2200);}}
function screen(title,body,back){stopYTTimer();
  app.innerHTML=`<div class="top">${back?`<button class="back" onclick="${back}">⬅</button>`:''}<b>${title}</b><span class="tok">🪙 ${S.tokens}</span></div><div class="body">${body}</div>`;
  window.scrollTo(0,0);}
const INPUT='autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"';
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.id==='ans'){e.preventDefault();const b=[...document.querySelectorAll('button.ok')].find(x=>!x.disabled);if(b)b.click();}});

/* ---------- 📋 字詞表 + 📚 已學字庫（唔重複計）---------- */
let _lk=null,_lset=new Set();
function listSet(){const k=WORD_LIST+'\n'+SH.wordlist;if(k!==_lk){_lk=k;_lset=new Set(han(k).map(norm).filter(countable));}return _lset;}
function learnedCount(){return Object.keys(S.learned).length;}
function isLearned(c){return !!S.learned[norm(c)];}
function counts(){const L=listSet(),ks=Object.keys(S.learned);let a=0;ks.forEach(c=>{if(L.has(c))a++;});return {tot:ks.length,inL:a,out:ks.length-a,N:L.size};}
function progHtml(){const c=counts();
  return `<b>${levelName(c.tot)}</b><br>`+(c.N
   ?`📋 字詞表字：<span class="big">${c.inL}</span> / ${c.N} <span class="hint">（${Math.floor(c.inL*100/c.N)}%）</span>
     <div class="bar"><div style="width:${c.inL*100/c.N}%"></div></div>
     <div style="margin-top:6px">🌟 字詞表以外：<b>${c.out}</b> 字　｜　📚 總共：<b>${c.tot}</b> 字</div>`
   :`📚 已學 <span class="big">${c.tot}</span> 字<div class="hint">💡 去「⚙️ 家長設定」貼上《香港小學學習字詞表》，就會分開計「字詞表字」同「字詞表以外」</div>`);}
function lcHtml(cs){const L=listSet();return cs.map(c=>L.size&&!L.has(c)?`<span style="color:#8e7cc3">${c}</span>`:c).join('');}
function bank(chars,from){const added=[];let dup=0;
  new Set(chars.map(norm)).forEach(c=>{if(!HAN.test(c)||!countable(c))return;
    if(S.learned[c]){dup++;return;}S.learned[c]={f:from,d:Date.now()};added.push(c);});
  save();return {added,dup};}
function songChars(sg){return [...new Set(han(lines(sg).join('')).map(norm))].filter(countable);}
function songNewCount(sg){return songChars(sg).filter(c=>!S.learned[c]).length;}

/* ---------- 👤 玩家 ---------- */
function playerPick(){showYT(false);
  const list=SH.players.map((n,i)=>{const d=load(PK+n)||{};const k=Object.keys(d.learned||{}).length;
    return `<button style="width:100%;font-size:24px;text-align:left" onclick="pickP(${i})">👤 ${esc(n)}　<small>📚 ${k} 字 · 🪙 ${d.tokens||0}</small></button>`;}).join('');
  screen('👤 邊個玩？',`<div class="card">${list||'未有玩家，加一個先！👇'}</div>
   <button class="ok" onclick="addP()">➕ 新玩家</button>
   <div class="hint">每個玩家有自己嘅星星、代幣、錯字簿同已學字。歌詞大家共用。</div>`,SH.cur?'home()':'');}
function pickP(i){loadPlayer(SH.players[i]);home();}
function addP(){const n=(prompt('玩家名（例如：小明）')||'').trim().slice(0,12);if(!n)return;
  if(SH.players.includes(n)){alert('已經有呢個名喇');return;}
  SH.players.push(n);loadPlayer(n);home();}
function delP(){if(!confirm(`刪除玩家「${SH.cur}」同佢所有進度？`))return;
  localStorage.removeItem(PK+SH.cur);SH.players=SH.players.filter(x=>x!==SH.cur);SH.cur='';S={};fixS();save();playerPick();}

/* ---------- 🔈 廣東話電腦聲 ---------- */
let zhVoice=null;
function pickVoice(){if(!window.speechSynthesis)return;const v=speechSynthesis.getVoices();zhVoice=v.find(x=>/^(zh[-_]HK|yue)/i.test(x.lang))||null;}
if(window.speechSynthesis){pickVoice();speechSynthesis.onvoiceschanged=pickVoice;}
function speak(t,rate){if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='zh-HK';if(zhVoice)u.voice=zhVoice;u.rate=rate||0.8;speechSynthesis.speak(u);}

/* ---------- 🎬 YouTube ---------- */
let ytReady=false,player=null,playerOK=false,curVid='',ytTimer=null,ytQueue=null,LT=null;
window.onYouTubeIframeAPIReady=function(){ytReady=true;if(ytQueue){const q=ytQueue;ytQueue=null;withVideo(q.id,q.cb);}};
(function(){const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s);})();
function showYT(on){$('#ytwrap').style.display=on?'block':'none';if(!on&&playerOK){try{player.pauseVideo();}catch(e){}}}
function withVideo(id,cb){
  if(!id)return;
  if(!ytReady){ytQueue={id,cb};return;}
  if(!player){curVid=id;player=new YT.Player('yt',{videoId:id,playerVars:{playsinline:1,rel:0},events:{onReady:()=>{playerOK=true;if(cb)cb();}}});return;}
  if(!playerOK){setTimeout(()=>withVideo(id,cb),300);return;}
  if(curVid!==id){curVid=id;player.cueVideoById(id);setTimeout(()=>{if(cb)cb();},500);}else if(cb)cb();
}
function stopYTTimer(){if(ytTimer){clearInterval(ytTimer);ytTimer=null;}}
function playSeg(a,b){stopYTTimer();try{player.seekTo(Math.max(0,a),true);player.playVideo();}catch(e){return;}
  if(b!=null)ytTimer=setInterval(()=>{try{if(player.getCurrentTime()>=b){player.pauseVideo();stopYTTimer();}}catch(e){stopYTTimer();}},150);}
function playLine(sg,L,i){const id=ytId(sg.yt);
  if(id&&sg.times[i]!=null){showYT(true);const end=sg.times[i+1]!=null?sg.times[i+1]:sg.times[i]+7;withVideo(id,()=>playSeg(sg.times[i]-0.2,end));}
  else speak(L[i]);}

/* ---------- 📝 對答案 ---------- */
function record(c,ok,ctx){const r=S.chars[c]||(S.chars[c]={c:0,w:0,ok:false});
  if(ok){r.c++;r.ok=true;if(S.wrong[c]&&++S.wrong[c].s>=2){delete S.wrong[c];bank([c],'📕 錯字簿練好咗');}}
  else{r.w++;r.ok=false;S.wrong[c]={ctx:ctx||c,s:0};}}
function align(T,A){const n=T.length,m=A.length,dp=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=norm(T[i])===norm(A[j])?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
  const ok=new Array(n).fill(false);let i=0,j=0;
  while(i<n&&j<m){if(norm(T[i])===norm(A[j])){ok[i]=true;i++;j++;}else if(dp[i+1][j]>=dp[i][j+1])i++;else j++;}
  return ok;}
function checkAndShow(target,answer,ctx,onDone){const A=han(answer);if(!A.length){alert('未寫字喎 ✍️');return;}
  const T=han(target);finish(T,align(T,A),ctx,onDone);}
function finish(T,ok,ctx,onDone){
  T.forEach((c,k)=>record(c,ok[k],ctx));save();
  const good=ok.filter(Boolean).length;
  $('#res').innerHTML=`<div class="chars pop">${T.map((c,k)=>`<span class="${ok[k]?'good':'bad'}">${esc(c)}</span>`).join('')}</div>
   <p>${good===T.length?'💯 全對！好叻呀！':`啱 ${good}/${T.length} 個字，紅色嘅字放咗入錯字簿 📕`}</p>
   <button class="ok" id="nextBtn">下一題 ➡️</button>`;
  document.querySelectorAll('.ans,button.ok,button.alt').forEach(b=>{if(b.id!=='nextBtn')b.disabled=true;});
  $('#nextBtn').onclick=()=>onDone(good,T.length,T,ok);
  if(good===T.length)party();}
function paperMode(target,cb){const T=han(target);window._pm={T,marks:T.map(()=>true),cb};
  $('#res').innerHTML=`<p>📖 答案：<span class="chars">${esc(target)}</span></p><p>撳一下<b>寫錯</b>嘅字（會變紅），然後撳確定：</p>
   <div>${T.map((c,k)=>`<span class="pm" onclick="pmToggle(${k},this)">${esc(c)}</span>`).join('')}</div>
   <button class="ok" onclick="pmDone()">✔ 確定</button>`;}
function pmToggle(k,el){const p=window._pm;p.marks[k]=!p.marks[k];el.classList.toggle('x',!p.marks[k]);}
function pmDone(){const p=window._pm;p.cb(p.T,p.marks);}

/* ---------- 🏠 主頁 / 地圖 ---------- */
function home(){if(!SH.cur)return playerPick();showYT(false);const wn=Object.keys(S.wrong).length;
  const places=Object.entries(PLACES).map(([pid,p])=>{const ss=SONGS.filter(s=>s.place===pid);if(!ss.length)return '';
    const st=ss.reduce((a,s)=>a+stars(s.id),0),done=ss.every(s=>stars(s.id)===3);
    return `<div class="place" onclick="placeView('${pid}')"><div class="e">${p.e}</div><b>${p.n}</b><div class="hint">${ss.length} 首歌 · ⭐${st}/${ss.length*3}</div>${done?'<div>🏅 已蓋印</div>':''}</div>`;}).join('');
  screen('🎵 香港歌詞大冒險',`
   <div class="card" style="display:flex;align-items:center;justify-content:space-between"><b style="font-size:22px">👤 ${esc(SH.cur)}</b><button class="gray" onclick="playerPick()">🔄 換人</button></div>
   <div class="card" onclick="learnedView()" style="cursor:pointer">${progHtml()}<div class="hint">（撳入去睇學咗咩字）</div></div>
   <div class="card"><button class="ok" onclick="learnedView()">📚 我學咗嘅字</button><button class="warn" onclick="review()">📕 錯字簿 (${wn})</button>
   <button class="alt" onclick="gapStart()">🎯 補漏任務</button><button onclick="stats()">📊 字庫統計</button><button class="gray" onclick="settings()">⚙️ 家長設定</button></div>
   <h3>🗺️ 揀一個地方出發！</h3><div class="grid">${places}</div>`);}
function placeView(pid){showYT(false);const p=PLACES[pid];
  const list=SONGS.filter(s=>s.place===pid).map(b=>{const sg=getSong(b.id),has=lines(sg).length>0,nw=has?songNewCount(sg):0;
    return `<div class="card song" onclick="songView('${b.id}')"><div><b>${esc(b.title)}</b><div class="hint">${CATS[b.cat]} · ${esc(b.artist)}</div></div>
     <div style="text-align:right">${has?`${starStr(b.id)}<div class="hint">${nw?`🆕 ${nw} 個新字`:'✅ 啲字全部學咗'}</div>`:'✏️ 未有歌詞'}</div></div>`;}).join('');
  screen(`${p.e} ${p.n}`,`<div class="card pop" style="background:#fff8d6">✈️ 到達 <b>${p.n}</b>！<br>💡 ${p.f}</div>${list}`,'home()');
  party(p.e);}
function songView(id){showYT(false);clearInterval(LT);const sg=getSong(id),L=lines(sg),yt=ytId(sg.yt),st=S.stamps[id]||{},ok=L.length>0;
  const LS=listSet(),sc=ok?songChars(sg):[],nwArr=sc.filter(c=>!S.learned[c]),nwL=nwArr.filter(c=>LS.has(c)).length;
  screen(`🎵 ${esc(sg.title)}`,`
   <div class="card"><b style="font-size:24px">${esc(sg.title)}</b> <span class="hint">${esc(sg.artist)}</span><div>${starStr(id)}</div>
   ${ok?`<div>📚 呢首歌有 <b>${sc.length}</b> 個字，你未學嘅有 <span class="big">${nwArr.length}</span> 個${LS.size?`<br><span class="hint">（📋 字詞表 ${nwL}・🌟 以外 ${nwArr.length-nwL}）</span>`:''}</div>`:''}
   <div class="hint">${ok?`${L.length} 句`:'未有歌詞，請家長撳「✏️ 輸入歌詞」'}<br>
   ${yt?(hasTiming(sg)?'🎬 YouTube ✔ 已對時間':'🎬 YouTube ✔（未對時間，默書會用電腦聲讀）'):'🔈 未有 YouTube，會用廣東話電腦聲讀'}</div></div>
   <div class="card">
    <button ${ok?'':'disabled'} onclick="listen('${id}')">🎧 聽歌 ${st.listen?'⭐':''}</button>
    <button ${ok?'':'disabled'} class="ok" onclick="dictStart('${id}')">✍️ 逐句默書 ${st.dict?`(最佳 ${st.dict}%)`:''}</button>
    <button ${ok?'':'disabled'} class="alt" onclick="wordStart('${id}')">🎯 詞語挑戰 ${st.word!=null?`(最佳 ${st.word}/10)`:''}</button>
    <div class="hint">💡 默書有 80% 或以上，寫啱嘅字就會存入「📚 已學」</div></div>
   <div class="card"><b>👨‍👩‍👧 家長</b><br><button class="gray" onclick="editor('${id}')">✏️ 輸入歌詞 / YouTube</button>
    <button class="gray" ${ok&&yt?'':'disabled'} onclick="timing('${id}')">⏱️ 對時間</button></div>`,`placeView('${sg.place}')`);}

/* ---------- 📚 我學咗嘅字 ---------- */
function learnedView(){showYT(false);const groups={};
  Object.entries(S.learned).sort((a,b)=>a[1].d-b[1].d).forEach(([c,v])=>{(groups[v.f]=groups[v.f]||[]).push(c);});
  const html=Object.entries(groups).map(([f,cs])=>`<div class="card"><b>${esc(f)}</b>　<span class="hint">+${cs.length} 字</span><div class="lc">${lcHtml(cs)}</div></div>`).join('');
  screen(`📚 ${esc(SH.cur)} 學咗嘅字`,`<div class="card">${progHtml()}
   <div class="hint" style="margin-top:6px">同一個字只計一次（第一次學嗰首歌）。粵語口語字（嘅、咗、唔…）唔計。${listSet().size?'<br><span style="color:#8e7cc3">紫色</span> = 字詞表以外嘅字':''}</div></div>
   ${html||'<div class="card">未有，去揀首歌默書啦！✍️</div>'}`,'home()');}

/* ---------- 🎧 聽歌 ---------- */
function listen(id){const sg=getSong(id),L=lines(sg),yt=ytId(sg.yt);window._ls={sg,L,yt};
  screen(`🎧 ${esc(sg.title)}`,`<div class="card">${yt?'<button onclick="lsPlay(0)">▶️ 由頭播</button>':''}
   <p class="hint">${hasTiming(sg)?'撳任何一句，就由嗰句開始唱':yt?'影片喺右下角（第一次可能要親手撳 ▶️）':'撳任何一句，聽電腦聲讀'}</p>
   ${L.map((l,i)=>`<div class="line" id="ln${i}" onclick="lsPlay(${i})">${esc(l)}</div>`).join('')}</div>
   <button class="ok" onclick="lsDone('${id}')">👂 我聽完喇！</button>`,`songView('${id}')`);
  if(yt){showYT(true);withVideo(yt,()=>{});}else showYT(false);
  clearInterval(LT);LT=setInterval(()=>{const o=window._ls;if(!o||!playerOK||!hasTiming(o.sg)||!$('#ln0'))return;
    let t=0;try{t=player.getCurrentTime();}catch(e){return;}let cur=-1;o.sg.times.forEach((x,i)=>{if(t>=x-0.1)cur=i;});
    document.querySelectorAll('.line').forEach((el,i)=>el.classList.toggle('now',i===cur));},300);}
function lsPlay(i){const o=window._ls;
  if(o.yt&&hasTiming(o.sg)&&o.sg.times[i]!=null){showYT(true);withVideo(o.yt,()=>playSeg(o.sg.times[i]-0.2,null));}
  else if(o.yt&&i===0){showYT(true);withVideo(o.yt,()=>playSeg(0,null));}
  else speak(o.L[i]);}
function lsDone(id){clearInterval(LT);const st=S.stamps[id]=S.stamps[id]||{};if(!st.listen){st.listen=1;save();addTok(2);party('🎧');}songView(id);}

/* ---------- ✍️ 逐句默書 ---------- */
let D=null;
function uniqueSeq(L){const seen=new Set(),seq=[];L.forEach((l,i)=>{const k=han(l).join('');if(!seen.has(k)){seen.add(k);seq.push(i);}});return seq;}
function dictStart(id){const sg=getSong(id),L=lines(sg);D={id,sg,L,seq:uniqueSeq(L),pos:0,ok:0,tot:0,good:new Set()};dictQ();}
function dictQ(){if(D.pos>=D.seq.length)return dictEnd();const i=D.seq[D.pos],n=han(D.L[i]).length;
  screen(`✍️ ${esc(D.sg.title)}　${D.pos+1}/${D.seq.length}`,`<div class="card">
   <button onclick="playLine(D.sg,D.L,${i})">🔊 再聽一次</button>
   <p class="hint">呢句有 ${n} 個字：${'□'.repeat(n)}</p>
   <input id="ans" class="ans" ${INPUT} placeholder="✍️ 喺度寫">
   <div><button class="ok" onclick="dictCheck()">✅ 對答案</button><button class="alt" onclick="paperMode(D.L[${i}],dictMarked)">📝 我寫咗喺紙</button></div>
   <div id="res"></div></div>`,`songView('${D.id}')`);
  showYT(hasTiming(D.sg));playLine(D.sg,D.L,i);}
function dictCheck(){const l=D.L[D.seq[D.pos]];checkAndShow(l,$('#ans').value,l,dictNext);}
function dictMarked(T,m){finish(T,m,D.L[D.seq[D.pos]],dictNext);}
function dictNext(g,t,T,ok){D.ok+=g;D.tot+=t;T.forEach((c,k)=>{if(ok[k])D.good.add(norm(c));});if(g===t)addTok(1);D.pos++;dictQ();}
function dictEnd(){const pct=Math.round(D.ok*100/Math.max(1,D.tot)),st=S.stamps[D.id]=S.stamps[D.id]||{},first=(st.dict||0)<80&&pct>=80;
  st.dict=Math.max(st.dict||0,pct);save();
  let bankHtml='',lvUp='';
  if(pct>=80){const before=levelName(learnedCount());const r=bank([...D.good],'🎵 '+D.sg.title);const after=levelName(learnedCount());
    const LS=listSet(),a=r.added.filter(c=>LS.has(c)).length;
    if(before!==after)lvUp=`<div class="card pop" style="background:#fff0f6"><h2>🎊 升級！${after}</h2></div>`;
    bankHtml=`<div class="card pop" style="background:#e8fff0"><b>📚 存入字庫！</b><br>
     🆕 新學 <span class="big">${r.added.length}</span> 個字${LS.size?`（📋 字詞表 ${a}・🌟 以外 ${r.added.length-a}）`:''}
     ${r.added.length?`<div class="lc">${lcHtml(r.added)}</div>`:'<br>'}
     ♻️ 之前學過（唔重複計）：${r.dup} 個</div><div class="card">${progHtml()}</div>`;
    addTok((first?10:3)+r.added.length);party('🏅');}
  else bankHtml=`<div class="card">📚 要 80% 或以上，寫啱嘅字先會存入字庫。再試吓！💪</div>`;
  screen('✍️ 默書完成！',`<div class="card pop"><h2>${pct}%</h2>寫啱 ${D.ok} / ${D.tot} 個字<br>${pct>=80?'🏅 好叻！攞到一粒星 ⭐':'80% 或以上就有星'}</div>
   ${lvUp}${bankHtml}
   <button onclick="dictStart('${D.id}')">🔁 再默一次</button><button class="alt" onclick="review()">📕 練錯字</button><button class="ok" onclick="songView('${D.id}')">⬅ 返去首歌</button>`,`songView('${D.id}')`);
  showYT(false);}

/* ---------- 🎯 詞語挑戰 ---------- */
let W=null;
function wordStart(id){const sg=getSong(id),L=lines(sg),seen=new Set(),c=[];
  L.forEach((l,i)=>{const ch=Array.from(l);for(let s=0;s+1<ch.length;s++){if(!HAN.test(ch[s])||!HAN.test(ch[s+1]))continue;
    const len=(s+2<ch.length&&HAN.test(ch[s+2])&&Math.random()<.35)?3:2,w=ch.slice(s,s+len).join('');
    if(seen.has(w))continue;seen.add(w);c.push({i,s,len,w,fresh:Array.from(w).some(x=>!isLearned(x))});}});
  shuffle(c);c.sort((a,b)=>(b.fresh?1:0)-(a.fresh?1:0));
  W={id,sg,L,qs:c.slice(0,10),pos:0,ok:0};wordQ();}
function wordQ(){if(W.pos>=W.qs.length)return wordEnd();const q=W.qs[W.pos],ch=Array.from(W.L[q.i]);
  const shown=ch.map((c,k)=>k>=q.s&&k<q.s+q.len?'<span class="blank">　</span>':esc(c)).join('');
  screen(`🎯 ${esc(W.sg.title)}　${W.pos+1}/${W.qs.length}`,`<div class="card"><div class="chars">${shown}</div>
   <button onclick="playLine(W.sg,W.L,${q.i})">🔊 聽呢句</button>
   <input id="ans" class="ans" ${INPUT} placeholder="寫空格入面嘅 ${q.len} 個字">
   <div><button class="ok" onclick="wordCheck()">✅ 對答案</button><button class="alt" onclick="paperMode(W.qs[W.pos].w,wordMarked)">📝 我寫咗喺紙</button></div>
   <div id="res"></div></div>`,`songView('${W.id}')`);
  showYT(hasTiming(W.sg));playLine(W.sg,W.L,q.i);}
function wordCheck(){const q=W.qs[W.pos];checkAndShow(q.w,$('#ans').value,W.L[q.i],wordNext);}
function wordMarked(T,m){finish(T,m,W.L[W.qs[W.pos].i],wordNext);}
function wordNext(g,t){if(g===t){W.ok++;addTok(2);}W.pos++;wordQ();}
function wordEnd(){const sc=Math.round(W.ok*10/Math.max(1,W.qs.length)),st=S.stamps[W.id]=S.stamps[W.id]||{};
  st.word=Math.max(st.word||0,sc);save();if(sc>=8)party('🏅');
  screen('🎯 完成！',`<div class="card pop"><h2>${W.ok} / ${W.qs.length} 題全對</h2>${sc>=8?'🏅 攞到一粒星 ⭐':'8/10 或以上就有星，再試吓！'}</div>
   <button onclick="wordStart('${W.id}')">🔁 再玩</button><button class="ok" onclick="songView('${W.id}')">⬅ 返去首歌</button>`,`songView('${W.id}')`);
  showYT(false);}

/* ---------- 📕 錯字簿 ---------- */
let R=null;
function review(){showYT(false);const keys=shuffle(Object.keys(S.wrong)).slice(0,10);
  if(!keys.length){screen('📕 錯字簿','<div class="card pop"><h2>🎉 錯字簿係空嘅！</h2>繼續去唱歌默書啦！</div>','home()');return;}
  R={qs:keys,pos:0,ok:0,ctx:''};reviewQ();}
function reviewQ(){if(R.pos>=R.qs.length){
    screen('📕 完成！',`<div class="card pop"><h2>${R.ok}/${R.qs.length} 全對</h2>同一個字連續寫啱 2 次，就會離開錯字簿 ✅</div>
     <button onclick="review()">🔁 再練</button><button class="ok" onclick="home()">🏠 返主頁</button>`,'home()');return;}
  const ch=R.qs[R.pos],w=S.wrong[ch]||{ctx:ch},ctx=w.ctx||ch;let done=false;
  const shown=Array.from(ctx).map(c=>{if(!done&&c===ch){done=true;return '<span class="blank">　</span>';}return esc(c);}).join('');
  R.ctx=ctx;
  screen(`📕 錯字簿　${R.pos+1}/${R.qs.length}`,`<div class="card"><div class="chars">${shown}</div>
   <button onclick="speak(R.ctx)">🔊 聽</button>
   <input id="ans" class="ans" ${INPUT} placeholder="寫空格嘅字">
   <div><button class="ok" onclick="revCheck()">✅ 對答案</button><button class="alt" onclick="paperMode(R.qs[R.pos],revMarked)">📝 我寫咗喺紙</button></div>
   <div id="res"></div></div>`,'home()');
  speak(ctx);}
function revCheck(){checkAndShow(R.qs[R.pos],$('#ans').value,R.ctx,revNext);}
function revMarked(T,m){finish(T,m,R.ctx,revNext);}
function revNext(g,t){if(g===t){R.ok++;addTok(1);}R.pos++;reviewQ();}

/* ---------- 🎯 補漏任務（字詞表）---------- */
let G=null;
function wordListArr(){return Array.from(new Set((WORD_LIST+'\n'+SH.wordlist).split(/[\s,，、;；。]+/).map(w=>han(w).join('')).filter(Boolean)));}
function gapStart(){showYT(false);const words=wordListArr();
  if(!words.length){screen('🎯 補漏任務',`<div class="card">未有字詞表 📋<br>請家長去「⚙️ 家長設定」貼上「香港小學學習字詞表」。</div><button class="gray" onclick="settings()">⚙️ 去設定</button>`,'home()');return;}
  const sc=allSongChars();
  const gs=w=>(Array.from(w).length>=2?2:0)+(Array.from(w).some(x=>!sc.has(x))?1:0);
  const c=shuffle(words.filter(w=>Array.from(w).some(x=>countable(norm(x))&&!isLearned(x))));
  if(!c.length){screen('🎯 補漏任務','<div class="card pop"><h2>👑 字詞表全部學晒！</h2></div>','home()');return;}
  c.sort((a,b)=>gs(b)-gs(a));G={qs:c.slice(0,10),pos:0,ok:0};gapQ();}
function gapQ(){if(G.pos>=G.qs.length){if(G.ok>=8)party('🏅');
    screen('🎯 完成！',`<div class="card pop"><h2>${G.ok}/${G.qs.length} 全對</h2></div><div class="card">${progHtml()}</div><button onclick="gapStart()">🔁 再嚟</button><button class="ok" onclick="home()">🏠 返主頁</button>`,'home()');return;}
  const w=G.qs[G.pos],n=Array.from(w).length;
  screen(`🎯 補漏任務　${G.pos+1}/${G.qs.length}`,`<div class="card">
   <button onclick="speak(G.qs[G.pos],0.7)">🔊 聽</button>
   <p class="hint">${n} 個字：${'□'.repeat(n)}</p><p id="gh"></p>
   <input id="ans" class="ans" ${INPUT} placeholder="✍️ 寫你聽到嘅字詞">
   <div><button class="ok" onclick="gapCheck()">✅ 對答案</button><button class="alt" onclick="paperMode(G.qs[G.pos],gapMarked)">📝 我寫咗喺紙</button>
   <button class="gray" onclick="gapHint()">💡 提示 (-1🪙)</button></div><div id="res"></div></div>`,'home()');
  speak(w,0.7);}
function gapHint(){addTok(-1);$('#gh').textContent='💡 第一個字：'+Array.from(G.qs[G.pos])[0];}
function gapCheck(){const w=G.qs[G.pos];checkAndShow(w,$('#ans').value,w,gapNext);}
function gapMarked(T,m){finish(T,m,G.qs[G.pos],gapNext);}
function gapNext(g,t,T,ok){bank(T.filter((c,k)=>ok[k]),'🎯 補漏任務');if(g===t){G.ok++;addTok(2);}G.pos++;gapQ();}

/* ---------- 📊 字庫統計 ---------- */
function allSongChars(){const m=new Map();SONGS.forEach(b=>{new Set(han(lines(getSong(b.id)).join('')).map(norm)).forEach(c=>{if(!m.has(c))m.set(c,[]);m.get(c).push(b.id);});});return m;}
function stats(){showYT(false);const m=allSongChars(),filled=SONGS.filter(b=>lines(getSong(b.id)).length).length;
  const coll=[...m.keys()].filter(c=>COLLOQ.has(c)).length;
  const wlc=listSet();let wlHtml='';
  if(wlc.size){const inS=[...wlc].filter(c=>m.has(c)),miss=[...wlc].filter(c=>!m.has(c));
    const outS=[...m.keys()].filter(c=>countable(c)&&!wlc.has(c)).length;
    wlHtml=`<div class="card"><b>📋 字詞表（${wlc.size} 個字）</b><br>
     歌詞有出現：<b>${inS.length}</b> 字（${Math.round(inS.length/wlc.size*100)}%）<br>
     歌詞冇出現（靠補漏任務）：${miss.length} 字<br>
     歌詞入面「字詞表以外」嘅字：${outS} 個
     <div class="hint" style="font-size:20px;word-break:break-all">${miss.slice(0,400).join('')}${miss.length>400?'…':''}</div></div>`;}
  const per=SONGS.map(b=>{const L=lines(getSong(b.id));if(!L.length)return null;const u=new Set(han(L.join('')).map(norm));
    return {t:b.title,a:b.artist,n:u.size,only:[...u].filter(c=>m.get(c).length===1).length};}).filter(Boolean).sort((a,b)=>b.only-a.only);
  screen('📊 字庫統計',`<div class="card">${progHtml()}</div>
   <div class="card">已輸入歌詞：<b>${filled}</b> / ${SONGS.length} 首<br>
   所有歌詞總共 <b style="font-size:26px">${m.size}</b> 個唔同嘅字<br>其中粵語口語字（嘅、咗、唔…）：${coll} 個</div>${wlHtml}
   <div class="card"><b>🎵 每首歌嘅「獨有字」</b><br><span class="hint">獨有字 = 其他歌冇嘅字，越多越值得學</span>
   <table style="width:100%;font-size:16px">${per.map(p=>`<tr><td>${esc(p.t)}</td><td class="hint">${esc(p.a)}</td><td>${p.n} 字</td><td>獨有 ${p.only}</td></tr>`).join('')}</table></div>`,'home()');}

/* ---------- ⚙️ 家長設定 ---------- */
function settings(){showYT(false);
  screen('⚙️ 家長設定',`
   <div class="card"><b>👤 而家玩家：${esc(SH.cur)}</b><br><button onclick="playerPick()">🔄 換人 / ➕ 加玩家</button>
    <button class="warn" onclick="delP()">🗑️ 刪除呢個玩家</button></div>
   <div class="card"><b>🔈 廣東話聲音</b><br>${zhVoice?`✔ 已找到：${esc(zhVoice.name)}`:'⚠️ 搵唔到廣東話聲音。iPad：設定 → 輔助使用 → 朗讀內容 → 聲音 → 中文（香港），下載一個聲音，再重新開遊戲。'}
    <br><button onclick="speak('你好，我哋一齊學寫字')">🔊 試聲</button></div>
   <div class="card"><b>📋 香港小學學習字詞表</b>（所有玩家共用）<br>
    <span class="hint">貼上字表（全部 3171 字，或者只貼小一至小三 2169 字）。詞語都可以一齊貼。<br>
    ⚠️ 唔好貼埋標題、頁數等文字，否則會被當成字。</span><br>
    目前字表有 <b>${listSet().size}</b> 個字
    <textarea id="wl" rows="6">${esc(SH.wordlist)}</textarea></div>
   <button class="ok" onclick="saveSettings()">💾 儲存</button>
   <div class="card"><b>💾 備份（強烈建議！）</b><br><span class="hint">進度只存喺呢部 iPad 嘅 Safari。Safari 有機會刪除超過 7 日冇開過嘅網站資料，所以要定期匯出。<br>匯出會包括所有玩家同輸入咗嘅歌詞。</span><br>
    <button onclick="doExport()">📤 匯出</button><button class="alt" onclick="doImport()">📥 匯入</button>
    <textarea id="bk" rows="4" placeholder="撳匯出後，將出現嘅文字複製去「備忘錄」保存。匯入時貼返入嚟再撳匯入。"></textarea></div>
   <div class="card"><button class="warn" onclick="resetProg()">🗑️ 清除「${esc(SH.cur)}」嘅學習進度</button></div>`,'home()');}
function saveSettings(){SH.wordlist=$('#wl').value;save();alert(`已儲存 ✔\n字表有 ${listSet().size} 個字`);home();}
function doExport(){save();const all={v:2,shared:SH,players:{}};SH.players.forEach(n=>{all.players[n]=load(PK+n)||{};});
  $('#bk').value=JSON.stringify(all);$('#bk').select();}
function doImport(){try{const o=JSON.parse($('#bk').value);if(!o||typeof o!=='object')throw 0;
  if(o.v===2){SH=o.shared||{};fixSH();Object.entries(o.players||{}).forEach(([n,d])=>{put(PK+n,d);if(!SH.players.includes(n))SH.players.push(n);});put(SHK,SH);}
  else{if(o.edits)Object.assign(SH.edits,o.edits);if(o.wordlist)SH.wordlist=o.wordlist;delete o.edits;delete o.wordlist;S=o;fixS();save();}
  alert('匯入成功 ✔');
  if(SH.cur&&SH.players.includes(SH.cur)){loadPlayer(SH.cur);home();}else{SH.cur='';playerPick();}
  }catch(e){alert('匯入失敗，請檢查文字');}}
function resetProg(){if(!confirm(`確定清除「${SH.cur}」所有星星、代幣、已學字同錯字簿？（歌詞會保留）`))return;
  S={};fixS();save();home();}

/* ---------- ✏️ 輸入歌詞（存喺 iPad，所有玩家共用）---------- */
function editor(id){showYT(false);const sg=getSong(id);
  screen(`✏️ ${esc(sg.title)}`,`<div class="card"><b>① YouTube 連結</b><input id="ed_yt" class="txt" value="${esc(sg.yt)}" placeholder="https://www.youtube.com/watch?v=..."></div>
   <div class="card"><b>② 歌詞（每句一行）</b><br><span class="hint"># 開頭嘅行會被忽略</span><textarea id="ed_ly" rows="14">${esc((sg.lyrics||'').trim())}</textarea></div>
   <button class="ok" onclick="edSave('${id}')">💾 儲存（只存喺呢部 iPad）</button>
   ${SH.edits[id]?`<button class="warn" onclick="edClear('${id}')">↩️ 用返程式入面嘅版本</button>`:''}`,`songView('${id}')`);}
function edSave(id){const old=getSong(id),ly=$('#ed_ly').value,yt=$('#ed_yt').value.trim();
  const changed=lines({lyrics:ly}).length!==lines(old).length||ytId(yt)!==ytId(old.yt);
  SH.edits[id]={yt,lyrics:ly,times:changed?[]:old.times};save();
  if(changed&&old.times.length)alert('歌詞或者影片改咗，時間要重新對過 ⏱️');songView(id);}
function edClear(id){if(confirm('刪除喺 iPad 改過嘅歌詞同時間？')){delete SH.edits[id];save();songView(id);}}

/* ---------- ⏱️ 對時間 ---------- */
let TM=null;
function timing(id){const sg=getSong(id);TM={id,sg,L:lines(sg),idx:0,times:[]};
  screen(`⏱️ 對時間：${esc(sg.title)}`,`<div class="card">1️⃣ 撳「▶️ 由頭播」<br>2️⃣ 每句<b>啱啱開始唱</b>嗰下，撳粉紅色大掣<br>3️⃣ 最後一句撳完，撳「💾 儲存」<br>
   <span class="hint">撳錯可以「↩️ 撤銷」。第一次可能要親手撳影片嘅 ▶️</span></div>
   <button onclick="withVideo(ytId(TM.sg.yt),()=>playSeg(0,null))">▶️ 由頭播</button><button class="gray" onclick="tmUndo()">↩️ 撤銷</button>
   <div id="tm"></div>`,`songView('${id}')`);
  showYT(true);withVideo(ytId(sg.yt),()=>{});tmRender();}
function tmRender(){const L=TM.L,idx=TM.idx,times=TM.times;
  $('#tm').innerHTML=(idx>=L.length?`<div class="card pop">✅ 全部 ${L.length} 句對好！<br><button class="ok" onclick="tmSave()">💾 儲存</button></div>`
   :`<button style="width:100%;font-size:26px;padding:24px;background:#ff5e9a" onclick="tmTap()">👆 呢句開始！<br><small>${esc(L[idx])}</small></button>`)+
   `<div class="card">${L.map((l,i)=>`<div class="line ${i===idx?'now':''}">${times[i]!=null?`<b>${times[i].toFixed(1)}s</b> `:''}${esc(l)}</div>`).join('')}</div>`;}
function tmTap(){if(!playerOK){alert('影片未準備好');return;}TM.times[TM.idx]=Math.round(player.getCurrentTime()*10)/10;TM.idx++;tmRender();}
function tmUndo(){if(TM.idx>0){TM.idx--;TM.times.length=TM.idx;tmRender();}}
function tmSave(){const sg=TM.sg;SH.edits[TM.id]={yt:sg.yt,lyrics:sg.lyrics,times:TM.times.slice()};save();showYT(false);
  screen('⏱️ 儲存咗 ✔',`<div class="card">已存喺呢部 iPad。<br>想寫入程式，可以將下面呢行抄去呢首歌嘅 times:[] 位置：
   <textarea rows="3">times:[${TM.times.join(',')}],</textarea></div><button class="ok" onclick="songView('${TM.id}')">⬅ 返去首歌</button>`,`songView('${TM.id}')`);}

/* ---------- 🚀 開始 ---------- */
if(SH.cur&&SH.players.includes(SH.cur)){loadPlayer(SH.cur);home();}else{SH.cur='';playerPick();}
window.__ok=true;
