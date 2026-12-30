(function(){
  /* ▼ ノートの文章ファイル（このサイト内の data/updates.txt）*/
  var UPDATES_URL="../data/updates.txt";

  var notes=[],order="new",openIds={};
  var listEl=document.getElementById("list"),msgEl=document.getElementById("msg"),countEl=document.getElementById("count");

  function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}

  /* バッククォート、太字、リンクを元の文章から拾う */
  function inline(s,plain){
    var token=/\x60([^\x60]+)\x60|\*\*((?:\x60[^\x60]+\x60|[^\x60])+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[A-Za-z0-9\-._~:\/?#@!$&'()*+,;=%]+)/g;
    var html="",last=0;
    for(var m of s.matchAll(token)){
      html+=esc(s.slice(last,m.index));
      if(m[1]!==undefined){
        html+=plain?esc(m[1]):"<code>"+esc(m[1])+"</code>";
      }else if(m[2]!==undefined){
        var bold=inline(m[2],plain);
        html+=plain?bold:"<strong>"+bold+"</strong>";
      }else{
        var href=esc(m[4]||m[5]),label=esc(m[3]||m[5]);
        html+=plain?label:'<a href="'+href+'" target="_blank" rel="noopener">'+label+'</a>';
      }
      last=m.index+m[0].length;
    }
    return html+esc(s.slice(last));
  }
  var BULLET=/^(?:-\s+|・\s*|\*\s+)(.*)$/;

  function renderBody(body){
    var html="",para=[],list=[];
    function flushP(){if(para.length){html+="<p>"+para.map(function(x){return inline(x);}).join("<br>")+"</p>";para=[];}}
    function flushL(){if(list.length){html+="<ul>"+list.map(function(x){return "<li>"+inline(x)+"</li>";}).join("")+"</ul>";list=[];}}
    body.split("\n").forEach(function(l){
      var t=l.trim(),m;
      if(!t){flushP();flushL();}
      else if((m=t.match(/^###\s+(.*)$/))){flushP();flushL();html+="<h3>"+inline(m[1])+"</h3>";}
      else if((m=t.match(BULLET))){flushP();list.push(m[1]);}
      else{flushL();para.push(t);}
    });
    flushP();flushL();
    return html;
  }

  /* 一覧に出す2行ぶんの要約（記号を取り除いた本文の頭） */
  function preview(body){
    return body.split("\n").map(function(l){
      var t=l.trim().replace(/^###\s+/,"");
      var m=t.match(BULLET);if(m)t="・"+m[1];
      return inline(t,true);
    }).filter(Boolean).join("  ");
  }

  function isDate(s){return /^\d{4}[-\/.]\d{1,2}[-\/.]\d{1,2}$/.test(s);}

  function parse(text){
    var out=[],cur=null;
    function finish(){
      if(!cur)return;
      cur.body=cur.lines.join("\n").trim();delete cur.lines;
      out.push(cur);cur=null;
    }
    text.replace(/\r\n?/g,"\n").split("\n").forEach(function(line){
      var m=line.match(/^##[ \t]+(.*)$/);
      if(m){
        finish();
        var p=m[1].split("|").map(function(x){return x.trim();});
        var date="",ver="",title="";
        if(p.length>=3&&isDate(p[0])){date=p[0];ver=p[1];title=p.slice(2).join(" | ");}
        else if(p.length>=2&&isDate(p[0])){date=p[0];title=p.slice(1).join(" | ");}
        else{title=p.join(" | ");}
        var key="00000000",shown="";
        if(date){
          var d=date.split(/[-\/.]/);
          key=d[0]+("0"+d[1]).slice(-2)+("0"+d[2]).slice(-2);
          shown=d[0]+"/"+("0"+d[1]).slice(-2)+"/"+("0"+d[2]).slice(-2);
        }
        cur={i:out.length,key:key,date:shown,ver:ver,title:title||"(無題)",lines:[]};
      }else if(cur){cur.lines.push(line);}
      /* 最初の「## 」より前の行は説明用なので無視 */
    });
    finish();
    return out;
  }

  function sorted(){
    return notes.slice().sort(function(a,b){
      if(a.key!==b.key){return order==="new"?(a.key<b.key?1:-1):(a.key<b.key?-1:1);}
      return order==="new"?a.i-b.i:b.i-a.i;
    });
  }

  function draw(){
    var arr=sorted();
    countEl.textContent="全"+arr.length+"件";
    listEl.innerHTML=arr.map(function(n){
      var has=!!n.body,open=has&&openIds[n.i];
      return '<li class="item'+(open?" open":"")+(has?"":" nobody")+'" data-id="'+n.i+'">'+
        '<button type="button" class="hd" aria-expanded="'+(open?"true":"false")+'" aria-controls="p'+n.i+'"'+(has?"":" tabindex=\"-1\"")+'>'+
          '<span class="meta">'+(n.date?'<span class="date">'+esc(n.date)+'</span>':"")+(n.ver?'<span class="ver">'+esc(n.ver)+'</span>':"")+'</span>'+
          '<span class="t">'+esc(n.title)+'</span>'+
          (has?'<span class="pv">'+preview(n.body)+'</span>':"")+
          '<span class="chev" aria-hidden="true"></span>'+
        '</button>'+
        (has?'<div class="panel" id="p'+n.i+'"><div><div class="body">'+renderBody(n.body)+'</div></div></div>':"")+
      '</li>';
    }).join("");
    msgEl.style.display=arr.length?"none":"";
    if(!arr.length){msgEl.textContent="まだアップデートノートはありません。";msgEl.className="msg";}
  }

  listEl.addEventListener("click",function(e){
    if(e.target.closest("a"))return;
    var b=e.target.closest(".hd");if(!b)return;
    var li=b.parentNode;if(li.classList.contains("nobody"))return;
    var id=li.getAttribute("data-id"),on=!li.classList.contains("open");
    li.classList.toggle("open",on);b.setAttribute("aria-expanded",on?"true":"false");
    openIds[id]=on;
  });

  document.querySelectorAll(".seg button").forEach(function(b){
    b.addEventListener("click",function(){
      order=b.dataset.sort;
      document.querySelectorAll(".seg button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
      draw();
    });
  });

  fetch(UPDATES_URL,{cache:"no-cache"})
    .then(function(r){if(!r.ok)throw new Error(r.status);return r.text();})
    .then(function(text){notes=parse(text);draw();})
    .catch(function(err){
      msgEl.textContent="アップデートノートを読み込めませんでした。時間をおいて、もう一度開いてください。";
      msgEl.className="msg err";
      if(window.console)console.warn(err);
    });
})();
