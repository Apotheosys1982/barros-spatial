import * as T from 'three';

export function createAtmosphere(scene, settings, seed) {
  const root = new T.Group();
  root.name = 'atmosphere';
  if (!settings.enabled) return {root, tick() {}, setSky() {}};
  scene.fog = new T.Fog(settings.fog, ...settings.visibility);
  const uniforms = {
    zenith:{value:new T.Color(settings.zenith)}, horizon:{value:new T.Color(settings.horizon)},
    sun:{value:new T.Vector3(-.6,.8,.2)}, solarTint:{value:new T.Color('#fff4cf')},
    night:{value:0},
    cloudAlpha:{value:settings.cloudCoverage}, drift:{value:seed%193 * .11},
  };
  const sky = new T.Mesh(new T.SphereGeometry(440,30,18),new T.ShaderMaterial({
    uniforms, depthWrite:false, side:T.BackSide,
    vertexShader:`
      varying vec3 direction;
      void main(){ direction=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
    `,
    fragmentShader:`
      varying vec3 direction;
      uniform vec3 zenith, horizon, sun, solarTint;
      uniform float drift,cloudAlpha;
      uniform float night;
      float hash(vec2 p){return fract(sin(dot(p,vec2(57.17,113.91)))*43758.5453);}
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 ray=normalize(direction);
        float elevation=max(ray.y,0.);
        vec3 color=mix(horizon,zenith,smoothstep(-.06,.52,elevation));
        float sunDot=max(dot(ray,sun),0.);
        color+=solarTint*(1.-night)*(.12*pow(sunDot,12.)+.65*smoothstep(.9990,.99965,sunDot));
        if(night>0. && ray.y>0.){
          vec2 st=vec2(atan(ray.z,ray.x)*103.5,asin(ray.y)*115.);
          vec2 cell=floor(st);
          float star=hash(cell);
          float point=1.-smoothstep(.025,.112,length(fract(st)-.5));
          color+=vec3(.67,.79,1.)*smoothstep(.989,1.,star)*point*smoothstep(.1,.42,elevation)*night*.88;
          float moon=smoothstep(.99968,.99981,sunDot);
          color+=night*(vec3(.47,.65,1.)*.075*pow(sunDot,62.)+vec3(1.0,1.25,1.69)*moon);
        }
        if(ray.y>.015){
          vec2 p=ray.xz/(ray.y+.22)*vec2(3.9,5.3)+vec2(drift,2.);
          float cl=.52*noise(p)+.28*noise(p*2.2)+.13*noise(p*4.6)+.07*noise(p*9.);
          float coverage=smoothstep(1.-cloudAlpha,1.-cloudAlpha+.14,cl);
          vec3 cloud=mix(vec3(.62,.71,.77),vec3(1.58,1.53,1.37),smoothstep(.54,.76,cl));
          cloud=mix(cloud,vec3(.07,.085,.16)+cloud*.045,night);
          color=mix(color,cloud,coverage*smoothstep(.028,.18,elevation)*.84);
        }
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }));
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  root.add(sky);
  scene.add(root);
  return {
    root,
    tick(elapsed, camera) {
      sky.position.copy(camera.position);
      uniforms.drift.value = seed%193 * .11 + elapsed*settings.cloudMotion;
    },
    setSky(direction,preset) {
      const look=preset.atmosphere;
      const night=look?.night??0;
      const cloud=look?.cloud??0;
      uniforms.sun.value.copy(direction).normalize();
      uniforms.solarTint.value.set(preset.sun);
      uniforms.zenith.value.set(look?.zenith??settings.zenith);
      uniforms.horizon.value.set(look?.horizon??settings.horizon);
      uniforms.cloudAlpha.value=T.MathUtils.lerp(settings.cloudCoverage,.98,cloud);
      uniforms.zenith.value.lerp(new T.Color('#65798d'),cloud*.78);
      uniforms.horizon.value.lerp(new T.Color('#929fa6'),cloud*.75);
      uniforms.night.value=night;
      scene.fog.color.set(look?.fog??settings.fog);
      scene.fog.near=settings.visibility[0]*(1-cloud*.56);
      scene.fog.far=settings.visibility[1]*(1-cloud*.53);
      const ridgeTint=new T.Color('#7886a9');
      for(const item of root.children) if(item.name.startsWith('ridge-')) item.material.color.set('white').lerp(ridgeTint,night);
    }
  };
}

export function addHorizon(root, palette, seed, extent) {
  palette.forEach((color, layer) => {
    const segments=148, radius=extent*.80+layer*38;
    const position=[], index=[], colors=[];
    const base=new T.Color(color), shade=new T.Color();
    for(let i=0;i<=segments;i++){
      const a=i/segments*Math.PI*2, p=(seed%37)*.03+layer*.8;
      const crest=.47+.22*Math.sin(a*3+p)+.17*Math.sin(a*7+p*1.7)+.10*Math.cos(a*13-p)+.04*Math.cos(a*27+p);
      const radial=radius + 13*Math.cos(a*5+p);
      const peak=2+(18+layer*12)*crest;
      const az=Math.cos(a), bz=Math.sin(a);
      for(const [r,y,f] of [[radial*.74,-3,.74],[radial*.91,peak*.36,.89],[radial,peak,1.08]]) {
        position.push(az*r,y,bz*r);
        shade.copy(base).multiplyScalar(f + .09*Math.sin(a*12+p));
        colors.push(shade.r,shade.g,shade.b);
      }
      if(i===segments) continue;
      for(let j=0;j<2;j++){
        const k=i*3+j;
        index.push(k,k+1,k+3,k+1,k+4,k+3);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(position,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(index);
    const ridge=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    ridge.name=`ridge-${layer+1}`;
    root.add(ridge);
  });
}
