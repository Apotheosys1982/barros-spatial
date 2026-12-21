import {planBackyardPool} from './pool-site.js';

export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = Math.imul(state ^ state >>> 15, 1 | state);
    value ^= value + Math.imul(value ^ value >>> 7, 61 | value);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}

export function loadConfig(source) {
  const config = structuredClone(source);
  const finiteVector = (value, count) => Array.isArray(value) && value.length === count && value.every(Number.isFinite);
  const range = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
  if (!config.id || !config.revision || !Number.isInteger(config.seed) || config.seed < 0 ||
      config.seed > 0xffffffff || !finiteVector(config.size, 2) || !config.size.every(n => range(n, 20, 300))) {
    throw new Error('Scene requires an ID, revision, uint32 seed, and two dimensions between 20 and 300 meters.');
  }
  if (!Number.isInteger(config.terrain?.segments) || !range(config.terrain.segments, 8, 220) ||
      !range(config.terrain.relief, 0, 12)) throw new Error('Invalid terrain parameters.');
  for (const [table, label] of [[config.camera, 'camera'], [config.quality, 'quality'], [config.lighting, 'lighting']]) {
    if (!Object.hasOwn(table?.presets ?? table?.profiles ?? {}, table?.initial)) {
      throw new Error(`Scene has no initial ${label} preset.`);
    }
  }
  const integration = config.integration;
  if(config.weather){
    const {cycleSeconds,daySeconds,minChangeSeconds,maxChangeSeconds}=config.weather;
    if(!range(cycleSeconds,12,3600)||(daySeconds!==undefined&&!range(daySeconds,1,cycleSeconds-1))||!range(minChangeSeconds,1,600)||!range(maxChangeSeconds,minChangeSeconds,900)||
      !['daylight','afternoon','blue-hour'].every(name=>Object.hasOwn(config.lighting.presets,name)))
      throw new Error('Automatic weather requires valid timing and daylight, afternoon and blue-hour presets.');
  }
  if (!finiteVector(integration?.position, 3) || !range(integration.radius, 1, 10)
      || Math.abs(integration.position[0]) + integration.radius > config.size[0] / 2
      || Math.abs(integration.position[2]) + integration.radius > config.size[1] / 2) {
    throw new Error('Integration zone must fit inside the terrain.');
  }
  if (config.backyardPool) {
    const pool = config.backyardPool;
    const paths=pool.cabinPath?[pool.path,pool.cabinPath]:[pool.path];
    if (!finiteVector(pool.center, 2) || !finiteVector(pool.size, 2)
      || (Object.hasOwn(pool,'stunts')&&typeof pool.stunts!=='boolean')
      || !range(pool.size[0], 5, 18) || !range(pool.size[1], 3, 9)
      || !range(pool.depth, 1, 1.45) || !range(pool.patio, 1.4, 4)
      || paths.some(path=>!finiteVector([path?.left,path?.right,path?.far,path?.near],4)
        || !range(path.right-path.left, 1, 5) || !range(path.near-path.far, .5, 24))) {
      throw new Error('Invalid backyard pool, deck or path dimensions.');
    }
    const {patio} = planBackyardPool(config);
    if ([patio,...paths].some(rect => rect.left < -config.size[0]/2 || rect.right > config.size[0]/2
      || rect.far < -config.size[1]/2 || rect.near > config.size[1]/2)) {
      throw new Error('The pool, patio and path must fit inside the terrain.');
    }
  }
  for (const profile of Object.values(config.quality.profiles)) {
    if (!range(profile.resolution, .25, 2) || !range(profile.dprCap, .5, 2) ||
        !range(profile.density, 0, 2) || !Number.isInteger(profile.shadowSize) ||
        !range(profile.shadowSize, 0, 4096) || !range(profile.shadowRadius, 5, 150)) {
      throw new Error('Invalid rendering quality profile.');
    }
  }
  if (!range(config.environment.density, 0, 2) || config.environment.population.some(entry =>
    !entry.id || !Number.isInteger(entry.count) || !range(entry.count, 0, 14000) ||
    !range(entry.minScale, .01, 10) || !range(entry.maxScale, entry.minScale, 10))) {
    throw new Error('Invalid environmental population.');
  }
  return config;
}
