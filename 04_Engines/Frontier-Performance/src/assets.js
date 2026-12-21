import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {disposeTree} from './resources.js';

const vec = (value, name) => {
  if (value?.length !== 3 || !value.every(Number.isFinite)) throw new Error(`Invalid asset ${name}.`);
  return value;
};
const identity = {position:[0,0,0],rotationDegrees:[0,0,0],scale:[1,1,1],groundRelative:false};

export function createAssets(scene, heightAt) {
  const records = new Map(), pending = new Map();
  const notify = new EventTarget();
  const manager = new T.LoadingManager();
  manager.setURLModifier(url => {
    if (/^(blob:|data:)/i.test(url)) return url;
    throw new Error('Use a self-contained GLB or a glTF with embedded resources.');
  });
  const loader = new GLTFLoader(manager);
  let lastDisposal = null;

  function emit(id,state,detail='') {
    notify.dispatchEvent(new CustomEvent('asset',{detail:{id,state,detail}}));
  }

  function place(record, changes) {
    const placement = {...record.placement,...changes};
    const [x,y,z] = vec(placement.position,'position');
    const angles = vec(placement.rotationDegrees,'rotation').map(T.MathUtils.degToRad);
    const scale = vec(placement.scale,'scale');
    if (scale.some(value => value <= 0)) throw new Error('Asset scale must be positive on all three axes.');
    record.group.position.set(x,y+(placement.groundRelative ? heightAt(x,z) : 0),z);
    record.group.rotation.set(...angles,'XYZ');
    record.group.scale.set(...scale);
    record.placement=structuredClone(placement);
    record.group.updateMatrixWorld(true);
  }

  function detach(id) {
    const record=records.get(id);
    if(!record) return null;
    emit(id,'detaching');
    records.delete(id);
    record.group.removeFromParent();
    lastDisposal=disposeTree(record.group);
    return lastDisposal;
  }

  function metadata(id) {
    const record=records.get(id);
    if(!record) return null;
    const {group,nodes,localBounds,placement}=record;
    const box=new T.Box3().setFromObject(group,true);
    return {
      id, sourceName:record.sourceName, placement:structuredClone(placement),
      worldPosition:group.getWorldPosition(new T.Vector3()).toArray(),
      localTransform:group.matrix.toArray(), worldTransform:group.matrixWorld.toArray(),
      localBounds:{min:localBounds.min.toArray(),max:localBounds.max.toArray(),size:localBounds.getSize(new T.Vector3()).toArray()},
      worldBounds:{min:box.min.toArray(),max:box.max.toArray(),size:box.getSize(new T.Vector3()).toArray()},
      components:nodes.map(node=>({
        id:node.userData.pickId, name:node.name, materials:[].concat(node.material).map(material=>material.name),
        localTransform:node.matrix.toArray(),worldTransform:node.matrixWorld.toArray(),
        position:node.getWorldPosition(new T.Vector3()).toArray(), visible:node.visible,
      }))
    };
  }

  function mount(id,model,changes,sourceName,behavior=null) {
    if(!id?.trim()) throw new Error('Asset registration needs an ID.');
    const localBounds=new T.Box3().setFromObject(model,true);
    if(localBounds.isEmpty() || ![...localBounds.min,...localBounds.max].every(Number.isFinite)) {
      throw new Error('Asset has no finite mesh bounds.');
    }
    const group=new T.Group(), nodes=[];
    group.name=id;
    group.userData.semanticId=id;
    model.traverse(node=>{
      if(!node.isMesh) return;
      if(![].concat(node.material).some(material=>material.transparent)) node.castShadow=node.receiveShadow=true;
      node.userData.pickId=`${id}/${node.name || 'mesh'}@${nodes.length}`;
      nodes.push(node);
    });
    group.add(model);
    const record={sourceName,group,nodes,localBounds,placement:identity,behavior};
    place(record,changes);
    detach(id);
    scene.add(group);
    records.set(id,record);
    emit(id,'ready');
    return metadata(id);
  }

  return {
    events:notify, records, metadata,
    registerModel(id, model, changes, sourceName, behavior) {
      pending.delete(id);
      try {
        return mount(id,model,changes,sourceName,behavior);
      } catch (error) {
        disposeTree(model);
        emit(id,'error',error.message);
        throw error;
      }
    },
    async register(id, data, changes=identity, sourceName='embedded GLB') {
      if(!id?.trim()) throw new Error('Asset registration needs an ID.');
      const token=Symbol(id);
      pending.set(id,token);
      emit(id,'loading');
      let model;
      try {
        ({scene:model} = await loader.parseAsync(data instanceof Uint8Array ? data.slice().buffer : data,''));
        if(pending.get(id)!==token){
          disposeTree(model);
          return null;
        }
        return mount(id,model,changes,sourceName);
      } catch (error) {
        if(model) disposeTree(model);
        if(pending.get(id)===token) emit(id,'error',error.message);
        throw error;
      } finally {
        if(pending.get(id)===token) pending.delete(id);
      }
    },
    place(id,changes) {
      const record=records.get(id);
      if(!record) throw new Error(`Unknown asset ${id}.`);
      place(record,changes);
      emit(id,'placed');
      return metadata(id);
    },
    remove(id) {
      pending.delete(id);
      const result=detach(id);
      emit(id,'removed');
      return result;
    },
    lastDisposal:()=>lastDisposal,
    dispose(){pending.clear(); for(const id of records.keys()) detach(id);}
  };
}
