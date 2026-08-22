/* ════════════════════════════════════════════════
   老师页面共用脚本 ｜ Shared script for the teacher-facing pages
   ① 语言切换：华文 / 双语 / English —— 记住选择，换页也保持
   ① Language switch: Chinese / bilingual / English — remembered across pages
   ② 提示语「复制」按钮 ｜ ② copy buttons for the ready-made AI prompts
   ════════════════════════════════════════════════ */
(function(){
  var KEY='cl_lang', DEFAULT='both';

  var saved=DEFAULT;
  try{saved=localStorage.getItem(KEY)||DEFAULT}catch(e){}
  document.documentElement.dataset.lang=saved;      // 先设好，避免闪一下 ｜ set early to avoid a flash

  function setLang(l){
    document.documentElement.dataset.lang=l;
    document.documentElement.lang=(l==='en')?'en':'zh-Hans';
    try{localStorage.setItem(KEY,l)}catch(e){}
    document.querySelectorAll('.seg button').forEach(function(b){
      b.setAttribute('aria-pressed', String(b.dataset.lang===l));
    });
  }

  // 语言切换列：写进页面里 id="langbar" 的位置
  // The switch renders into whatever element has id="langbar"
  function mountLangBar(){
    var host=document.getElementById('langbar');
    if(!host)return;
    host.className='langbar';
    host.innerHTML='<div class="seg" role="group" aria-label="Language">'+
      '<button type="button" data-lang="zh">华文</button>'+
      '<button type="button" data-lang="both">双语 Bilingual</button>'+
      '<button type="button" data-lang="en">English</button></div>';
    host.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){setLang(b.dataset.lang)});
    });
    setLang(document.documentElement.dataset.lang||DEFAULT);
  }

  // 「复制提示语」：按钮的 data-copy 指向要复制的 <pre> 的 id
  // Copy buttons: data-copy holds the id of the <pre> whose text should be copied
  function wireCopy(){
    document.querySelectorAll('[data-copy]').forEach(function(btn){
      btn.addEventListener('click',function(){
        var el=document.getElementById(btn.dataset.copy);
        if(!el)return;
        var text=el.innerText;
        var done=function(){
          var old=btn.dataset.label||btn.textContent;
          btn.dataset.label=old;
          btn.textContent='✓ 已复制 Copied';
          setTimeout(function(){btn.textContent=old},1800);
        };
        if(navigator.clipboard&&navigator.clipboard.writeText){
          navigator.clipboard.writeText(text).then(done,fallback);
        }else fallback();
        function fallback(){
          var ta=document.createElement('textarea');
          ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
          document.body.appendChild(ta);ta.select();
          try{document.execCommand('copy');done()}catch(e){}
          document.body.removeChild(ta);
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded',function(){mountLangBar();wireCopy()});
  window.setLang=setLang;
})();
