import * as THREE from 'three';

export function createRenderer(canvas, onContextState = () => {}, preserveDrawingBuffer = false) {
  const context = canvas.getContext('webgl2', {
    alpha: false, antialias: true, depth: true, failIfMajorPerformanceCaveat: true,
    preserveDrawingBuffer
  });
  if (!context) throw new Error('WorldShell requires a hardware WebGL2 context.');
  const renderer = new THREE.WebGLRenderer({canvas, context});
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const debug = context.getExtension('WEBGL_debug_renderer_info');
  const capability = {
    three: THREE.REVISION,
    api: context.getParameter(context.VERSION),
    gpu: debug ? context.getParameter(debug.UNMASKED_RENDERER_WEBGL) : null,
    maxTextureSize: renderer.capabilities.maxTextureSize,
    maxSamples: renderer.capabilities.maxSamples,
  };
  const observer = new ResizeObserver(resize);
  const onLost = (event) => { event.preventDefault(); onContextState('lost'); };
  const onRestored = () => { renderer.shadowMap.needsUpdate = true; onContextState('restored'); };
  const size = new THREE.Vector2();
  let ratioCap = 1;
  let scale = 1;
  const camera = new THREE.PerspectiveCamera(52, 1, .15, 650);

  function resize() {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, ratioCap) * scale);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  observer.observe(canvas);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  return {
    renderer, camera, capability,
    applyProfile(profile) {
      ratioCap = profile.dprCap;
      scale = profile.resolution;
      renderer.shadowMap.enabled = profile.shadowSize > 0;
      resize();
    },
    bufferSize() { return renderer.getDrawingBufferSize(size).toArray(); },
    dispose() {
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
