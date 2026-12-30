const items=[
{name:"健康",color:"#087dcc",lines:["身体有力量，","生活有生机。"],r:[59,1017,373,296]},
{name:"快乐",color:"#087dcc",lines:["日子有趣，","心里有光。"],r:[81,1304,352,341]},
{name:"幸运",color:"#0a963a",lines:["所遇皆美好，","所求皆如愿。"],r:[457,1297,335,347]},
{name:"爱",color:"#e72b45",lines:["爱有所依，","也爱自己。"],r:[455,1020,344,274]},
{name:"财富",color:"#bb7412",lines:["所得丰盈，","富足自在。"],r:[448,741,343,281]},
{name:"美丽",color:"#e85275",lines:["眼里有光，","岁月自在。"],r:[121,723,298,300]}
];
// Positions in percent: foot-level position, depth-scale. Front-left, front-centre, front-right,
// back-right, back-centre, back-left. Smoothly interpolate as the platform revolves.
const track=[[23,75.4,1.0],[50,76.3,1.0],[77,75.4,1.0],[77,57.7,.91],[50,56.7,.91],[25,57.7,.91]];
const $=s=>document.getElementById(s), reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
let shift=0,active=-1,animation=0,busy=false,ready=false,sprites=[];
const buttons=items.map((it,i)=>{const b=document.createElement("button");b.className="sheep";b.type="button";b.setAttribute("aria-label",it.name+"羊，打开"+it.name+"祝福");b.append(Object.assign(document.createElement("img"),{alt:it.name+"羊"}));b.onclick=()=>choose(i);$("sheepLayer").append(b);return b});
function showSharePanel(hosted){
 $("sharePanel").hidden=false;$("hostedShare").hidden=!hosted;$("localShare").hidden=hosted;
 if(hosted){$("shareUrl").value=location.href;$("shareInfo").textContent="复制网页链接发给朋友，对方打开就可以领取新年祝福。";}
 else{$("shareInfo").textContent="你正在浏览本地 HTML 文件，还没有可供朋友访问的网址。请先将此完整网页文件夹发布到 GitHub Pages 或 Netlify，再分享网页链接。";}
}
async function copyPageUrl(){
 const field=$("shareUrl");field.focus();field.select();try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(field.value);$("shareInfo").textContent="已复制网页链接，可以粘贴到微信发送。";return}}catch(e){}
 try{if(document.execCommand?.("copy")){$("shareInfo").textContent="已复制网页链接，可以粘贴到微信发送。";return}}catch(e){}
 $("shareInfo").textContent="链接已选中，请手动复制后发给朋友。";
}
async function shareGift(){
 const hosted=/^https?:$/.test(location.protocol);
 if(hosted){const data={title:"2027 羊羊得意",text:"送给你的新年祝福，点击领取六份惊喜！",url:location.href};if(navigator.share){try{await navigator.share(data);return}catch(e){if(e.name==="AbortError")return}}showSharePanel(true);await copyPageUrl();return}
 showSharePanel(false);
}
function layout(){
 buttons.forEach((b,i)=>{
 let p=(i+shift)%6;if(p<0)p+=6;const j=Math.floor(p),f=p-j,a=track[j],z=track[(j+1)%6],e=f*f*(3-2*f);
 const x=a[0]+(z[0]-a[0])*e,y=a[1]+(z[1]-a[1])*e,s=a[2]+(z[2]-a[2])*e;
 b.style.left=x+"%";b.style.top=y+"%";b.style.transform="translate(-50%,-100%) scale("+s+")";b.style.transformOrigin="50% 100%";b.style.zIndex=String(Math.round(y*1.5));
 });
 // Text and all control always above the riders.
 $("blessing").style.zIndex=200;$("all").style.zIndex=201;
}
function spin(to,duration,done){cancelAnimationFrame(animation);const from=shift,start=performance.now();busy=true;$("screen").setAttribute("aria-busy","true");if(reduced)duration=1;function frame(t){const p=Math.min(1,(t-start)/duration),e=1-(1-p)**3;shift=from+(to-from)*e;layout();if(p<1)animation=requestAnimationFrame(frame);else{busy=false;$("screen").setAttribute("aria-busy","false");done?.()}}animation=requestAnimationFrame(frame)}
function glyphs(node,txt){node.replaceChildren();let k=0;for(const ch of txt){if(ch==="\n"){node.append(document.createElement("br"));continue}const s=document.createElement("span");s.className="glyph";s.style.setProperty("--r",[-3,1,-1,3,0,-2,2][k%7]+"deg");s.style.setProperty("--y",[0,-.035,.02,-.015,.025][k%5]+"em");s.textContent=ch;node.append(s);k++}}
let wishEpoch=0,wishArts=items.map((_,i)=>"assets/wish-"+i+".png");
function setWishButtons(enabled){["wishDismiss","wishPrev","wishNext"].forEach(id=>$(id).disabled=!enabled)}
function hideWish(){wishEpoch++;$("blessing").classList.remove("show");setWishButtons(false)}
function reveal(it){
 hideWish();const epoch=wishEpoch;const card=$("blessing");card.style.setProperty("--ink",it.color);
 glyphs($("wishTitle"),it.name+"送给你");glyphs($("wishWords"),it.lines.join("\n"));
 const art=wishArts[items.indexOf(it)];$("wishArt").hidden=!art;card.classList.toggle("has-art",Boolean(art));if(art)$("wishArt").src=art;
 requestAnimationFrame(()=>{if(epoch!==wishEpoch)return;card.classList.add("show");setWishButtons(true)})
}
$("wishDismiss").onclick=hideWish;
function navigateWish(delta){if(!ready||busy||active<0)return;choose((active+delta+items.length)%items.length)}
$("wishPrev").onclick=()=>navigateWish(-1);$("wishNext").onclick=()=>navigateWish(1);
document.addEventListener("keydown",event=>{if(!$("blessing").classList.contains("show"))return;if(event.key==="Escape")hideWish();else if(event.key==="ArrowLeft"){event.preventDefault();navigateWish(-1)}else if(event.key==="ArrowRight"){event.preventDefault();navigateWish(1)}});
// Every action rotates in the same direction. The next wish is usually one step;
// the previous wish travels around the rest of the carousel without reversing.
function choose(i){if(!ready||busy)return;active=i;buttons[i].classList.remove("nudge");void buttons[i].offsetWidth;buttons[i].classList.add("nudge");hideWish();let target=1-i;while(target>shift-.35)target-=6;const steps=shift-target;spin(target,Math.min(1650,700+steps*180),()=>reveal(items[i]))}
$("all").onclick=()=>{if(!ready||busy)return;hideWish();spin(shift-6,1550,()=>{$("gift").showModal()})};
$("back").onclick=()=>$("gift").close();
$("send").onclick=shareGift;$("copyUrl").onclick=copyPageUrl;

// Use the exact prepared PNGs rather than recompositing them on each visitor's phone.
const sizes=[["28.000000000000004%","18.36279069767442%"],["28.000000000000004%","19.69402985074627%"],["28.000000000000004%","23.003289473684212%"],["28.000000000000004%","16.368421052631582%"],["28.000000000000004%","16.423728813559325%"],["28.000000000000004%","18.955263157894738%"]];
buttons.forEach((button,i)=>{button.querySelector("img").src="assets/sheep-"+i+".png";button.style.width=sizes[i][0];button.style.height=sizes[i][1]});
["prev","next"].forEach(name=>{$(name+"Art").src="assets/"+name+".png";$(name+"Art").hidden=false;$(name+"Label").hidden=true});
ready=true;$("loading").hidden=true;$("screen").setAttribute("aria-busy","false");layout();
if(!reduced)setTimeout(()=>buttons[0].classList.add("nudge"),650);
// A single audio element plays throughout the card. Only the first user gesture
// can start it automatically; every later carousel interaction is silent.
const music=$("bgMusic"),musicToggle=$("musicToggle");
let autoStartUsed=false,playPending=false,playRequest=0;
let musicChannel=null;
function syncMusic(){const playing=!music.paused;musicToggle.dataset.playing=String(playing);musicToggle.setAttribute("aria-pressed",String(playing));musicToggle.setAttribute("aria-label",playing?"关闭音乐":"播放音乐");musicToggle.title=playing?"关闭音乐":"播放音乐"}
function stopAutomaticStart(){
 autoStartUsed=true;
 document.removeEventListener("click",firstGesture,true);
 document.removeEventListener("keydown",firstKeyGesture,true);
}
function pauseMusic(){playRequest++;playPending=false;music.pause();syncMusic()}
function playMusic(){
 if(playPending||!music.paused)return;
 const request=++playRequest;playPending=true;
 try{Promise.resolve(music.play()).catch(()=>{}).finally(()=>{if(request!==playRequest)return;playPending=false;syncMusic()})}
 catch(e){if(request===playRequest){playPending=false;syncMusic()}}
}
function firstGesture(event){
 if(autoStartUsed||event.target.closest?.("#musicToggle"))return;
 stopAutomaticStart();playMusic();
}
function firstKeyGesture(event){if(event.key==="Enter"||event.key===" ")firstGesture(event)}
music.volume=.65;
music.addEventListener("play",()=>{syncMusic();try{musicChannel?.postMessage("playing")}catch(e){}});
music.addEventListener("pause",syncMusic);music.addEventListener("error",syncMusic);
musicToggle.addEventListener("click",()=>{stopAutomaticStart();if(!music.paused||playPending)pauseMusic();else playMusic()});
document.addEventListener("click",firstGesture,true);
document.addEventListener("keydown",firstKeyGesture,true);
// A background copy must not continue playing when the user opens another card.
try{if(typeof BroadcastChannel!=="undefined"){musicChannel=new BroadcastChannel("curiousbloom-2027-card-music");musicChannel.onmessage=event=>{if(event.data==="playing"&&(!music.paused||playPending)){stopAutomaticStart();pauseMusic()}}}}catch(e){}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&(!music.paused||playPending))pauseMusic()});
if(typeof window!=="undefined")window.addEventListener("pagehide",()=>{if(!music.paused||playPending)pauseMusic()});
syncMusic();
