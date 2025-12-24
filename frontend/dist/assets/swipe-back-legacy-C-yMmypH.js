System.register(["./ionic-legacy-BtyYtID0.js","./react-legacy-DlWHlmu-.js"],function(t,e){"use strict";var n,r,c;return{setters:[t=>{n=t.D,r=t.E,c=t.F},null],execute:function(){
/*!
             * (C) Ionic http://ionicframework.com - MIT License
             */
t("createSwipeBackGesture",(t,e,i,s,o)=>{const a=t.ownerDocument.defaultView;let l=n(t);const u=t=>l?-t.deltaX:t.deltaX;return r({el:t,gestureName:"goback-swipe",gesturePriority:101,threshold:10,canStart:r=>(l=n(t),(t=>{const{startX:e}=t;return l?e>=a.innerWidth-50:e<=50})(r)&&e()),onStart:i,onMove:t=>{const e=u(t)/a.innerWidth;s(e)},onEnd:t=>{const e=u(t),n=a.innerWidth,r=e/n,i=(t=>l?-t.velocityX:t.velocityX)(t),s=i>=0&&(i>.2||e>n/2),d=(s?1-r:r)*n;let h=0;if(d>5){const t=d/Math.abs(i);h=Math.min(t,540)}o(s,r<=0?.01:c(0,r,.9999),h)}})})}}});
