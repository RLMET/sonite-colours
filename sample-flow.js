/* Shared "request samples" flow for every sample picker.
   - Saves picks on this device (localStorage, one key per picker, 14 days).
   - Shows the "N of 4 samples chosen" bar text, the first-pick message,
     the count and Next link in the sticky top strip, and the
     "Look at the photos again" links in the review step.
   Each picker keeps its own picking, review and send code; it calls this. */
(function(){
  var TTL=14*24*60*60*1000;
  function storage(){try{var s=window.localStorage,k="__sf_test";s.setItem(k,"1");s.removeItem(k);return s;}catch(e){return null;}}
  function $(id){return document.getElementById(id);}

  window.SampleFlow=function(o){
    var key="met-samples-"+o.key, max=o.max||4, ls=storage(), api={}, toastTimer=null, hadPicks=false;

    api.load=function(){
      if(!ls)return null;
      try{
        var raw=ls.getItem(key); if(!raw)return null;
        var d=JSON.parse(raw);
        if(!d||d.v!==1||!(Date.now()-d.t<TTL)){ls.removeItem(key);return null;}
        return d.data;
      }catch(e){return null;}
    };
    api.save=function(data,empty){
      if(!ls)return;
      try{ if(empty)ls.removeItem(key); else ls.setItem(key,JSON.stringify({v:1,t:Date.now(),data:data})); }catch(e){}
    };
    api.clear=function(){ if(!ls)return; try{ls.removeItem(key);}catch(e){} };

    // "Look at the photos again": opens the range page in the whole tab
    // (the pickers are embedded in the site in an iframe).
    document.querySelectorAll(".sf-photos").forEach(function(a){
      if(!o.photos){a.hidden=true;return;}
      a.href=o.photos; a.target="_top";
    });

    // Bar, top strip and the first-pick message.
    // n = number picked; noun = "samples" (or "colours"); sub = optional extra line node/text
    api.update=function(n,opts){
      opts=opts||{};
      var noun=opts.noun||"samples";
      var line=n+" of "+max+" "+noun+" chosen";
      if($("cnt"))$("cnt").textContent=line;
      var s=$("sfStrip"); if(s){ s.hidden=!(n>0||opts.forceStrip); var sc=$("sfStripCnt"); if(sc)sc.textContent=opts.stripText||line; }
      if(opts.userAction&&!hadPicks&&n===1){
        var left=max-1;
        api.toast(opts.firstMsg||("<b>Added.</b> Choose up to "+left+" more, or tap Next when you&rsquo;re ready."));
      }
      if(opts.userAction&&n>=max&&!opts.quietFull){
        api.toast("That&rsquo;s "+max+", the most we can send in one request. Tap <b>Next</b> to review and send.");
      }
      hadPicks=n>0;
    };
    api.toast=function(html){
      var t=$("sfToast"); if(!t)return;
      var bar=$("bar"); t.style.bottom=((bar&&bar.offsetHeight?bar.offsetHeight:0)+14)+"px";
      t.innerHTML=html; t.classList.add("on");
      clearTimeout(toastTimer); toastTimer=setTimeout(function(){t.classList.remove("on");},6000);
      t.onclick=function(){t.classList.remove("on");};
    };
    api.hideToast=function(){var t=$("sfToast"); if(t)t.classList.remove("on");};
    var sn=$("sfStripNext"); if(sn&&o.onNext)sn.onclick=function(e){e.preventDefault();o.onNext();};
    if($("go")&&o.onNext)$("go").onclick=function(){api.hideToast();o.onNext();};
    return api;
  };
})();
