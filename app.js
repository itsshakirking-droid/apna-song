const S={t:"home",res:[],fav:JSON.parse(localStorage.fav||"[]"),dl:JSON.parse(localStorage.dl||"[]")};
const grid=document.getElementById("grid"),audio=document.getElementById("audio"),now=document.getElementById("now");
const save=()=>{localStorage.fav=JSON.stringify(S.fav);localStorage.dl=JSON.stringify(S.dl)};
const fmt=s=>!s||isNaN(s)?"0:30":`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
async function search(q){if(!q)return;S.t="home";grid.innerHTML="Loading...";const out=[];try{const r=await fetch("https://discoveryprovider.audius.co/v1/tracks/search?query="+encodeURIComponent(q)+"&limit=12");const j=await r.json();(j.data||[]).forEach(x=>{if(x.id&&x.title)out.push({id:"au_"+x.id,title:x.title,artist:(x.user&&x.user.name)||"Audius",img:(x.artwork&&x.artwork["480x480"])||"",dur:fmt(x.duration),url:`https://discoveryprovider.audius.co/v1/tracks/${x.id}/stream`})})}catch{}try{const r=await fetch("https://itunes.apple.com/search?entity=song&limit=18&term="+encodeURIComponent(q));const j=await r.json();(j.results||[]).filter(x=>x.previewUrl).forEach(x=>{out.push({id:"it_"+x.trackId,title:x.trackName,artist:x.artistName,img:(x.artworkUrl100||"").replace("100x100","300x300"),dur:"0:30 (preview)",url:x.previewUrl})})}catch{}S.res=out;render()}
function render(){const list=S.t==="fav"?S.fav:S.t==="dl"?S.dl:S.res;grid.innerHTML=list.map(x=>`<div class="card"><img src="${x.img||''}" alt="" onerror="this.style.display='none'"><div><b>${x.title}</b></div><small>${x.artist} • ${x.dur||""}</small><div style="margin-top:8px;display:flex;gap:6px"><button onclick="playS('${x.id}')">Play</button><button onclick="favS('${x.id}')">Fav</button><button onclick="dlS('${x.id}')">DL</button></div></div>`).join("")||"Empty"}
const find=id=>[...S.res,...S.fav,...S.dl].find(x=>String(x.id)===String(id));
window.playS=id=>{const x=find(id);if(!x)return;audio.src=x.url;audio.play();now.textContent=`${x.title} - ${x.artist}`};
window.favS=id=>{const x=find(id);if(!x)return;const i=S.fav.findIndex(a=>a.id===id);i>=0?S.fav.splice(i,1):S.fav.unshift(x);save();render()};
window.dlS=id=>{const x=find(id);if(!x)return;if(!S.dl.some(a=>a.id===id))S.dl.unshift(x);save();const a=document.createElement("a");a.href=x.url;a.download=x.title+".mp3";a.click()};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(z=>z.classList.remove("active"));b.classList.add("active");S.t=b.dataset.t;render()});
document.getElementById("go").onclick=()=>search(document.getElementById("q").value);
document.getElementById("aiBtn").onclick=()=>{const p=prompt("Mood/language:");if(p)search(p)};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR){const rec=new SR();document.getElementById("mic").onclick=()=>rec.start();rec.onresult=e=>{const v=e.results[0][0].transcript;document.getElementById("q").value=v;search(v)}}
search("Arijit Singh");

