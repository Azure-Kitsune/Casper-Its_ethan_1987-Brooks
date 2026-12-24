// Batch the wrecks by shape so splintered planks and fittings share draw calls.
function wreckField(world,place,random,collisions){
 const batches=new Map(),pose=new THREE.Object3D(),point=new THREE.Vector3()
 const box=new THREE.BoxGeometry(),post=new THREE.CylinderGeometry(.5,.5,1,10)
 const hoop=new THREE.TorusGeometry(.5,.055,6,20),shell=new THREE.IcosahedronGeometry(.5,0)
 const iron=0x633f30,brass=0xad874e,wood=0x775340
 const obstacles=[],holds=[]
 world.updateWorldMatrix(true,false)
 let base=new THREE.Object3D()
 function part(shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz)
  pose.updateMatrix()
  if(!batches.has(shape))batches.set(shape,[])
  const transform=new THREE.Matrix4().multiplyMatrices(base.matrix,pose.matrix)
  // Leave cloth and loose rigging passable.
  if((shape===box&&color!==0xb3a983)||(shape===post&&color!==0x39372c)){
   collisions.add(new THREE.Matrix4().multiplyMatrices(world.matrixWorld,transform),shape===post)
  }
  batches.get(shape).push([transform,
   new THREE.Color(color).multiplyScalar(.65+random()*.55)])
 }
 function beam(a,b,r,color=wood){
  const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b)
  const mid=start.clone().lerp(end,.5)
  const rot=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(point.set(0,1,0),end.clone().sub(start).normalize()))
  part(post,color,mid.x,mid.y,mid.z,r,start.distanceTo(end),r,rot.x,rot.y,rot.z)
 }
 function hull(x,z,angle,roll,size){
  base.position.set(x,-4.85,z);base.rotation.set(0,angle,roll,"YXZ");base.scale.setScalar(size);base.updateMatrix()
  // Keep treasure on the keel under the open deck, away from the mast.
  const slot=Math.floor(Math.random()*4)
  const position=new THREE.Vector3(0,.51,(slot-1.5)*.9).applyMatrix4(base.matrix)
  holds.push({position,angle})
  part(box,iron,0,.24,0,.44,.47,12)
  for(let j=-5;j<=5;j++){
   const radius=2.45-.055*j*j
   for(const side of [-1,1]){
    const edge=side*radius
    beam([0,.18,j],[edge*.82,1.3,j],.22)
    beam([edge*.82,1.3,j],[edge,2.3+random()*1.35,j],.2)
    if(j===5)continue
    for(let k=0;k<8;k++){
     if(random()<.18||Math.abs(j)<2&&k>2)continue
     const y=.55+.33*k
     part(box,k%3?wood:iron,edge*Math.min(1,.39+y*.23),y,j+.48,.13,.3,1.14,random()*.09,-side*j*.09,-side*.21)
    }
    if(j%2===0&&Math.abs(j)>1)part(hoop,brass,edge,2.6,j+.45,.48,.48,.48,0,Math.PI/2)
    for(let n=0;n<3;n++)part(shell,0x698566,edge*.87,1.32+random(),j,.25,.34,.3)
   }
   if(j<-2||j>2)part(box,wood,0,2.98,j,radius*2,.13,.91,.04*j)
  }
  beam([0,.3,-3],[2.3,8.2,-3],.33)
  beam([-2.1,7,-3],[5.5,5,-3],.19)
  for(const side of [-1,1]){
   beam([2.3,8,-3],[side*2,3,3],.034,0x39372c)
   beam([side*2,3,-3],[side*2,3.9,-3],.09)
  }
  // Frayed sail strips hang from the tilted yard.
  for(let i=0;i<14;i++){
   if(i%5===2)continue
   const length=.4+random()*2.2
   part(box,0xb3a983,-2+i*.55,7-i*.143-length/2,-3.1,.53,length,.032,.14,0,.04)
  }
 }
 hull(-6,-10,-.54,.17,1)
 hull(7,-9,.76,-.31,.84)
 hull(-5,4,1.37,.54,.71)
 if(place===9||place===3)hull(1,-17,1.55,.12,1.16)
 base=new THREE.Object3D()
 for(let i=0;i<68;i++){
  const x=random()*28-14,z=random()*23-17,y=-4.65+random()*.25
  part(box,wood,x,y,z,.18+random()*.32,.15,1+random()*3,.12,random()*Math.PI,.19)
  if(i%5===0){
   part(post,wood,x,y+.43,z,.85,1.16,.85)
   for(const dy of [.06,.73])part(post,iron,x,y+dy,z,.89,.09,.89)
  }
  if(i%6===0){
   part(box,0x957047,x,y+.49,z,1.15,1.12,1.1)
   for(const sign of [-1,1])part(box,iron,x+.39*sign,y+.49,z,.09,1.16,1.15)
  }
 }
 for(const x of [-2.6,4.2]){
  const z=x<0?-5:-12
  part(hoop,iron,x,-2.37,z,.65,.65,.65)
  beam([x,-2.6,z],[x,-4.5,z],.19,iron)
  beam([x-.65,-2.97,z],[x+.65,-2.97,z],.15,iron)
  for(const sign of [-1,1])beam([x,-4.5,z],[x+sign*.91,-3.86,z],.22,iron)
  for(let i=0;i<18;i++)part(hoop,iron,x+i*.15,-2.23-i*.13,z,.23,.34,.23,0,i%2*.95,.7)
 }
 for(const [shape,instances] of batches){
  const mat=new THREE.MeshStandardMaterial({roughness:.91})
  mat.onBeforeCompile=shader=>{
   shader.vertexShader="varying vec3 patina;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\npatina=(instanceMatrix*vec4(position,1.)).xyz;")
   shader.fragmentShader="varying vec3 patina;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
    #include <color_fragment>
    vec3 p=patina;
    float grain=sin(p.y*85.+sin(p.z*5.+p.x)*2.+sin(19.*p.x));
    float algae=smoothstep(.55,1.3,sin(p.x*3.+p.z)+sin(4.*p.y+p.z*2.)+.3*grain);
    diffuseColor.rgb=mix(diffuseColor.rgb*(.91+.09*grain),vec3(.046,.132,.082),algae*.8);
   `)
  }
  const batch=new THREE.InstancedMesh(shape,mat,instances.length)
  instances.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)})
  world.add(batch)
  if(shape===box||shape===post)obstacles.push(batch)
 }
 return {obstacles,holds}
}

// A sphere against each individual plank or post leaves gaps in the hull open.
function wreckCollisions(){
 const solids=[]
 const rocks=[],point=new THREE.Vector3(),tangent=new THREE.Vector3()
 function addRock(obj){
  obj.updateWorldMatrix(true,false)
  const bounds=new THREE.Box3().setFromObject(obj,true)
  const vertices=obj.geometry.attributes.position,faces=[]
  // Cache the actual faces of each rotated, non-indexed reef rock.
  const vertex=i=>new THREE.Vector3().fromBufferAttribute(vertices,i).applyMatrix4(obj.matrixWorld)
  for(let i=0;i<vertices.count;i+=3)faces.push(new THREE.Triangle(vertex(i),vertex(i+1),vertex(i+2)))
  rocks.push({bounds,faces})
 }
 const local=new THREE.Vector3(),nearest=new THREE.Vector3(),last=new THREE.Vector3()
 let highest=-Infinity
 function add(matrix,round){
  const center=new THREE.Vector3().setFromMatrixPosition(matrix)
  const half=new THREE.Vector3().setFromMatrixScale(matrix).multiplyScalar(.5)
  const rotation=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(matrix))
  const reach=half.length()
  highest=Math.max(highest,center.y+reach)
  solids.push({center,half,rotation,inverse:rotation.clone().invert(),reach,round})
 }
 function move(position,velocity,dt,radius,climb=false){
  // Short steps prevent a fast submarine from crossing thin boards.
  const steps=Math.max(1,Math.ceil(velocity.length()*dt/(radius*.45)))
  for(let step=0;step<steps;step++){
   last.copy(position)
   position.addScaledVector(velocity,dt/steps)
   for(let pass=0;pass<5;pass++){
    position.x=THREE.MathUtils.clamp(position.x,-13,13)
    position.z=THREE.MathUtils.clamp(position.z,-18,7)
    position.y=THREE.MathUtils.clamp(position.y,seaFloor+1.35,seaLevel-1.4)
    let touched=false
    for(const {bounds,faces} of rocks){
     if(bounds.distanceToPoint(position)>radius)continue
     let best=radius*radius
     for(const face of faces){
      face.closestPointToPoint(position,point)
      const d=position.distanceToSquared(point)
      if(d<best){best=d;nearest.copy(point)}
     }
     if(best>=radius*radius)continue
     if(best<1e-12||pass===4){
      position.copy(last);velocity.set(0,0,0)
      return
     }
     const normal=local.subVectors(position,nearest).normalize()
     position.copy(nearest).addScaledVector(normal,radius+.0001)
     velocity.addScaledVector(normal,-Math.min(0,velocity.dot(normal)))
     if(climb&&normal.y<.95){
      // Follow the face upward. Beneath a flat shelf head toward open water.
      tangent.set(0,1,0).projectOnPlane(normal)
      if(tangent.lengthSq()<.001)tangent.set(0,0,1).projectOnPlane(normal)
      tangent.normalize()
      velocity.addScaledVector(tangent,Math.max(0,2.5-velocity.dot(tangent)))
     }
     touched=true
    }
    if(position.y>highest+radius){
     if(touched)continue
     break
    }
    for(const part of solids){
     const {center,half,rotation,inverse,reach,round}=part
     if(position.distanceToSquared(center)>(reach+radius)**2)continue
     local.copy(position).sub(center).applyQuaternion(inverse)
     nearest.copy(local)
     nearest.y=THREE.MathUtils.clamp(local.y,-half.y,half.y)
     if(round){
      const scale=half.x/Math.max(half.x,Math.hypot(local.x,local.z))
      nearest.x*=scale;nearest.z*=scale
     }else{
      nearest.x=THREE.MathUtils.clamp(local.x,-half.x,half.x)
      nearest.z=THREE.MathUtils.clamp(local.z,-half.z,half.z)
     }
     const distance=local.sub(nearest).length()
     if(distance>=radius)continue
     // Back out of tight corners instead of pushing through a second wall.
     if(distance<1e-7||pass===4){
      position.copy(last);velocity.set(0,0,0)
      return
     }
     const normal=local.multiplyScalar(1/distance).applyQuaternion(rotation)
     position.addScaledVector(normal,radius-distance+.0001)
     velocity.addScaledVector(normal,-Math.min(0,velocity.dot(normal)))
     touched=true
    }
    if(!touched)break
   }
  }
 }
 return {add,addRock,move}
}
