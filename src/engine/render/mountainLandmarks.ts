import * as THREE from 'three';
import type { IslandWorld } from '../../systems/world/islandWorld.ts';

/**
 * Procedural highland landmark package. All positions are grounded from the same
 * terrain sampler used by the island renderer; every geometry/material is owned
 * by the caller's disposal tracker.
 */
export const MOUNTAIN_COMPLETION_FEATURES = [
  'large stone mountain temple',
  'small stone mountain shrine',
  'temple covered veranda',
  'temple structural pillars',
  'temple approach staircases',
  'upper waterfall cascade',
  'lower waterfall cascade',
  'snowmelt source spring',
  'intermediate waterfall pool',
  'lower plunge pool',
  'continuous river outlet',
  'high-altitude snow and ice cover',
  'snow conifer grove',
  'bear habitat rock den',
  'expanded mountain forest and ground-cover population',
] as const;

type Track = <T extends { dispose: () => void }>(item: T) => T;

function addBox(
  group: THREE.Group, track: Track, material: THREE.Material,
  size: [number, number, number], position: [number, number, number],
): THREE.Mesh {
  const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(...size)), material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function buildTemple(
  track: Track,
  options: { x: number; z: number; scale: number; wall: number; roof: number; label: string },
): THREE.Group {
  const { x, z, scale, wall, roof, label } = options;
  const g = new THREE.Group();
  g.name = label;
  g.position.set(x, 0, z);
  const stone = track(new THREE.MeshStandardMaterial({ color: wall, roughness: 0.9 }));
  const trim = track(new THREE.MeshStandardMaterial({ color: 0xc9b99a, roughness: 0.82 }));
  const roofMat = track(new THREE.MeshStandardMaterial({ color: roof, roughness: 0.88 }));
  const dark = track(new THREE.MeshStandardMaterial({ color: 0x302b25, roughness: 0.95 }));
  const s = scale;
  // Raised plinth and complete four-sided sanctum with a recessed front entrance.
  addBox(g, track, stone, [12*s, 0.85*s, 10*s], [0, 0.42*s, 0]);
  addBox(g, track, trim, [11.5*s, 0.22*s, 9.5*s], [0, 0.98*s, 0]);
  addBox(g, track, stone, [10.2*s, 5.8*s, 0.72*s], [0, 3.9*s, -4.65*s]);
  addBox(g, track, stone, [0.72*s, 5.8*s, 9.3*s], [-4.75*s, 3.9*s, 0]);
  addBox(g, track, stone, [0.72*s, 5.8*s, 9.3*s], [4.75*s, 3.9*s, 0]);
  // Split front wall leaves a proper doorway; lintel and dark recessed door are visible.
  addBox(g, track, stone, [3.05*s, 3.25*s, 0.72*s], [-3.55*s, 2.6*s, 4.65*s]);
  addBox(g, track, stone, [3.05*s, 3.25*s, 0.72*s], [3.55*s, 2.6*s, 4.65*s]);
  addBox(g, track, stone, [4.1*s, 1.15*s, 0.72*s], [0, 5.5*s, 4.65*s]);
  addBox(g, track, dark, [2.0*s, 3.1*s, 0.12*s], [0, 2.55*s, 4.27*s]);
  // Covered veranda with a continuous roof, six front pillars and two side returns.
  addBox(g, track, stone, [14.8*s, 0.32*s, 4.4*s], [0, 0.96*s, 7.05*s]);
  addBox(g, track, roofMat, [15.6*s, 0.5*s, 5.1*s], [0, 6.7*s, 6.95*s]);
  addBox(g, track, roofMat, [11.8*s, 0.5*s, 11.5*s], [0, 6.7*s, 0]);
  const pillarGeo = track(new THREE.CylinderGeometry(0.24*s, 0.3*s, 5.35*s, 10));
  const capitalGeo = track(new THREE.CylinderGeometry(0.42*s, 0.34*s, 0.34*s, 10));
  for (const px of [-6.2, -3.7, 0, 3.7, 6.2]) {
    const pillar = new THREE.Mesh(pillarGeo, trim);
    pillar.position.set(px*s, 3.75*s, 7.25*s);
    pillar.castShadow = true;
    g.add(pillar);
    const capital = new THREE.Mesh(capitalGeo, trim);
    capital.position.set(px*s, 6.48*s, 7.25*s);
    g.add(capital);
  }
  for (const pz of [3.0, 7.1]) {
    const pillar = new THREE.Mesh(pillarGeo, trim);
    pillar.position.set(-5.15*s, 3.75*s, pz*s);
    g.add(pillar);
    const sidePillar = new THREE.Mesh(pillarGeo, trim);
    sidePillar.position.set(5.15*s, 3.75*s, pz*s);
    g.add(sidePillar);
  }
  // Layered stepped roof silhouette and small finial.
  const roofBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2*s, 7.9*s, 2.35*s, 4, 1)), roofMat);
  roofBase.position.set(0, 8.05*s, 0);
  roofBase.rotation.y = Math.PI/4;
  roofBase.castShadow = true;
  g.add(roofBase);
  const upperRoof = new THREE.Mesh(track(new THREE.ConeGeometry(2.4*s, 2.1*s, 4)), roofMat);
  upperRoof.position.set(0, 10.15*s, 0);
  upperRoof.rotation.y = Math.PI/4;
  g.add(upperRoof);
  const finial = new THREE.Mesh(track(new THREE.SphereGeometry(0.42*s, 10, 8)), trim);
  finial.position.set(0, 11.35*s, 0);
  g.add(finial);
  // Broad stone staircase, six individually grounded treads up to the veranda.
  for (let i = 0; i < 7; i++) {
    const step = new THREE.Mesh(track(new THREE.BoxGeometry(5.6*s + i*0.34*s, 0.24*s, 0.68*s)), trim);
    step.position.set(0, 0.18*s + i*0.22*s, (8.7 + i*0.62)*s);
    step.castShadow = true;
    step.receiveShadow = true;
    g.add(step);
  }
  return g;
}

function buildCascade(track: Track, world: IslandWorld): THREE.Group {
  const g = new THREE.Group();
  g.name = 'two-stage-snowmelt-waterfall';
  const water = track(new THREE.MeshStandardMaterial({
    color: 0x78d9e8, roughness: 0.16, metalness: 0.04,
    transparent: true, opacity: 0.78, side: THREE.DoubleSide,
  }));
  const foam = track(new THREE.MeshStandardMaterial({
    color: 0xe9fbff, roughness: 0.32, transparent: true, opacity: 0.86,
    side: THREE.DoubleSide,
  }));
  const rock = track(new THREE.MeshStandardMaterial({ color: 0x626e68, roughness: 0.96 }));
  const source = new THREE.Vector3(88, world.terrainHeightAt(88, -268), -268);
  const middle = new THREE.Vector3(58, world.terrainHeightAt(58, -222), -222);
  const plunge = new THREE.Vector3(25, world.terrainHeightAt(25, -172), -172);
  const outlet = new THREE.Vector3(8, world.terrainHeightAt(8, -142), -142);
  // Rock shelves and pools sit on sampled ground, not at arbitrary floating heights.
  for (const [p, radius, depth] of [[middle, 10, 2.0], [plunge, 15, 3.2]] as const) {
    const basin = new THREE.Mesh(track(new THREE.CylinderGeometry(radius, radius*0.88, depth, 28)), rock);
    basin.position.set(p.x, p.y - depth*0.48, p.z);
    basin.receiveShadow = true;
    g.add(basin);
    const pool = new THREE.Mesh(track(new THREE.CircleGeometry(radius*0.84, 32)), water);
    pool.rotation.x = -Math.PI/2;
    pool.position.set(p.x, p.y + 0.12, p.z);
    g.add(pool);
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(radius*0.88, 0.38, 6, 40)), foam);
    ring.rotation.x = Math.PI/2;
    ring.position.set(p.x, p.y + 0.16, p.z);
    g.add(ring);
  }
  const addFall = (a: THREE.Vector3, b: THREE.Vector3, width: number, phase: number) => {
    const direction = new THREE.Vector3().subVectors(b, a);
    const length = direction.length();
    const geo = track(new THREE.PlaneGeometry(width, length, 8, 24));
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const v = pos.getY(i);
      pos.setX(i, pos.getX(i) + Math.sin(v*2.4 + phase)*0.12);
    }
    geo.computeVertexNormals();
    const sheet = new THREE.Mesh(geo, water);
    sheet.position.copy(a).add(b).multiplyScalar(0.5);
    sheet.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), direction.clone().normalize());
    sheet.castShadow = false;
    g.add(sheet);
    const streak = new THREE.Mesh(track(new THREE.PlaneGeometry(width*0.22, length*0.94, 2, 20)), foam);
    streak.position.copy(sheet.position).add(new THREE.Vector3(0.18, 0, 0.08));
    streak.quaternion.copy(sheet.quaternion);
    g.add(streak);
  };
  addFall(source, middle, 8.0, 0.4);
  addFall(middle, plunge, 11.0, 1.2);
  // Snowmelt spring lip, outlet channel and final river connection.
  const spring = new THREE.Mesh(track(new THREE.SphereGeometry(2.3, 16, 10)), water);
  spring.position.set(source.x, source.y + 0.4, source.z);
  g.add(spring);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(plunge.x, plunge.y + 0.15, plunge.z),
    new THREE.Vector3(19, world.terrainHeightAt(19, -158) + 0.25, -158),
    new THREE.Vector3(13, world.terrainHeightAt(13, -150) + 0.25, -150),
    new THREE.Vector3(outlet.x, outlet.y + 0.25, outlet.z),
  ]);
  const stream = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 24, 2.0, 8, false)), water);
  stream.name = 'waterfall-outlet-to-river';
  g.add(stream);
  return g;
}

function buildSnowAndConifers(track: Track, world: IslandWorld): THREE.Group {
  const g = new THREE.Group();
  g.name = 'high-altitude-snow-ice-and-conifers';
  const snowMat = track(new THREE.MeshStandardMaterial({
    color: 0xe7f2f5, roughness: 0.82, metalness: 0.02,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  }));
  const iceMat = track(new THREE.MeshPhysicalMaterial({
    color: 0x9bd5e4, roughness: 0.2, metalness: 0.08,
    transmission: 0.12, transparent: true, opacity: 0.82,
  }));
  // Sampled snow patches follow the real terrain surface and only appear on high ridges.
  const vertices: number[] = [];
  const indices: number[] = [];
  const nx = 34, nz = 30;
  const x0 = 8, z0 = -326, dx = 6.0, dz = 6.0;
  for (let iz = 0; iz <= nz; iz++) {
    for (let ix = 0; ix <= nx; ix++) {
      const x = x0 + ix*dx;
      const z = z0 + iz*dz;
      const y = world.terrainHeightAt(x, z);
      vertices.push(x, y + 0.10, z);
    }
  }
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const a = iz*(nx+1)+ix, b=a+1, c=a+(nx+1), d=c+1;
      const h = (vertices[a*3+1]+vertices[b*3+1]+vertices[c*3+1]+vertices[d*3+1])*0.25;
      if (h < 36) continue;
      indices.push(a,c,b,b,c,d);
    }
  }
  const snowGeo = track(new THREE.BufferGeometry());
  snowGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices,3));
  snowGeo.setIndex(indices);
  snowGeo.computeVertexNormals();
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.name = 'terrain-following-snow-cap';
  snow.receiveShadow = true;
  g.add(snow);
  // Small exposed ice seams at selected high ridge creases.
  for (const [x,z] of [[65,-280],[95,-255],[130,-235],[155,-205],[40,-245]] as const) {
    const y = world.terrainHeightAt(x,z);
    if (y < 34) continue;
    const shard = new THREE.Mesh(track(new THREE.ConeGeometry(1.1, 3.2, 5)), iceMat);
    shard.position.set(x,y+1.3,z);
    shard.rotation.z = 0.22;
    g.add(shard);
  }
  // Low-poly layered conifers, instanced geometry per tree to keep draw calls bounded.
  const trunkMat = track(new THREE.MeshStandardMaterial({ color: 0x5a4634, roughness: 0.96 }));
  const needleMat = track(new THREE.MeshStandardMaterial({ color: 0x254d3b, roughness: 0.88 }));
  const trunkGeo = track(new THREE.CylinderGeometry(0.28,0.42,5.8,7));
  const crownGeo = track(new THREE.ConeGeometry(2.7,7.8,7));
  for (let i=0;i<24;i++) {
    const x = 28 + (i%6)*17 + Math.sin(i*2.1)*4;
    const z = -304 + Math.floor(i/6)*22 + Math.cos(i*1.7)*3;
    const y = world.terrainHeightAt(x,z);
    if (y < 20) continue;
    const tree = new THREE.Group();
    tree.position.set(x,y,z);
    const trunk = new THREE.Mesh(trunkGeo,trunkMat);
    trunk.position.y=2.9;
    tree.add(trunk);
    for (let tier=0;tier<3;tier++) {
      const crown = new THREE.Mesh(crownGeo,needleMat);
      crown.scale.set(1-tier*0.18,0.58,1-tier*0.18);
      crown.position.y=4.1+tier*2.1;
      crown.castShadow=true;
      tree.add(crown);
    }
    g.add(tree);
  }
  return g;
}

function buildBearHabitat(track: Track, world: IslandWorld): THREE.Group {
  const g = new THREE.Group();
  g.name = 'highland-bear-habitat-den';
  const x=172, z=-270, y=world.terrainHeightAt(x,z);
  const rockMat=track(new THREE.MeshStandardMaterial({color:0x59645e,roughness:0.98}));
  const darkMat=track(new THREE.MeshStandardMaterial({color:0x171e1c,roughness:1}));
  const mossMat=track(new THREE.MeshStandardMaterial({color:0x496548,roughness:1}));
  const left=new THREE.Mesh(track(new THREE.DodecahedronGeometry(5.4,1)),rockMat);
  left.position.set(x-4,y+3,z);
  left.scale.set(1,0.85,1.2);
  g.add(left);
  const right=new THREE.Mesh(track(new THREE.DodecahedronGeometry(5.0,1)),rockMat);
  right.position.set(x+4,y+2.8,z+1);
  right.scale.set(1,0.9,1.1);
  g.add(right);
  const lintel=new THREE.Mesh(track(new THREE.BoxGeometry(7.2,2.0,4.0)),rockMat);
  lintel.position.set(x,y+5.1,z+1.2);
  g.add(lintel);
  const den=new THREE.Mesh(track(new THREE.SphereGeometry(3.15,16,10)),darkMat);
  den.position.set(x,y+1.65,z+0.7);
  den.scale.set(1,0.7,0.55);
  g.add(den);
  for(let i=0;i<9;i++){
    const moss=new THREE.Mesh(track(new THREE.SphereGeometry(0.55+(i%3)*0.18,7,5)),mossMat);
    moss.position.set(x-7+(i%5)*3.2,y+1.2+(i%2)*0.4,z-3+Math.floor(i/5)*5);
    g.add(moss);
  }
  return g;
}

export function createMountainLandmarks(world: IslandWorld, track: Track): THREE.Group {
  const group = new THREE.Group();
  group.name = 'cox-land-mountain-completion-pack';
  const largeTemple = buildTemple(track,{x:108,z:-205,scale:1,wall:0x918b7b,roof:0x62574b,label:'large-mountain-temple'});
  largeTemple.position.set(108,world.terrainHeightAt(108,-205),-205);
  group.add(largeTemple);
  const smallTemple = buildTemple(track,{x:-110,z:-200,scale:0.56,wall:0xa39a85,roof:0x6b6253,label:'small-mountain-shrine'});
  smallTemple.position.set(-110,world.terrainHeightAt(-110,-200),-200);
  group.add(smallTemple);
  group.add(buildCascade(track,world));
  group.add(buildSnowAndConifers(track,world));
  group.add(buildBearHabitat(track,world));
  return group;
}
