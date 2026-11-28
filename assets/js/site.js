/* ヘッダーのメニュー開閉 ＋ 共通リンクの更新（data/config.json） */
(function(){
  var b=document.getElementById("menu-btn"),n=document.getElementById("site-nav");
  function set(o){n.classList.toggle("open",o);b.setAttribute("aria-expanded",o?"true":"false");b.setAttribute("aria-label",o?"メニューを閉じる":"メニューを開く");}
  if(b&&n){
    b.addEventListener("click",function(){set(!n.classList.contains("open"));});
    n.addEventListener("click",function(e){if(e.target.closest("a"))set(false);});
    document.addEventListener("keydown",function(e){if(e.key==="Escape")set(false);});
  }
  var root=document.body.getAttribute("data-root")||"";
  try{
    fetch(root+"data/config.json",{cache:"no-cache"})
      .then(function(r){return r.ok?r.json():null;})
      .then(function(c){
        if(!c||!c.links)return;
        ["universetja","discord"].forEach(function(k){
          var u=typeof c.links[k]==="string"?c.links[k].trim():"";
          if(!/^https?:\/\//i.test(u))return;
          document.querySelectorAll('[data-link="'+k+'"]').forEach(function(a){a.href=u;});
        });
      }).catch(function(){});
  }catch(e){}
})();
