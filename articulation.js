// jaw rotation in radians, upper lip rise, corner spread, lip protrusion,
// lower lip rise, tongue tip advance and corner rise in millimetres
export const visemes = {
  X:[0,0,0,0,0,0,0], A:[.004,-.75,-.8,.8,.5,0,-.15],
  B:[.038,2.2,2.3,-.5,-.4,0,.7], C:[.094,1.7,2.4,0,0,0,.6],
  D:[.173,2.6,-1,0,0,0,-1.4], E:[.115,1.1,-5,3.8,0,0,-1.1],
  F:[.053,.75,-7,5.6,0,0,-.7], G:[.041,2.1,0,-.6,3,0,.1],
  H:[.088,2,.5,0,0,6,.4], I:[.046,2.6,5,-.8,-.1,0,1.9]
}
export function lips(pose,nodes,rest,move) {
 const [angle,up,width,depth,low,tongue,lift]=pose
 if(nodes.MJaw){nodes.MJaw.quaternion.copy(rest.MJaw.q);nodes.MJaw.rotateZ(angle)}
 move('MUpperLip',up*.001,0,depth*.001)
 // Bottom lip and tongue are children of the jaw. Forward is +X, down is +Y.
 move('MBottomLip',depth*.001-(low>1?.002:0),0,-low*.001)
 move('MTongue',tongue*.001,0,-tongue*.0017)
 for(const [side,d] of [['L',1],['R',-1]]){
   move(side+'Upperlip',up*.00088,d*width*.00065,depth*.00092)
   move(side+'MouthBottom',depth*.0009,d*width*.0006,-low*.00088)
   move(side+'MouthCorner',lift*.001,d*width*.001,depth*.00073)
 }
}
