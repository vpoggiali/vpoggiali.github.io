(()=>{
const $=id=>document.getElementById(id),sky=$('stars'),ctx=sky.getContext('2d'),stage=document.querySelector('.stage'),surface=$('surface');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function stars(){const w=sky.width=innerWidth,h=sky.height=innerHeight;for(let i=0;i<w*h/2600;i++){ctx.fillStyle='rgba(255,245,228,'+(.06+Math.random()*.49)+')';ctx.beginPath();ctx.arc(Math.random()*w,Math.random()*h,Math.random()*.85,0,Math.PI*2);ctx.fill()}}stars();
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
function fade(id,o){const e=$(id);e.style.opacity=o;e.inert=o<.15;e.style.pointerEvents=o<.15?'none':'auto'}
let gl=surface.getContext('webgl',{alpha:true,antialias:true}),program,texture,ready=false;
if(gl){
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
try{
program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision highp float;
varying vec2 uv;uniform sampler2D map;uniform float zoom;uniform float aspect;uniform float haze;
void main(){
 vec2 p=(uv-.5)*vec2(aspect,1.)*2.15;
 p.y/=.97;
 vec2 target=vec2(.15,.055);
 // Start on the island chain, then descend into open water above it.
 float portrait=1.-smoothstep(.68,1.,aspect);
 vec2 center=mix(target,vec2(.29,-.36+.12*portrait),1./zoom);
 p=p/(zoom*1.14*max(1.,aspect));

 float r=length(p);float z=sqrt(max(0.,9.-r*r));
 vec2 curved=p*(6./(3.+z));
 vec2 t=.5+(curved+center)*vec2(.36,-.36);
 vec3 c=texture2D(map,t).rgb;
 // Feather the footprint boundaries into atmospheric shadow.
 float margin=min(min(t.x,1.-t.x),min(t.y,1.-t.y));
 margin=min(margin,min(t.y-.67*(t.x-.54),.72+1.18*t.x-t.y));
 margin=min(margin,t.y+t.x-.07);
 c=mix(vec3(.012,.023,.035),c,smoothstep(.005,.115,margin));
 c*=.78+.22*z/3.;
 gl_FragColor=vec4(c,1.);
}`));gl.linkProgram(program);gl.useProgram(program);
const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
const img=new Image();img.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);ready=true;$('polar-scene').style.background='';$('fallback-map').hidden=true;render()};img.src='17031.jpg';
}catch(e){console.warn('Using still mosaic fallback',e);gl=null}
}
function draw(zoom,haze=0){
 surface.style.filter='blur('+(haze*52)+'px)';
 $('focus-haze').style.opacity=haze*.96;

 const ratio=surface.clientWidth/surface.clientHeight;

 if(gl&&ready){let d=Math.min(devicePixelRatio||1,1.6);surface.width=Math.round(surface.clientWidth*d);surface.height=Math.round(surface.clientHeight*d);gl.viewport(0,0,surface.width,surface.height);gl.useProgram(program);gl.uniform1f(gl.getUniformLocation(program,'zoom'),zoom);gl.uniform1f(gl.getUniformLocation(program,'aspect'),ratio);gl.uniform1f(gl.getUniformLocation(program,'haze'),haze);gl.drawArrays(gl.TRIANGLES,0,6)}
 else {$('fallback-map').style.transformOrigin='50% 50%';$('fallback-map').style.filter='blur('+(haze*45)+'px)';$('fallback-map').style.objectPosition='50% 50%';
 const x=.054+.0504/zoom,y=-.0198+(.1494-.0432*(1-smooth((ratio-.68)/.32)))/zoom;
 $('fallback-map').style.transform='translate(-50%,-50%) scale('+(zoom*1.61)+') translate('+(-100*x)+'%,'+(-100*y)+'%)';
 $('fallback-map').style.opacity=1;$('polar-scene').style.background=haze>.95?'#d8944e':'#030609'}
}
function render(){
 if(reduced.matches){draw(1);return}
 const p=clamp(-$('flight').getBoundingClientRect().top/($('flight').offsetHeight-stage.offsetHeight));
 const ramp=(a,b)=>smooth((p-a)/(b-a));
 fade('opening',1-ramp(.01,.15));$('globe').style.setProperty('--zoom',1+4*ramp(0,.29)**2);
 fade('mist',ramp(.08,.22));fade('cloud',ramp(.15,.23)*(1-ramp(.29,.36)));
 fade('polar-scene',ramp(.19,.25));fade('land',ramp(.51,.58)*(1-ramp(.65,.72)));
 const diving=ramp(.67,.94);draw(Math.exp(diving*4.25),1-ramp(.26,.59));
 fade('dive',ramp(.69,.78)*(1-ramp(.86,.97)));fade('abyss',ramp(.84,.98));fade('skip',ramp(.22,.30)*(1-ramp(.86,.96)));
}
$('start').onclick=e=>{e.preventDefault();scrollTo({top:reduced.matches?innerHeight:($('flight').offsetHeight-stage.offsetHeight)*.30,behavior:reduced.matches?'instant':'smooth'})};
reduced.addEventListener('change',()=>location.reload());addEventListener('resize',()=>{stars();render()});addEventListener('scroll',render,{passive:true});render();
})()
