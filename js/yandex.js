// SDK Яндекс Игр. Вне Яндекса (открыли index.html у себя) всё это просто пропускается.
let ysdk=null;
const showAd=()=>ysdk?.adv.showFullscreenAdv({callbacks:{onOpen:()=>Sound.mute('ad',true),onClose:()=>Sound.mute('ad',false),onError:()=>Sound.mute('ad',false)}});
// звук молчит, пока игра свёрнута или потеряла фокус
document.addEventListener('visibilitychange',()=>Sound.mute('hidden',document.hidden));
addEventListener('blur',()=>Sound.mute('blur',true));
['focus','pointerdown','keydown'].forEach(e=>addEventListener(e,()=>Sound.mute('blur',false),true));
// долгое нажатие и правая кнопка не открывают меню
addEventListener('contextmenu',e=>e.preventDefault());
if(window.YaGames)YaGames.init().then(y=>{ysdk=y;
  if(!save.manual){save.lang=langOf(y.environment.i18n.lang);if($('map').classList.contains('show'))map();hud();boosters()}
  y.on('game_api_pause',()=>Sound.mute('ya',true));y.on('game_api_resume',()=>Sound.mute('ya',false));
  const ready=()=>y.features.LoadingAPI?.ready();cloudLoad().then(()=>{if($('map').classList.contains('show'))map();else boosters();document.readyState==='complete'?ready():addEventListener('load',ready)});
}).catch(e=>console.warn('Yandex SDK',e));
