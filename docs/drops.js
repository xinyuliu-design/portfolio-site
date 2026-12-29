/* Liquid drops: real-time raymarched metaballs (WebGL). Usage: <canvas data-drops></canvas> */
(function(){
var VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
var FS=[
'precision highp float;',
'uniform vec2 R;uniform float T;uniform vec2 M;uniform float A;uniform sampler2D I;uniform float IA;uniform float HI;',
'vec3 img(vec2 s){float sa=R.x/R.y;vec2 t=s;if(sa>IA){float v=IA/sa;t.y=1.-.22*(1.-v)-(1.-s.y)*v;}else{float v=sa/IA;t.x=(s.x-.5)*v+.5;}t=(t-vec2(.5,.62))/.74+vec2(.5,.62);vec2 e=smoothstep(0.,.12,t)*smoothstep(1.,.88,t);float m=e.x*e.y;return mix(vec3(.922,.922,.902),texture2D(I,clamp(t,.001,.999)).rgb,m);}',
'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',
'vec3 bp(float i){float t=T*.22+i*1.7;return vec3(sin(t*1.1+i)*1.15*A+.35,cos(t*.9+i*2.3)*.7-.05,sin(t*.7+i*1.3)*.6);}',
'float map(vec3 q){float d=1e3;',
' for(int i=0;i<6;i++){if(HI>.5&&i>2)break;float fi=float(i);vec3 c=bp(fi);float r=(.26+.10*sin(fi*2.1+T*.3))*(HI>.5?.72:1.);d=smin(d,length(q-c)-r,.55);}',
' d=smin(d,length(q-vec3(M*vec2(1.6*A,1.),.25))-(HI>.5?.16:.22),.45);',
' return d;}',
'vec3 nor(vec3 q){vec2 e=vec2(.0015,0.);return normalize(vec3(map(q+e.xyy)-map(q-e.xyy),map(q+e.yxy)-map(q-e.yxy),map(q+e.yyx)-map(q-e.yyx)));}',
"vec3 env(vec3 d){vec3 hi=vec3(.95,.95,.935);vec3 c=mix(vec3(.62,.62,.61),hi,smoothstep(-.32,-.05,d.y));",
" c*=1.-.18*smoothstep(.80,.86,dot(d,normalize(vec3(1.,.15,.2))));",
" c*=1.-.15*smoothstep(.84,.9,dot(d,normalize(vec3(-1.,.25,.1))));",
" c+=vec3(1.)*smoothstep(.93,.97,dot(d,normalize(vec3(-.35,.75,.6))))*.7;return c;}",
'void main(){vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;vec3 ro=vec3(0.,0.,4.),rd=normalize(vec3(uv,-1.6));',
' float t=0.;float hit=0.;for(int i=0;i<72;i++){vec3 q=ro+rd*t;float d=map(q);if(d<.001){hit=1.;break;}t+=d;if(t>7.)break;}',
' vec2 sc=gl_FragCoord.xy/R;vec3 bg=HI>.5?img(sc):vec3(.918,.918,.902)-vec3(.03)*length(uv);vec3 col=bg;',
' if(hit>.5){vec3 q=ro+rd*t;vec3 n=nor(q);float fr=pow(1.-max(dot(n,-rd),0.),3.);',
'  vec3 rl=env(reflect(rd,n));vec3 rf=env(refract(rd,n,.75));',
'  vec3 rb=env(refract(rd,n,.86));if(HI>.5){vec3 r2=refract(rd,n,.72);vec2 o=(r2.xy-rd.xy)*.07;rb=img(sc+o);bg=rb;}float f2=pow(1.-max(dot(n,-rd),0.),3.2);col=mix(mix(bg,rb,.28),rl,.03+.68*f2);col=mix(col,bg*1.02,.12*(1.-f2));float fz=1.-max(dot(n,-rd),0.);col+=vec3(.10)*smoothstep(.6,.95,fz);if(HI>.5){col=mix(rb,rl,.02+.42*f2)+vec3(.05)*smoothstep(.7,.98,fz);}col+=vec3(1.)*pow(max(dot(reflect(rd,n),normalize(vec3(-.35,.75,.6))),0.),80.)*.8;}',
' col=clamp(col,0.,1.);gl_FragColor=vec4(col,1.);}'
].join('\n');
function init(cv){
  var gl=cv.getContext('webgl',{antialias:false,alpha:false});if(!gl)return;
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  var uI=gl.getUniformLocation(pr,'IA'),uH=gl.getUniformLocation(pr,'HI'),ia=1,hi=0,src=cv.getAttribute('data-img');gl.uniform1f(uH,0);
  if(src){var im=new Image();im.onload=function(){var tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);['TEXTURE_WRAP_S','TEXTURE_WRAP_T'].forEach(function(k){gl.texParameteri(gl.TEXTURE_2D,gl[k],gl.CLAMP_TO_EDGE)});gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);ia=im.width/im.height;hi=1;cv.classList.add('img-on')};im.src=src}
  var uR=gl.getUniformLocation(pr,'R'),uT=gl.getUniformLocation(pr,'T'),uM=gl.getUniformLocation(pr,'M'),uA=gl.getUniformLocation(pr,'A');
  var m=[.6,-.2],tm=[.6,-.2],vis=true,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();tm=[((e.clientX-r.left)/r.width-.5)*2,-((e.clientY-r.top)/r.height-.5)*2]},{passive:true});
  new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(cv);
  function size(){var d=Math.min(devicePixelRatio||1,cv.hasAttribute('data-img')?2:1.5)*(cv.hasAttribute('data-img')?1:.9);cv.width=Math.round(cv.clientWidth*d);cv.height=Math.round(cv.clientHeight*d);gl.viewport(0,0,cv.width,cv.height)}
  size();addEventListener('resize',size);
  var t0=performance.now();
  (function f(now){requestAnimationFrame(f);if(!vis)return;m[0]+=(tm[0]-m[0])*.05;m[1]+=(tm[1]-m[1])*.05;
    gl.uniform2f(uR,cv.width,cv.height);gl.uniform1f(uT,reduce?0:(now-t0)/1000);gl.uniform2f(uM,m[0],m[1]);gl.uniform1f(uA,Math.max(1,cv.width/cv.height)*.9);gl.uniform1f(uI,ia);gl.uniform1f(uH,hi);
    gl.drawArrays(gl.TRIANGLES,0,3)})(t0);
}
function go(){[].forEach.call(document.querySelectorAll('canvas[data-drops]'),init)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
