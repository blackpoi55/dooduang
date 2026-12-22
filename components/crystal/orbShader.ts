/**
 * The inside of the crystal ball: a ray is refracted into a glass sphere and marched through
 * swirling 3D noise, with stars, lightning, a glowing core and glass reflections on top.
 */
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const frag = (steps: number) => `
precision highp float;
uniform vec2 uRes;     // drawing size in px
uniform float uT;      // seconds
uniform float uPhase;  // swirl angle, integrated on the CPU so speed can change smoothly
uniform float uE;      // gathered energy 0..1
uniform float uR;      // answer shown 0..1
uniform float uF;      // reveal flash 0..1
uniform vec3 uC;       // answer colour
uniform vec2 uM;       // pointer / tilt -1..1
uniform sampler2D uN;  // random values, see noiseTexture()

float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
// 3D noise from a single filtered texture read: working the 8 corners out here was heavy enough
// for phones to kill the graphics context
float noise(vec3 x){
  vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  vec2 v=texture2D(uN,(mod(i.xy+vec2(37.,17.)*i.z,256.)+f.xy+.5)/256.).ra;
  return mix(v.x,v.y,f.z);
}
// 1 below a, 0 above b (smoothstep with its edges swapped is undefined on some GPUs)
float fall(float a,float b,float x){return 1.-smoothstep(a,b,x);}
float fbm(vec3 p){
  float a=noise(p)*.55;p=p.yzx*2.03+1.7;
  a+=noise(p)*.28;p=p.zxy*2.01+3.1;
  return a+noise(p)*.17;
}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}

float bolt(vec2 uv,float seed){
  float k=floor(uT*7.+seed*3.7);
  float on=step(.42,h1(vec3(k,seed,2.)));
  float a=h1(vec3(k,seed,9.))*6.2832;
  vec2 q=rot(a)*uv;
  float along=q.x;
  float w=(noise(vec3(along*5.,k*3.1,seed))-.5)*.42+(noise(vec3(along*17.,k*5.3,seed))-.5)*.12;
  float d=abs(q.y+w*smoothstep(0.,.35,along));
  return on*(.007/(d+.004))*smoothstep(.0,.08,along)*fall(.55,1.,along);
}

void main(){
  vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y*1.012;
  float r=length(uv);
  if(r>1.){gl_FragColor=vec4(0.);return;}
  float z=sqrt(1.-r*r);
  vec3 n=vec3(uv,z);
  vec3 rd=refract(vec3(0.,0.,-1.),n,1./1.38);
  float len=-2.*dot(n,rd);

  vec3 col=vec3(0.);float tr=1.;
  float st=len/${steps}.;
  // interleaved gradient noise: hides the march steps without visible grain
  float t=st*(.25+.5*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));
  mat2 tilt=rot(uM.y*.35+.28);mat2 pan=rot(uM.x*.5);
  for(int i=0;i<${steps};i++){
    vec3 q=n+rd*t;
    q.yz=tilt*q.yz;q.xz=pan*q.xz;
    float ax=length(q.xz);
    // faster near the axis: gives the vortex its spiral arms
    q.xz=rot(uPhase+(1.-ax)*(2.2+uE*2.6))*q.xz;
    float d=fbm(q*2.3+vec3(0.,-uPhase*.16,0.));
    float wisp=pow(max(1.-abs(2.*noise(q*3.6+vec3(uPhase*.12,4.,0.))-1.),.0001),5.);
    float edge=fall(.55,1.02,length(q));
    float dens=smoothstep(.47,.74,d);dens*=dens*edge;
    float hue=noise(q*1.5+7.);
    vec3 c=mix(vec3(.24,.03,.95),vec3(1.,.08,.62),smoothstep(.42,.68,hue));
    c=mix(c,vec3(.03,.55,1.),smoothstep(.52,.82,noise(q*1.9+21.)));
    c=mix(c,vec3(1.,.72,.3),fall(0.,.55,length(q))*(.35+.5*uE));
    c=mix(c,uC*uC,uR*.3);
    vec3 e=c*dens*(4.6+uE*2.4)+mix(c,vec3(1.),.35)*wisp*edge*(.2+dens*1.6)*(1.+uE*1.6);
    col+=tr*e*st;
    tr*=exp(-dens*st*2.8);
    t+=st;
  }
  col+=vec3(.022,.006,.085)*tr;

  // stars on the far wall
  vec3 b=n+rd*len;b.xz=rot(uPhase*.25+uM.x*.3)*b.xz;
  vec3 g=b*9.,id=floor(g);
  vec3 o=vec3(h1(id),h1(id+5.),h1(id+11.))*.6+.2;
  float s=fall(0.,.09,length(fract(g)-o))*step(.5,h1(id+3.));
  col+=vec3(.95,.9,1.)*s*tr*(.6+.5*sin(uT*3.+h1(id)*40.))*2.8;

  // core: gathers with energy, then calms so the answer stays readable
  col*=1.-.52*uR*exp(-r*r*2.6);
  float pulse=.85+.15*sin(uT*9.);
  col+=mix(vec3(.75,.5,1.),vec3(1.,.85,.6),uE)*exp(-r*r*(9.-uE*5.))*uE*uE*1.25*pulse;
  col+=uC*uR*(.05+.3*smoothstep(.6,1.,r));
  if(uE>.18){
    float l=bolt(uv,1.)+bolt(uv,2.)*step(.4,uE)+bolt(uv,3.)*step(.65,uE);
    col+=vec3(.72,.7,1.)*l*smoothstep(.18,.6,uE);
  }
  col+=mix(uC,vec3(1.),.6)*uF*(1.6*exp(-r*r*1.6)+.4);

  // glass
  float fr=pow(max(1.-z,.0001),2.6);
  col*=1.-.35*smoothstep(.72,1.,r);
  col+=mix(vec3(.62,.42,1.),uC,uR*.7)*fr*(.62+uE*.9);
  vec3 l1=normalize(vec3(-.52+uM.x*.12,.66-uM.y*.12,.62));
  float sp=max(dot(n,l1),.0001);
  col+=vec3(1.,.97,.92)*(pow(sp,150.)*1.5+pow(sp,26.)*.22);
  // soft window reflection and the light that pools at the bottom
  vec2 w=rot(-.62)*(uv-vec2(-.42,.56));
  col+=vec3(.9,.88,1.)*.1*fall(0.,.05,max(abs(w.x)-.27,abs(w.y+w.x*w.x*.7)-.075));
  float cr=smoothstep(.74,.93,r)*fall(.95,1.,r)*smoothstep(.1,.95,dot(uv/max(r,.001),normalize(vec2(.35,-1.))));
  col+=mix(vec3(1.,.72,.42),uC,uR*.6)*cr*.55;

  col=1.-exp(-col*1.35);
  col=mix(col,col*col*(3.-2.*col),.55);
  col=max(mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.18),0.);
  float a=fall(.985,1.,r);
  gl_FragColor=vec4(col*a,a);
}`;

export interface OrbState {
  t: number;
  phase: number;
  energy: number;
  reveal: number;
  flash: number;
  color: [number, number, number];
  mouse: [number, number];
}

export interface OrbRenderer {
  draw(size: number, s: OrbState): void;
  dispose(): void;
}

/** Red holds random values; alpha holds the same values one z-layer up, so one read gives both. */
function noiseTexture() {
  const N = 256;
  const v = new Uint8Array(N * N);
  let seed = 7;
  for (let i = 0; i < v.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    v[i] = seed >>> 24;
  }
  const px = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const o = (y * N + x) * 4;
      px[o] = v[y * N + x];
      px[o + 3] = v[((y + 17) % N) * N + ((x + 37) % N)];
    }
  }
  return px;
}

/**
 * Returns null when WebGL is missing or the shader will not build: the CSS ball shows instead.
 * `steps` is how many samples are taken through the glass; fewer is lighter.
 */
export function createOrb(canvas: HTMLCanvasElement, steps = 14): OrbRenderer | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl || gl.isContextLost()) return null;
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, frag(steps));
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn("crystal ball shader:", gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog));
    return null;
  }
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.useProgram(prog);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noiseTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const u = (name: string) => gl.getUniformLocation(prog, name);
  const U = { res: u("uRes"), t: u("uT"), phase: u("uPhase"), e: u("uE"), r: u("uR"), f: u("uF"), c: u("uC"), m: u("uM") };

  return {
    draw(size, s) {
      if (canvas.width !== size) {
        canvas.width = size;
        canvas.height = size;
      }
      gl.viewport(0, 0, size, size);
      gl.uniform2f(U.res, size, size);
      gl.uniform1f(U.t, s.t);
      gl.uniform1f(U.phase, s.phase);
      gl.uniform1f(U.e, s.energy);
      gl.uniform1f(U.r, s.reveal);
      gl.uniform1f(U.f, s.flash);
      gl.uniform3f(U.c, ...s.color);
      gl.uniform2f(U.m, ...s.mouse);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
      // hand the graphics memory back once the page is really gone
      setTimeout(() => canvas.isConnected || gl.getExtension("WEBGL_lose_context")?.loseContext(), 500);
    },
  };
}
