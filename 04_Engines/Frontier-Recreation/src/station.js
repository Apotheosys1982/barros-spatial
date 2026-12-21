import * as T from 'three';

export function createStation(config,terrain) {
  const zone=config.integration;
  const [x,,z]=zone.position;
  const group=new T.Group();
  group.name=zone.id;
  group.position.set(x,terrain.heightAt(x,z),z);
  group.userData.semanticId=zone.id;
  const deck=new T.Mesh(new T.CylinderGeometry(zone.radius,zone.radius+.12,zone.deckHeight,48),
    new T.MeshStandardMaterial({color:'#8b8c77',roughness:.87}));
  deck.position.y=zone.deckHeight*.5;
  deck.castShadow=deck.receiveShadow=true;
  group.add(deck);
  const rim=new T.Mesh(new T.RingGeometry(zone.radius-.24,zone.radius-.17,56),
    new T.MeshStandardMaterial({color:'#b49d69',roughness:.76,side:T.DoubleSide}));
  rim.rotation.x=-Math.PI/2;
  rim.position.y=zone.deckHeight+.012;
  rim.receiveShadow=true;
  group.add(rim);
  const marker=new T.InstancedMesh(new T.BoxGeometry(.095,.022,.36),
    new T.MeshStandardMaterial({color:'#e0c387',roughness:.8}),24);
  const dummy=new T.Object3D();
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12, r=zone.radius-.47;
    dummy.position.set(Math.sin(a)*r,zone.deckHeight+.015,Math.cos(a)*r);
    dummy.rotation.y=a;
    dummy.updateMatrix();
    marker.setMatrixAt(i,dummy.matrix);
  }
  marker.receiveShadow=true;
  group.add(marker);
  return group;
}
