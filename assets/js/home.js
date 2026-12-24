(function(){
  /* ▼ 設定ファイルの場所（このサイト内の data/config.json）*/
  var CONFIG_URL="data/config.json";

  /* ▼ 設定ファイルが読めなかったときに使う予備のリンク */
  var DEFAULTS={
    downloads:{
      windows:"https://github.com/compass0810/TaikoUniverse-Releases/releases/tag/Updater-5",
      android:"https://drive.google.com/file/d/1JNSxSpXmN_ktVJ6A9OeqzmQ4SrIdncJa/view?usp=drive_link",
      mac:"https://drive.google.com/drive/folders/1fVJJ1nGHVJlYaMKkBtTb3VEs4R1fV8AB",
      linux:"https://drive.google.com/drive/folders/1fVJJ1nGHVJlYaMKkBtTb3VEs4R1fV8AB",
      web:"https://unityroom.com/games/taikouniverse"
    },
    links:{
      universetja:"https://universetja.pages.dev/",
      discord:"https://discord.gg/98GySaT4Y3"
    }
  };
  var SUBS={
    windows:"Windows 10/11に対応・アップデーター",
    mac:"Apple silicon (intel mac非対応)",
    linux:"Ubuntu desktop向け",
    android:"Android 8.0以上必須・Android 11以上推奨",
    web:"すぐにプレイできます"
  };
  var NAMES={windows:"Windows",mac:"macOS",linux:"Linux",android:"Android",web:"ブラウザ版"};
  var D=JSON.parse(JSON.stringify(DEFAULTS));

  function detect(){
    var ua=navigator.userAgent||"";
    var plat=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||"";
    var touch=navigator.maxTouchPoints||0;
    if(/iPhone|iPad|iPod/i.test(ua)) return "web";
    if(/Macintosh|MacIntel/i.test(ua+plat) && touch>1) return "web"; // iPadOS
    if(/Android/i.test(ua)) return "android";
    if(/CrOS/i.test(ua)) return "web";
    if(/Win/i.test(plat+ua)) return "windows";
    if(/Mac/i.test(plat+ua)) return "mac";
    if(/Linux|X11/i.test(plat+ua)) return "linux";
    return "web";
  }
  var os=detect();

  var main=document.getElementById("main-btn");
  var label=document.getElementById("main-label");
  var sub=document.getElementById("dl-sub");
  var hint=document.getElementById("hint");
  var chips=document.querySelectorAll(".chip");

  /* ファイルそのもののURL（押すとすぐダウンロードが始まるもの）かどうか */
  function isDirect(url){
    return /\/releases\/(?:latest\/)?download\//i.test(url)
        || /\.(?:exe|msi|zip|7z|rar|apk|dmg|pkg|deb|rpm|appimage|tar\.gz|tgz|tar\.xz)(?:[?#].*)?$/i.test(url)
        || /[?&]export=download/i.test(url);
  }
  function setLink(el,url){
    if(url&&/^https?:\/\//i.test(url)){
      el.href=url;
      if(isDirect(url)){el.removeAttribute("target");el.removeAttribute("rel");}   // その場でダウンロード（ページは移動しない）
      else{el.target="_blank";el.rel="noopener";}                                  // ページやフォルダは新しいタブで開く
      el.removeAttribute("aria-disabled");
    }else{el.removeAttribute("href");el.removeAttribute("target");el.setAttribute("aria-disabled","true");}
  }

  // ダウンロード前に対応OSの手順を表示する
  var dialog=document.getElementById("install-dialog");
  var dialogLink=document.getElementById("install-download");
  var dialogTitle=document.getElementById("install-title");
  var dialogClose=document.getElementById("install-close");
  var guideSections=document.querySelectorAll("[data-guide]");
  var opener=null;
  var guideOs;
  function openGuide(kind,source){
    var url=D.downloads[kind];
    if(!url||!/^https?:\/\//i.test(url))return;
    opener=source;
    guideOs=kind;
    guideSections.forEach(function(section){section.hidden=section.dataset.guide!==kind;});
    dialogTitle.textContent=NAMES[kind]+" 版のインストール";
    setLink(dialogLink,url);
    dialogLink.textContent=isDirect(url)?"ダウンロードする":"ダウンロードへ進む";
    document.getElementById("windows-download-step").textContent=isDirect(D.downloads.windows)
      ?"下のボタンからアップデーターをダウンロードします。"
      :"下のボタンから配布ページを開き、ファイル一覧（Assets）からアップデーターをダウンロードします。";
    dialog.showModal();
    dialogClose.focus();
  }
  if(dialog&&typeof dialog.showModal==="function"){
    document.getElementById("download").addEventListener("click",function(e){
      var a=e.target.closest&&e.target.closest("a");
      if(!a||a.getAttribute("aria-disabled")==="true"||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      var kind=a===main?os:a.dataset.os;
      if(kind==="windows"||kind==="mac"||kind==="android"){
        e.preventDefault();openGuide(kind,a);
      }
    });
    // インストール案内からダウンロードへ進む操作をOS別に計測する
    dialogLink.addEventListener("click",function(){
      if(dialog.open&&typeof window.gtag==="function"){
        window.gtag("event","download_guide_click_"+guideOs);
      }
    });
    dialogClose.addEventListener("click",function(){dialog.close();});
    dialog.addEventListener("click",function(e){if(e.target===dialog)dialog.close();});
    dialog.addEventListener("close",function(){if(opener)opener.focus();});
  }

  // 案内がないLinux版は、ダウンロードボタンから進む操作を計測する
  document.getElementById("download").addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest("a");
    if(!a||!a.getAttribute("href")||a.getAttribute("aria-disabled")==="true")return;
    var kind=a===main?os:a.dataset.os;
    if(kind==="linux"&&typeof window.gtag==="function"){
      window.gtag("event","download_click_linux");
    }
  });

  function render(){
    var dl=D.downloads;
    // メインボタン
    if(os==="web"){
      if(dl.web){
        label.textContent="ブラウザ版で遊ぶ";
      }else{
        label.innerHTML='ブラウザ版で遊ぶ <span class="badge">準備中</span>';
      }
      main.setAttribute("role","button");
      setLink(main,dl.web);
    }else{
      label.textContent=NAMES[os]+" 版をダウンロード";
      setLink(main,dl[os]);
    }
    sub.style.display="";
    sub.textContent=SUBS[os];
    // 他の環境ボタン
    chips.forEach(function(c){
      var k=c.dataset.os;
      c.hidden=(k===os);
      setLink(c,dl[k]);
      if(k==="web"){c.textContent=dl.web?"ブラウザ版":"ブラウザ版（準備中）";}
    });
    hint.style.display=((os==="mac"||os==="linux")&&dl[os]&&!isDirect(dl[os]))?"":"none";   // フォルダのURLのときだけ注意書きを出す
  }

  // リンクが無いボタンは押しても何も起きない
  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest("a[aria-disabled='true']");
    if(a)e.preventDefault();
  });

  render();

  // 設定ファイルを読み込んで上書き（失敗したら予備のリンクのまま）
  function merge(base,add){
    if(!add||typeof add!=="object")return;
    Object.keys(base).forEach(function(group){
      if(add[group]&&typeof add[group]==="object"){
        Object.keys(base[group]).forEach(function(k){
          if(typeof add[group][k]==="string")base[group][k]=add[group][k].trim();
        });
      }
    });
  }
  try{
    fetch(CONFIG_URL,{cache:"no-cache"})
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
      .then(function(cfg){merge(D,cfg);render();})
      .catch(function(err){if(window.console)console.warn("config.json を読み込めませんでした。予備のリンクを使います。",err);});
  }catch(e){}


  // 日付の新しいアップデートを1件表示（同日はファイル先頭を優先）
  fetch("data/updates.txt",{cache:"no-cache"})
    .then(function(r){if(!r.ok)throw new Error(r.status);return r.text();})
    .then(function(text){
      var newest=null;
      text.replace(/\r\n?/g,"\n").split("\n").forEach(function(line){
        var m=line.match(/^##[ \t]+(.*)$/);if(!m)return;
        var p=m[1].split("|").map(function(s){return s.trim();});
        var date=p[0].match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/);
        if(!date||p.length<2)return;
        var key=date[1]+("0"+date[2]).slice(-2)+("0"+date[3]).slice(-2);
        if(newest&&key<=newest.key)return;
        newest={key:key,date:date[1]+"/"+("0"+date[2]).slice(-2)+"/"+("0"+date[3]).slice(-2),version:p.length>=3?p[1]:"",title:p.length>=3?p.slice(2).join(" | "):p.slice(1).join(" | ")};
      });
      if(!newest)return;
      document.getElementById("latest-update-meta").textContent=[newest.date,newest.version].filter(Boolean).join("  ");
      document.getElementById("latest-update-title").textContent=newest.title||"(無題)";
      document.getElementById("latest-update").hidden=false;
    }).catch(function(){});

  // スライドショー（約4秒ごとにフェード）
  var slides=document.querySelectorAll(".slide"),dots=document.querySelectorAll(".dot"),cur=0,timer;
  function show(n){
    slides[cur].classList.remove("on");dots[cur].classList.remove("on");
    cur=(n+slides.length)%slides.length;
    slides[cur].classList.add("on");dots[cur].classList.add("on");
  }
  function start(){clearInterval(timer);timer=setInterval(function(){show(cur+1)},4000);}
  dots.forEach(function(d,i){d.addEventListener("click",function(){show(i);start();});});
  start();

  // スクロールで各セクションをふわっと表示
  var els=document.querySelectorAll(".reveal");
  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});
    },{threshold:.15});
    els.forEach(function(el){io.observe(el)});
  }else{els.forEach(function(el){el.classList.add("in")});}
})();
