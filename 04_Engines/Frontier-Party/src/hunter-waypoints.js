export function markerPlacement({x,y,viewX,viewY,depth},width,height){
  const midX=width/2,midY=height/2;
  const halfWidth=Math.max(1,midX-56);
  const top=Math.min(135,height*.34),bottom=height-Math.min(85,height*.29);
  const screenX=x*midX,screenY=-y*midY;
  if(depth>.055&&Math.abs(screenX)<=halfWidth&&midY+screenY>=top&&midY+screenY<=bottom)
    return {x:midX+screenX,y:midY+screenY,edge:false,angle:180};

  // Camera-space direction keeps a target behind the camera on the correct
  // side. Perspective division on a point behind us reverses that direction.
  let dx=depth>.055?screenX:viewX*width/height;
  let dy=depth>.055?screenY:-viewY;
  if(Math.hypot(dx,dy)<.045)dy=1;
  const vertical=dy<0?midY-top:bottom-midY;
  const factor=1/Math.max(Math.abs(dx)/halfWidth,Math.abs(dy)/vertical);
  return {x:midX+dx*factor,y:midY+dy*factor,edge:true,
    angle:Math.atan2(dy,dx)*180/Math.PI+90};
}

export function mountHunterWaypoints(world,find){
  const root=find('hunter-waypoints'),stage=find('world');
  const markers=['ash','rusty'].map(id=>{
    const node=find('hunter-'+id);
    return {node,distance:node.querySelector('.hunter-distance'),metres:null};
  });
  world.events.addEventListener('huntframe',()=>{
    const {escape,navigation}=world.current;
    root.hidden=!escape?.active||navigation.isPaused;
    if(root.hidden)return;
    const [x,y,z]=navigation.critterPosition();
    const width=stage.clientWidth,height=stage.clientHeight;
    const waypoints=escape.waypoints();
    const positions=waypoints.map(waypoint=>markerPlacement(world.waypointProjection(waypoint.head),width,height));

    if(positions.every(position=>position.edge)){
      const [first,second]=positions;
      // Leave both labels readable when the hunters share a bearing.
      if(Math.hypot(first.x-second.x,first.y-second.y)<66){
        const side=Math.abs(first.x-second.x)<20&&Math.min(first.x,width-first.x)<60;
        const axis=side?'y':'x',limit=side?height:width;
        const low=side?Math.min(135,height*.34):54;
        const high=limit-(side?Math.min(85,height*.29):54);
        const gap=Math.min(side?36:74,(high-low)/2);
        const middle=Math.min(high-gap/2,Math.max(low+gap/2,(first[axis]+second[axis])/2));
        const order=first[axis]<=second[axis]?1:-1;
        first[axis]=middle-order*gap/2;second[axis]=middle+order*gap/2;
      }
    }
    const closeHeads=positions.every(point=>!point.edge)&&
      Math.hypot(positions[0].x-positions[1].x,positions[0].y-positions[1].y)<52;
    waypoints.forEach(({feet},index)=>{
      const {node,distance}=markers[index],point=positions[index];
      const metres=Math.round(Math.hypot(feet[0]-x,feet[1]-y,feet[2]-z));
      if(markers[index].metres!==metres){
        markers[index].metres=metres;
        distance.textContent=metres+' m';
      }
      node.style.transform='translate3d('+Math.round(point.x)+'px,'+Math.round(point.y)+'px,0)';
      node.style.setProperty('--hunt-angle',Math.round(point.angle)+'deg');
      node.style.setProperty('--hunt-label-offset',closeHeads?(index===0?'-33px':'33px'):'0px');
      node.classList.toggle('on-edge',point.edge);
    });
  });
}
