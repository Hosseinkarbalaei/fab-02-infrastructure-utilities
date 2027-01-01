// Coordinate-space geometry shared by physical movement, navigation, tests.
// Metres are illustrative educational room-scale coordinates, not factory specs.
export const STATIONS=[[-6,-4.8],[0,-4.8],[6,-4.8],[6,4.8],[0,4.8],[-6,4.8]].map(([x,z],i)=>({i,x,z,front:z<0?1:-1}));
export const ROOM={x:9.35,z:7.0};
export const PLAYER_RADIUS=.30;
// Include cabinet width/depth and open-door sweep; keep entire machine inaccessible.
export const COLLIDERS=[...STATIONS.map(s=>({minX:s.x-1.75,maxX:s.x+1.75,minZ:s.z-1.32-(s.front<0?.96:0),maxZ:s.z+1.32+(s.front>0?.96:0),maxY:3.58})),{minX:-3.60,maxX:-2.40,minZ:1.18,maxZ:2.10,maxY:1.45}]; // parked material-transfer trolley
export const approach=i=>({x:STATIONS[i].x,z:STATIONS[i].z+STATIONS[i].front*2.68});
export function clear(x,z,r=PLAYER_RADIUS){return Math.abs(x)<=ROOM.x-r&&Math.abs(z)<=ROOM.z-r&&!COLLIDERS.some(b=>x>b.minX-r&&x<b.maxX+r&&z>b.minZ-r&&z<b.maxZ+r)}
export function move(p,dx,dz,r=PLAYER_RADIUS){let x=p.x,z=p.z;const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.09));for(let i=0;i<n;i++){let a=x+dx/n,b=z+dz/n;if(clear(a,z,r))x=a;if(clear(x,b,r))z=b}return{x,z}}
export function route(p,i){let a=approach(i);const lineClear=(u,v)=>{let n=Math.max(1,Math.ceil(Math.hypot(v.x-u.x,v.z-u.z)/.08));for(let j=0;j<=n;j++){let x=u.x+(v.x-u.x)*j/n,z=u.z+(v.z-u.z)*j/n;if(!clear(x,z))return false}return true};let pts=[p,{x:p.x,z:0},{x:a.x,z:0},a];if(!pts.slice(1).every((v,j)=>lineClear(pts[j],v))){ // Visibility graph around cabinet safety rectangles.
  let nodes=[p,a];for(let b of COLLIDERS)for(let x of[b.minX-PLAYER_RADIUS-.08,b.maxX+PLAYER_RADIUS+.08])for(let z of[b.minZ-PLAYER_RADIUS-.08,b.maxZ+PLAYER_RADIUS+.08])if(clear(x,z))nodes.push({x,z});let D=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),seen=new Set();D[0]=0;while(seen.size<nodes.length){let u=-1;for(let j=0;j<nodes.length;j++)if(!seen.has(j)&&(u<0||D[j]<D[u]))u=j;if(u<0||!Number.isFinite(D[u]))break;if(u===1)break;seen.add(u);for(let v=0;v<nodes.length;v++){if(seen.has(v)||!lineClear(nodes[u],nodes[v]))continue;let d=D[u]+Math.hypot(nodes[u].x-nodes[v].x,nodes[u].z-nodes[v].z);if(d<D[v]){D[v]=d;prev[v]=u}}}if(!Number.isFinite(D[1]))return[];pts=[a];for(let u=prev[1];u>=0;u=prev[u])pts.unshift(nodes[u]);}
 return pts.slice(1).filter((q,j)=>Math.hypot(q.x-pts[j].x,q.z-pts[j].z)>.055)}
export const near=(p,i)=>Math.hypot(p.x-approach(i).x,p.z-approach(i).z)<.78;
export function clearCamera(x,z,y,r=.10){return Math.abs(x)<=ROOM.x-r&&Math.abs(z)<=ROOM.z-r&&!COLLIDERS.some(b=>y<b.maxY+r&&x>b.minX-r&&x<b.maxX+r&&z>b.minZ-r&&z<b.maxZ+r)}
export function cameraPoint(p,target,r=.10){let from={x:p.x,z:p.z};let steps=Math.max(1,Math.ceil(Math.hypot(target.x-from.x,target.z-from.z)/.08));let last={...from,y:target.y};for(let i=1;i<=steps;i++){let q={x:from.x+(target.x-from.x)*i/steps,z:from.z+(target.z-from.z)*i/steps};if(!clearCamera(q.x,q.z,target.y,r))break;last={...q,y:target.y}}return last}
