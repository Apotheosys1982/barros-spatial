import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {writeFile} from 'node:fs/promises';

globalThis.FileReader = class {
  readAsArrayBuffer(blob) { blob.arrayBuffer().then(result=>{this.result=result; this.onloadend();}); }
};
const finish=(name,color,metalness) => new T.MeshStandardMaterial({name,color,roughness:.42,metalness});
const stone=finish('Basalt','#394954',.10), brass=finish('Brass','#d28c47',.40);
const enamel=finish('Blue enamel','#236683',.25), porcelain=finish('Ivory ceramic','#ded5aa',.10);
function assemble(alternative) {
  const group=new T.Group();
  group.name=alternative?'SurveySpecimen-B':'SurveySpecimen-A';
  function mesh(name, geometry, material, x,y,z) {
    const part=new T.Mesh(geometry,material);
    part.name=name;
    part.position.set(x,y,z);
    group.add(part);
    return part;
  }
  const radius=alternative?.78:1;
  mesh('Footing',new T.CylinderGeometry(radius,radius,.17,32),stone,0,.085,0);
  mesh('FoundationCap',new T.CylinderGeometry(.68,.73,.10,32),brass,0,.22,0);
  mesh('Mast',new T.CylinderGeometry(.115,.26,1.36,10),stone,0,.77,0);
  const ring=mesh('SurveyRing',new T.TorusGeometry(.68,.052,8,56),brass,0,1.68,0);
  ring.rotation.y=alternative?.58:-.38;
  const meridian=mesh('MeridianRing',new T.TorusGeometry(.54,.035,8,40),porcelain,0,1.68,0);
  meridian.rotation.y=ring.rotation.y+Math.PI/2;
  mesh(alternative?'Beacon':'SurveyCore',alternative?new T.OctahedronGeometry(.34):new T.IcosahedronGeometry(.34,1),
    enamel,0,1.68,0);
  mesh('TopFiducial',new T.BoxGeometry(.12,.22,.14),porcelain,0,2.49,0);
  mesh('OrientationVane',new T.BoxGeometry(.18,.08,alternative?.26:.4),brass,0,.29,alternative?.91:1.2);
  return group;
}
const exporter=new GLTFExporter();
for(const [name,variant] of [['survey-a',false],['survey-b',true]]){
  const buffer=await exporter.parseAsync(assemble(variant),{binary:true});
  await writeFile(new URL(`../fixtures/${name}.glb`,import.meta.url),Buffer.from(buffer));
}
