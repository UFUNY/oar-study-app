(() => {
  const key='oar-theme';
  const system=matchMedia('(prefers-color-scheme: dark)');
  let selected;try{selected=localStorage.getItem(key);}catch{}
  let theme=selected==='dark'||selected==='light'?selected:(system.matches?'dark':'light');
  const apply=()=>{
    document.documentElement.dataset.theme=theme;
    const button=document.getElementById('theme-toggle');
    if(button){button.textContent=theme==='dark'?'Light mode':'Dark mode';button.setAttribute('aria-pressed',String(theme==='dark'));button.setAttribute('aria-label',theme==='dark'?'Switch to light mode':'Switch to dark mode');}
  };
  apply();
  document.addEventListener('DOMContentLoaded',apply);
  document.addEventListener('click',event=>{if(event.target.closest('#theme-toggle')){theme=theme==='dark'?'light':'dark';try{localStorage.setItem(key,theme);}catch{}apply();}});
  system.addEventListener('change',event=>{let stored;try{stored=localStorage.getItem(key);}catch{}if(!stored){theme=event.matches?'dark':'light';apply();}});
})();
