const smooth=(value,start,end)=>{
  const t=Math.max(0,Math.min(1,(value-start)/(end-start)));
  return t*t*(3-2*t);
};

export function advanceSwimPhase(phase,dt,effort){
  return (phase+dt*(.70+.55*effort))%1;
}

// The power stroke builds speed. The trailing part of the cycle coasts.
export function swimSpeedFactor(phase){
  const thrust=smooth(phase,.11,.36)-smooth(phase,.39,.81);
  return .72+.59*thrust;
}

export function swimPawTarget(phase,effort,rear,side){
  // The forepaws catch slightly apart. The hind paws give a later kick.
  const cycle=(phase+(rear?.73:0)+(side>0?.15:0))%1;
  const sweep=smooth(cycle,.08,.43)-smooth(cycle,.49,.84);
  const pressure=smooth(cycle,.08,.23)-smooth(cycle,.39,.62);
  const recovery=smooth(cycle,.46,.59)-smooth(cycle,.63,.84);
  const reach=.36+.64*effort;
  return {
    z:(rear?.016:-.045)+reach*(rear?-.058+.161*sweep:-.156+.311*sweep),
    drop:(rear?.213:.165)+pressure*(rear?.050:.083)-recovery*(rear?.035:.050),
    flare:side*reach*(rear?.022:.047)*(pressure+.23),
    feather:.48*recovery-.24*pressure,
  };
}
