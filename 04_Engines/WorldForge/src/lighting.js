import * as T from 'three';

export function createLighting(scene, renderer, atmosphere, settings) {
  const sun = new T.DirectionalLight();
  const ambient = new T.HemisphereLight();
  sun.shadow.normalBias = .08;
  sun.shadow.bias = -.0002;
  sun.shadow.radius = 2;
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 176;
  scene.add(sun,sun.target,ambient);
  return {
    set(name, profile) {
      if (!Object.hasOwn(settings.presets, name)) throw new Error('Unknown lighting preset.');
      const preset = settings.presets[name];
      const direction = new T.Vector3(...preset.direction).normalize();
      sun.position.copy(direction).multiplyScalar(85);
      sun.color.set(preset.sun);
      sun.intensity = preset.sunIntensity;
      ambient.color.set(preset.sky);
      ambient.groundColor.set(preset.ground);
      ambient.intensity = preset.ambientIntensity;
      renderer.toneMappingExposure = preset.exposure;
      sun.castShadow = profile.shadowSize > 0;
      if (sun.shadow.mapSize.x !== profile.shadowSize) {
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
        sun.shadow.mapSize.setScalar(profile.shadowSize);
      }
      Object.assign(sun.shadow.camera,{left:-profile.shadowRadius,right:profile.shadowRadius,
        bottom:-profile.shadowRadius,top:profile.shadowRadius});
      sun.shadow.camera.updateProjectionMatrix();
      renderer.shadowMap.needsUpdate = true;
      atmosphere.setSun(direction,preset.sun);
    },
    dispose() { sun.shadow.dispose(); sun.removeFromParent(); sun.target.removeFromParent(); ambient.removeFromParent(); }
  };
}
