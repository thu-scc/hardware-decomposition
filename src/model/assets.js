const Sc = new Map(),
  Vr = new Map(),
  Ec = new Map();
function kt(n, t = 0.35, e = 0.5) {
  const i = `${typeof n}:${n}:${t}:${e}`;
  let s = Sc.get(i);
  return (
    s || ((s = new Ri({ color: n, metalness: t, roughness: e })), Sc.set(i, s)),
    s
  );
}
function Xe(n, t = 0, e = 0, i = 0) {
  const s = new Oe();
  return (s.position.set(t, e, i), n.add(s), s);
}
function sl(n, t, e, i, s, r) {
  const o = new Kt(t, typeof e == "object" ? e : kt(e));
  return (o.position.set(i, s, r), n.add(o), o);
}
function C(n, t, e, i, s, r, o, a, c = 0) {
  const l = `box:${r}:${o}:${a}:${c}`;
  let h = Vr.get(l);
  return (
    h ||
      ((h = c > 0 ? i_(new il(r, o, a, 1, c)) : new Ni(r, o, a)), Vr.set(l, h)),
    sl(n, h, t, e, i, s)
  );
}
function yt(n, t, e, i, s, r, o, a = "y", c = 16) {
  const l = `cyl:${r}:${o}:${c}`;
  let h = Vr.get(l);
  h || ((h = new ja(r, r, o, c)), Vr.set(l, h));
  const u = sl(n, h, t, e, i, s);
  return (
    a === "x" && (u.rotation.z = -Math.PI / 2),
    a === "z" && (u.rotation.x = Math.PI / 2),
    u
  );
}
function Nn(n, t, e, i, s, r, o, a, c = "front", l) {
  const h = Math.min(2048, Math.ceil((96 * o) / a)),
    u = JSON.stringify([t, e, h, l]);
  let p = Ec.get(u);
  if (!p) {
    const g = document.createElement("canvas");
    ((g.width = h), (g.height = 96));
    const _ = g.getContext("2d");
    (l && ((_.fillStyle = l), _.fillRect(0, 0, h, g.height)),
      (_.font = "bold 80px sans-serif"),
      (_.fillStyle = e),
      (_.textAlign = "center"));
    const m = _.measureText(t),
      f =
        (g.height + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    _.fillText(t, h / 2, f, h * 0.96);
    const S = new _s(g);
    ((S.colorSpace = be),
      (S.anisotropy = 4),
      (p = new Ui({
        map: S,
        transparent: !0,
        depthWrite: !1,
        toneMapped: !1,
        polygonOffset: !0,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })),
      Ec.set(u, p));
  }
  const d = sl(n, new gn(o, a), p, i, s, r);
  return (
    c === "top" && (d.rotation.x = -Math.PI / 2),
    c === "rear" && (d.rotation.y = Math.PI),
    c === "left" && (d.rotation.y = -Math.PI / 2),
    c === "right" && (d.rotation.y = Math.PI / 2),
    d
  );
}
function Fo(n) {
  const t = new Map(),
    e = new Map();
  function i(o, a, terminal) {
    for (let c = o.children.length - 1; c >= 0; --c) {
      const l = o.children[c];
      if (l.userData.joint) { Fo(l); continue; }
      if (!l.visible) continue;
      l.matrixAutoUpdate && l.updateMatrix();
      const h = new ae().multiplyMatrices(a, l.matrix);
      const key = l.userData.terminal ?? terminal;
      if ((l.children.length && i(l, h, key), l.children.length)) continue;
      if (l instanceof Oe) {
        o.remove(l);
        continue;
      }
      if (!(l instanceof Kt) || l.type !== "Mesh" || l instanceof cf) continue;
      const { geometry: u, material: p } = l;
      if (
        Array.isArray(p) ||
        p.transparent ||
        !p.visible ||
        p.vertexColors ||
        !u.attributes.normal ||
        u.drawRange.start !== 0 ||
        u.drawRange.count !== 1 / 0 ||
        Object.keys(u.attributes).some(
          (f) => !["position", "normal", "uv"].includes(f),
        )
      )
        continue;
      let d = e.get(p);
      if (!d) {
        if (
          ((d = { key: p.uuid }),
          p instanceof Ri &&
            p.constructor === Ri &&
            !p.clippingPlanes &&
            p.onBeforeCompile === gs.prototype.onBeforeCompile &&
            !Object.values(p).some((f) => f instanceof De))
        ) {
          const { uuid: f, color: S, name: E, ...v } = p.toJSON();
          d = { key: JSON.stringify(v), color: p.color };
        }
        e.set(p, d);
      }
      const { color: g } = d,
        _ = `${d.key}:${l.castShadow}:${l.receiveShadow}:${l.layers.mask}:${l.renderOrder}`;
      let m = t.get(_);
      if (!m) {
        let f = p;
        if (g && p instanceof Ri) {
          const S = p.clone();
          (S.color.set(16777215), (S.vertexColors = !0), (f = S));
        }
        ((m = { source: l, material: f, parts: [], vertices: 0, indices: 0 }),
          t.set(_, m));
      }
      (m.parts.push({ geometry: u, matrix: h, color: g, key }),
        (m.vertices += u.attributes.position.count),
        (m.indices += u.index?.count ?? u.attributes.position.count),
        o.remove(l));
    }
  }
  i(n, new ae());
  const s = new I(),
    r = new Xt();
  for (const {
    source: o,
    material: a,
    parts: c,
    vertices: l,
    indices: h,
  } of t.values()) {
    const u = new Float32Array(l * 3),
      p = new Float32Array(l * 3),
      d = a.vertexColors ? new Float32Array(l * 3) : null,
      g = d ? null : new Float32Array(l * 2),
      _ = l > 65535 ? new Uint32Array(h) : new Uint16Array(h);
    // Keep each source mesh's bounds so picking can skip unrelated triangles.
    const ranges = c.length > 1 && h > 1500 ? [] : null;
    let m = 0,
      f = 0;
    // Retain the mating half for exact picking after geometry batching.
    // Adjacent faces of one fitting share a single index interval.
    const terminals=[];
    for (const { geometry: v, matrix: T, color: A, key } of c) {
      const { position: w, normal: P, uv: y } = v.attributes;
      r.getNormalMatrix(T);
      for (let z = 0; z < w.count; ++z) {
        const V = m + z;
        (s
          .fromBufferAttribute(w, z)
          .applyMatrix4(T)
          .toArray(u, V * 3),
          s
            .fromBufferAttribute(P, z)
            .applyNormalMatrix(r)
            .toArray(p, V * 3),
          A && d && A.toArray(d, V * 3),
          y && g && ((g[V * 2] = y.getX(z)), (g[V * 2 + 1] = y.getY(z))));
      }
      const M = v.index,
        L = M?.count ?? w.count,
        U = T.determinant() < 0;
      if (key) {
        const last=terminals.at(-1);
        if(last?.key===key&&last.end===f)last.end+=L;
        else terminals.push({start:f,end:f+L,key});
      }
      if (ranges) {
        const {tubularSegments:len,radialSegments:rings}=v.parameters??{};
        // Use short spans for the curved looms: a single bound over both
        // ends encompasses large empty regions of the chassis.
        if(len>=15 && rings && L===len*rings*6){
         for(let k=0;k<len;k+=7){
          const q=Math.min(k+7,len);
          const box=new ln().setFromArray(u.subarray((m+k*(rings+1))*3,(m+(q+1)*(rings+1))*3));
          ranges.push({box,start:f+k*rings*6,count:(q-k)*rings*6});
         }
        }else{
         const box = new ln().setFromArray(u.subarray(m * 3, (m + w.count) * 3));
         ranges.push({ box, start: f, count: L });
        }
      }
      for (let z = 0; z < L; z += 3) {
        _[f++] = m + (M ? M.getX(z) : z);
        const V = m + (M ? M.getX(z + 1) : z + 1),
          k = m + (M ? M.getX(z + 2) : z + 2);
        ((_[f++] = U ? k : V), (_[f++] = U ? V : k));
      }
      m += w.count;
    }
    const S = new Ye();
    (S.setAttribute("position", new Fe(u, 3)),
      S.setAttribute("normal", new Fe(p, 3)),
      d && S.setAttribute("color", new Fe(d, 3)),
      g && S.setAttribute("uv", new Fe(g, 2)),
      S.setIndex(new Fe(_, 1)));
    const E = new Kt(S, a);
    if (ranges) E.userData.pickRanges = ranges;
    if (terminals.length) E.userData.terminals = terminals;
    ((E.castShadow = o.castShadow),
      (E.receiveShadow = o.receiveShadow),
      (E.layers.mask = o.layers.mask),
      (E.renderOrder = o.renderOrder),
      n.add(E));
  }
}
const an = kt(10792886, 0.59, 0.34),
  Ln = kt(13752539, 0.59, 0.34),
  Ce = kt(7898251, 0.59, 0.34),
  wr = kt(14319696, 0.59, 0.34),
  Ns = kt(13083227, 0.59, 0.34),
  In = kt(1580322, 0.14, 0.54),
  Pe = kt(3159870, 0.14, 0.54),
  Ae = kt(593169, 0.14, 0.54),
  Gr = kt(15000271, 0.14, 0.54),
  xe = [-1, 1],
  gh = [-155, -52, 52, 155];
function Ks(n, t, e, i) {
  const s = document.createElement("canvas");
  ((s.width = n * e), (s.height = t * e));
  const r = s.getContext("2d");
  (r.scale(e, e), i(r));
  const o = new _s(s);
  return (
    (o.colorSpace = be),
    (o.anisotropy = 4),
    new Ri({
      map: o,
      metalness: 0.13,
      roughness: 0.55,
      polygonOffset: !0,
      polygonOffsetUnits: -2,
      polygonOffsetFactor: -1,
    })
  );
}
function qs(n, t, e, i, s, r, o) {
  const a = new Kt(new gn(r, o), t);
  return ((a.rotation.x = -Math.PI / 2), a.position.set(e, i, s), n.add(a), a);
}
function La(n, t, e, i) {
  const s = new Qa(i.map(([r, o, a]) => new I(r, o, a)));
  n.add(new Kt(new Zr(s, i.length * 2, e, 7, !1), t));
}
function ds(n, t, e, i, s, r = "cross") {
  (yt(n, Ce, t, e - 0.5, i, s * 1.24, 0.8, "y", 12),
    yt(n, Ln, t, e, i, s, 0.85, "y", 12));
  const o = r === "torx" ? 3 : 2;
  for (let a = 0; a < o; a++)
    C(n, Pe, t, e + 0.44, i, 1.38 * s, 0.09, 0.31 * s).rotation.y =
      0.4 + (a * Math.PI) / o;
}
function u_() {
  const n = [],
    t = [];
  for (let i = 0; i <= 8; i++) {
    const s = i / 8;
    for (let r = 0; r <= 4; r++) {
      const o = r / 4 - 0.5,
        a = 14.5 + s * (27 - 2.4 * (2 * o) ** 6),
        c = 0.54 * s * s - 0.14 * s + o * (0.74 - 0.19 * s),
        l = 2.5 + (20 - 6 * s) * o - 7 * o * o + s;
      if ((n.push(a * Math.cos(c), a * Math.sin(c), l), i < 8 && r < 4)) {
        const h = i * 5 + r;
        t.push(h, h + 5, h + 1, h + 1, h + 5, h + 6);
      }
    }
  }
  const e = new Ye();
  return (
    e.setAttribute("position", new he(n, 3)),
    e.setIndex(t),
    e.computeVertexNormals(),
    e
  );
}
function f_() {
  const n = new Oe(),
    t = new Zs();
  t.moveTo(-47, -42);
  for (const [h, u] of [
    [-42, -47],
    [42, -47],
    [47, -42],
    [47, 42],
    [42, 47],
    [-42, 47],
    [-47, 42],
  ])
    t.lineTo(h, u);
  t.closePath();
  const e = new Gs();
  (e.absarc(0, 0, 43.5, 0, 2 * Math.PI, !0), t.holes.push(e));
  const i = new vs(t, { depth: 4, bevelEnabled: !1, curveSegments: 24 }),
    s = [
      [45.7, -21],
      [45.7, 21],
      [44, 23.7],
      [42.5, 20],
      [42.5, -20],
      [44, -23.7],
      [45.7, -21],
    ],
    r = new Kt(
      new $r(
        s.map(([h, u]) => new it(h, u)),
        48,
      ),
      Pe,
    );
  ((r.rotation.x = Math.PI / 2), n.add(r));
  for (const h of xe) {
    const u = new Kt(i, In);
    ((u.position.z = h * 22.5 - 2), n.add(u));
    for (const p of xe) {
      const d = h * 40,
        g = p * 40;
      (C(n, In, d, g, 0, 9.8, 9.8, 42),
        yt(n, Ae, d, g, 24.5, 4.4, 0.4, "z", 12),
        yt(n, Ce, d, g, 24.79, 3.1, 0.6, "z", 10),
        yt(n, Ae, d, g, 25.14, 1.7, 0.25, "z", 6),
        yt(n, Ae, d, g, -24.55, 3.65, 0.5, "z", 10));
    }
  }
  const o = u_(),
    a = kt(3751750, 0.14, 0.54).clone();
  a.side = wn;
  for (let h = 0; h < 9; h++) {
    const u = new Kt(o, a);
    ((u.rotation.z = (h * Math.PI * 2) / 9), n.add(u));
  }
  (yt(n, In, 0, 0, -1.7, 17.4, 37, "z", 28),
    yt(n, Pe, 0, 0, 17.6, 16.3, 1.8, "z", 28),
    yt(n, Ae, 0, 0, -20.5, 15.9, 2.8, "z", 28));
  const c = Ks(30, 30, 8, (h) => {
      ((h.fillStyle = "#171b21"),
        h.fillRect(0, 0, 30, 30),
        (h.strokeStyle = "#9baab1"),
        (h.lineWidth = 0.55),
        h.beginPath(),
        h.arc(15, 15, 14.2, 0, 2 * Math.PI),
        h.stroke(),
        (h.fillStyle = "#e8ecef"),
        (h.font = "bold 2.7px sans-serif"),
        (h.textAlign = "center"),
        h.fillText("SUPERMICRO", 15, 12),
        (h.fillStyle = "#b13737"),
        h.fillRect(5.5, 13.5, 19, 0.65),
        (h.fillStyle = "#cdd4d7"),
        (h.font = "2px monospace"),
        h.fillText("DC BRUSHLESS", 15, 17.5),
        h.fillText("12V  PWM", 15, 21));
    }),
    l = new Kt(new Za(15, 28), c);
  ((l.position.z = 18.57), n.add(l));
  for (let h = 0; h < 4; h++) {
    const u = (h * Math.PI) / 2 + Math.PI / 4,
      p = Math.cos(u),
      d = Math.sin(u);
    ((C(n, Pe, 29 * p, 29 * d, -19, 34, 4.6, 3.8).rotation.z = u + 0.27),
      (C(n, Ce, 35.5 * p, 35.5 * d, 22.2, 34, 1.65, 1.6).rotation.z = u));
  }
  for (const h of [20, 28, 36]) {
    const u = new Kt(new js(h, 0.66, 4, 40), Ce);
    ((u.position.z = 23.35), n.add(u));
  }
  return n;
}
function d_(n) {
  // Replace the CPU cooler's trim on this clone with the Delta cartridge.
  n.clear();
  const resin=kt(0xe2cfa5,.09,.51), shell=kt(0x292a2c,.14,.54),
    blade=kt(0x26292e,.14,.54).clone(),tau=2*Math.PI;
  blade.side=wn;
  const rim=[[-25,-45],[-35,-41],[-42,-33],[-45,-24],[-45,25],[-41,35],[-33,42],[-24,45],[25,45],[35,41],[42,33],[45,24],[45,-25],[41,-35],[33,-42],[24,-45]];
  function flange(mat,z,depth,guard){
    const shape=new Zs(),hole=new Gs();
    const R=guard?47.8:46, c=guard?1.5:2.6;
    shape.moveTo(-R+c,-R);
    for(const [x,y] of [[R-c,-R],[R,-R+c],[R,R-c],[R-c,R],[-R+c,R],[-R,R-c],[-R,-R+c]])shape.lineTo(x,y);
    shape.closePath();
    if(guard){
      hole.moveTo(...rim[0]);for(const p of rim.slice(1))hole.lineTo(...p);
      hole.closePath();
    }else hole.absarc(0,0,43.8,0,tau,true);
    if(z<0){
      const port=new Gs();
      port.moveTo(-43.4,-37.28);port.lineTo(-37.7,-37.28);port.lineTo(-37.7,-27.55);port.lineTo(-43.4,-27.55);port.closePath();
      shape.holes.push(port);
    }
    if(z===-19){
      // Two recessed webs per corner, except for the wire exit.
      for(const sx of xe)for(const sy of xe)for(const swap of [0,1]){
        if(sx<0&&sy<0&&swap)continue;
        const pocket=new Gs();
        const outline=[[20.8,44.65],[37.37,44.65],[37.02,41.35],[37.47,39.64],[35.17,37.35],[32.28,39.46],[27.19,42.15]];
        for(const [j,[x,y]] of outline.entries())pocket[j?'lineTo':'moveTo'](sx*(swap?y:x),sy*(swap?x:y));
        pocket.closePath();shape.holes.push(pocket);
      }
    }
    shape.holes.push(hole);
    for(const x of xe)for(const y of xe){
      const bore=new Gs();bore.absarc(x*41.25,y*41.25,2.25,0,tau,true);shape.holes.push(bore);
    }
    sl(n,new vs(shape,{depth,bevelEnabled:false,curveSegments:16}),mat,0,0,z);
  }
  flange(shell,-19,2.25,false);flange(In,-16.75,1.35,false);flange(shell,15.4,3.6,false);flange(resin,19,2.45,true);
  const duct=[[45.8,-16],[45.8,16],[44,18.6],[42.72,14],[42.72,-14],[44,-18.6],[45.8,-16]];
  sl(n,new $r(duct.map(v=>new it(...v)),64),shell,0,0,0).rotation.x=Math.PI/2;
  // Five independent, pitched blades. The CPU coolers keep their own impeller.
  const pos=[],indices=[];
  for(let i=0;i<=8;i++)for(let k=0;k<=6;k++){
    const s=i/8,q=k/6-.5,r=22.45+s*(19.51-1.82*(2*q)**6),
      a=.21*s*s-.05*s+q*(.95-.18*s),z=.95+q*(24.6-6.9*s)-9*q*q+1.3*s;
    pos.push(r*Math.cos(a),r*Math.sin(a),z);
    if(i<8&&k<6){const j=i*7+k;indices.push(j,j+7,j+1,j+1,j+7,j+8)}
  }
  const rotor=new Ye();
  rotor.setAttribute('position',new he(pos,3));rotor.setIndex(indices);rotor.computeVertexNormals();
  for(let j=0;j<5;j++)sl(n,rotor,blade,0,0,0).rotation.z=j*tau/5+.13;
  yt(n,In,0,0,-.69,22.8,27.98,'z',48);
  yt(n,shell,0,0,-16.85,23.83,3.95,'z',48);
  // The ventilated face is a pierced ring, with a recessed bearing cup below it.
  const face=new Zs();
  for(let j=0;j<48;j++)face[j?'lineTo':'moveTo'](22.8*Math.cos(j*tau/48),22.8*Math.sin(j*tau/48));
  face.closePath();
  for(let j=-1;j<15;j++){
    const cut=new Gs();
    if(j<0){
      for(let i=0;i<40;i++)cut[i?'lineTo':'moveTo'](10.64*Math.cos(i*tau/40),-10.64*Math.sin(i*tau/40));
      cut.closePath();
    }else cut.absarc(18.55*Math.cos(j*tau/15),18.55*Math.sin(j*tau/15),1.45,0,tau,true);
    face.holes.push(cut);
  }
  sl(n,new vs(face,{depth:1.52,bevelEnabled:false,curveSegments:6}),kt(0x42464a,.14,.54),0,0,14.47);
  yt(n,Ae,0,0,13.87,22.05,1.17,'z',40);
  yt(n,Pe,0,0,14.62,6.21,.8,'z',32);
  yt(n,shell,0,0,15.43,3.58,1.28,'z',24);
  yt(n,Ce,0,0,16.16,1.53,1.23,'z',20);
  yt(n,Ln,0,0,16.79,1.06,.12,'z',16);
  // On the intake, seven long ribs sweep clockwise. Six shorter ribs protect
  // the accessible half above the horizontal centreline. Clip to the actual rim.
  function vane(z,depth,mat,ri,ro,angle,bend,w,steps){
    const path=new Zs();
    for(let side=0;side<2;side++)for(let k=0;k<=steps;k++){
      const f=side?1-k/steps:k/steps,r=ri+(ro-ri)*f,
        a=angle+bend(f,r)+(side-.5)*w/r;
      path[side||k?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a));
    }
    path.closePath();
    return sl(n,new vs(path,{depth,bevelEnabled:false}),mat,0,0,z);
  }
  for(const r of [11.68,32.42]){
    const ring=new Zs(),opening=new Gs();
    ring.absarc(0,0,r+1.1,0,tau,false);opening.absarc(0,0,r-1.1,0,tau,true);ring.holes.push(opening);
    sl(n,new vs(ring,{depth:2.3,bevelEnabled:false,curveSegments:30}),resin,0,0,19.07);
  }
  for(let j=0;j<13;j++){
    const full=j<7,ri=full?11.4:32.2,angle=(full?-65.4+j*360/7:[44,59.6,96.1,113,147.3,164.2][j-7])*tau/360,
      bend=(_,r)=>full?-.005*(r-ri)-.000247*(r-ri)**2:-.012*(r-ri)-.0002*(r-ri)**2;
    let ro=44;
    for(;ro<55;ro+=.15){
      const a=angle+bend(1,ro),x=ro*Math.cos(a),y=ro*Math.sin(a);
      if(rim.some(([u,v],i)=>{
        const [p,q]=rim[(i+1)%rim.length];
        return (p-u)*(y-v)-(q-v)*(x-u)>.67*Math.hypot(p-u,q-v);
      }))break;
    }
    vane(19.08,2.26,resin,ri,ro,angle,bend,full?2.08:1.92,full?14:7);
  }
  // The narrow black exhaust stators are fixed to the motor support.
  const stator=vane(-18.85,4.29,shell,23.45,44.28,.47,f=>-.59*(1-(1-f)**1.55),1.1,10);
  for(let j=1;j<9;j++)sl(n,stator.geometry,shell,0,0,-18.85).rotation.z=j*tau/9;
  const head=new Zs(),recess=new Gs();
  head.absarc(0,0,3.13,0,tau,false);
  recess.moveTo(-.45,-1.99);
  for(const [x,y] of [[.45,-1.99],[.54,-.67],[.82,-.49],[1.99,-.45],[1.99,.45],[.67,.54],[.49,.82],[.45,1.99],[-.45,1.99],[-.54,.67],[-.82,.49],[-1.99,.45],[-1.99,-.45],[-.67,-.54],[-.49,-.82]])recess.lineTo(x,y);
  recess.closePath();head.holes.push(recess);
  const screwFace=new vs(head,{depth:.75,bevelEnabled:false,curveSegments:9});
  for(const side of xe){
    C(n,shell,0,side*45,0,32,2,31.2);
    const slit=side<0?10.25:13.1;
    netSheet(n,resin,side*46.9,0,0,[
      [-19,-41.5],[-17.65,-44.6],[-15.8,-45.9],[-6.8,-45.9],[-6.8,-44.3],[6.8,-44.3],
      [6.8,-45.9],[19.1,-45.9],[19.1,45.38],[slit+3.4,45.38],[slit+.75,44.1],[slit,42.4],
      [slit,21.2],[-13.77,21.2],[-16.98,20.46],[-19,18.4]
    ],[],[],1.84,'x');
    for(const y of xe){
      // Corner webs stop against the outside of the cylindrical duct.
      C(n,shell,side*34.5,y*38.22,0,1.65,15.06,31.1);
      const web=[[15.35,45.77],[34.5,45.77],[34.5,30.86],[31,33.4],[26,37.35],[21,40.4],[15.35,42.88]];
      for(const z of [0,7.65])netSheet(n,shell,0,0,z,web.map(([x,h])=>[x*side,h*y]),[],[],1.65);
      const x=side*41.25,h=y*41.25;
      yt(n,Ce,x,h,17.64,2.22,7.9,'z',12);
      yt(n,Ce,x,h,21.69,3.28,.49,'z',20);
      yt(n,In,x,h,21.95,2.32,.085,'z',12);
      sl(n,screwFace,kt(0xe3d5b7,.59,.34),x,h,21.97).rotation.z=side*.35+y*.49;
    }
  }
  const label=Ks(40,40,14,g=>{
    g.fillStyle='#ebe9df';g.fillRect(0,0,40,40);g.fillStyle='#222325';g.textAlign='center';
    const text=(s,x,y,size,bold=false)=>{g.font=(bold?'bold ':'')+size+'px Arial,sans-serif';g.fillText(s,x,y)};
    g.beginPath();g.moveTo(20,1.63);g.lineTo(24.36,8.16);g.lineTo(15.64,8.16);g.closePath();g.fill();
    g.strokeStyle=g.fillStyle='#ebe9df';g.lineWidth=.33;
    g.beginPath();g.ellipse(20,6.1,1.95,1.13,-.69,0,tau);g.stroke();
    g.beginPath();g.arc(20.92,6.64,.95,0,tau);g.fill();g.fillStyle='#222325';
    text('PAT.',12.82,7.62,1.67);text('DC   BRUSHLESS',20,10.5,2.29);
    text('MODEL',8.62,12.96,1.63);text('PFR0912XHE',23.27,13.47,2.93);
    text('DC12V  3.60A   W2T',23.38,16.19,2.25);
    text('(RATED CURRENT:4.50A)',23.52,18.71,1.85);
    for(let x=0;x<16;x++)for(let y=0;y<16;y++)if(x===0||y===15||(x*41+y*83+x*y)%7<3)g.fillRect(4.68+x*.352,19.57+y*.352,.36,.36);
    text('CE',15.28,24.82,5.63,true);text('c',19.86,24.87,2.76,true);
    g.save();g.translate(23.2,24.86);g.scale(-1,1);text('R',.49,0,5.63,true);g.restore();
    text('U',25.99,24.86,5.57,true);text('US',29.03,24.87,1.48,true);text('EP',29.02,21.58,1.36);
    text('△',32.94,24.72,4.93,true);
    function arc(s,r,span){
      for(let j=0;j<s.length;j++){
        const a=span*(.5-j/(s.length-1));
        g.save();g.translate(20-r*Math.sin(a),20+r*Math.cos(a));g.rotate(a);text(s[j],0,0,1.85);g.restore();
      }
    }
    arc('DELTA ELECTRONICS, INC.',15.62,1.8);arc('MADE  IN  CHINA',18.27,1.02);
  });
  sl(n,new Za(20.54,48),label,0,0,-18.91).rotation.y=Math.PI;
  // Bottom barcode and the mould marks share one atlas for all eight units.
  const sticker=Ks(58,46,12,g=>{
    g.fillStyle='#e6e4dd';g.beginPath();g.roundRect(0,0,32,10,.85);g.fill();
    g.fillStyle='#191a1b';g.textAlign='center';
    g.font='bold 3px sans-serif';g.fillText('FAN-0199L4-1',16,3.28);
    for(let j=0;j<83;j++)g.fillRect(1.6+j*.347,3.83,[.27,.11,.17,.13,.23,.11,.12][(j*17+j*j)%7],3.28);
    g.font='bold 2.1px monospace';g.fillText('672042424344',16,9.15);
    // The connector-side ABS carrier carries the tool ID and four date wheels.
    for(const [color,offset] of [['#f8e9c5',-.095],['#af9e79',.09]]){
      g.save();g.translate(0,12+offset);g.fillStyle=g.strokeStyle=color;g.lineWidth=.17;
      g.font='bold 3.84px sans-serif';g.fillText('ABS',14,12.37);
      g.font='bold 7px sans-serif';g.fillText('♻',14,8.45);
      g.beginPath();g.roundRect(7.1,1.5,13.8,12.35,1.68);g.stroke();
      g.font='1.55px sans-serif';g.fillText('YEAR           MONTH                DAY',17.6,16.6);
      for(const x of [6.4,14.6,22.8,31]){
        g.beginPath();g.arc(x,20.58,2.78,0,tau);g.stroke();
        g.save();g.translate(x,20.58);
        for(let k=0;k<12;k++){g.fillRect(-.066,-2.52,.132,.52);g.rotate(tau/12)}
        g.restore();
      }
      g.strokeRect(1.65,25.51,50.55,5.25);
      g.font='3.69px monospace';g.fillText('05-SC41808XX00T10101',26.92,29.37);
      g.restore();
    }
  });
  sticker.alphaTest=.33;
  function mark(w,h,x,y,z,u,v){
    const geo=new gn(w,h),uv=geo.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setXY(j,(u+w*uv.getX(j))/58,1-(v+h*(1-uv.getY(j)))/46);
    return sl(n,geo,sticker,x,y,z);
  }
  mark(32,10,0,-46.05,0,0,0).rotation.set(Math.PI/2,Math.PI/2,0,'YXZ');
  mark(58,34,-47.85,-10.9,0,0,12).rotation.set(0,-Math.PI/2,Math.PI/2,'YXZ');
  // The motor-side housing is a grey four-pocket socket in the ivory carrier.
  // The exhaust-side lead pair crosses behind the clamp, inside the corner rib.
  const carrier=Xe(n,-40.3,0,0);
  // A U-shaped return leaves the side of the plug and both mounting ears visible.
  netSheet(carrier,resin,0,-43.94,0,[
    [-5.85,-13.75],[3.7,-13.75],[5.35,-12.1],[5.35,12.1],[3.7,13.75],[-5.85,13.75],
    [-5.85,12.02],[2.98,12.02],[3.69,11.3],[3.69,6.96],[-3.83,6.96],[-3.83,5.87],
    [3.22,5.87],[3.22,-5.87],[-3.83,-5.87],[-3.83,-6.96],[3.69,-6.96],[3.69,-11.3],
    [2.98,-12.02],[-5.85,-12.02]
  ],[],[],4.42,'y');
  const sockets=Array.from({length:4},(_,j)=>[0,(j-1.5)*2.5,1.64,1.66]);
  netSheet(carrier,0x999d98,0,-47.28,0,[[-2.94,-5.43],[2.94,-5.43],[2.94,5.43],[-2.94,5.43]],sockets,[],10.96,'y');
  for(const [x,z] of sockets){
    C(carrier,Ae,0,-44.62,z,1.64,5.58,1.66);
    for(const d of xe)C(carrier,0xc5b487,d*.425,-49.84,z,.19,4.83,1.07);
    C(carrier,0x646760,-2.95,-49.35,z,.05,2.82,1.18);
    C(carrier,Ce,-2.989,-49.95,z,.055,1.16,.82);
  }
  for(const d of xe)C(carrier,0x92968f,0,-43.16,d*5.52,5.77,2.83,.64);
  C(n,shell,-13.1,-16.4,-19.21,7.76,2.03,1.22,.24).rotation.z=-.789;
  for(const [j,key] of [3,0,1,2].entries()){
    const a=j-1.5,y=-32.64+1.83*a,exit=(key-1.5)*2.5;
    const path=[[-13.1-1.15*a,-16.4+1.19*a,-19.74],[-17.2-1.25*a,-22.65+1.3*a,-20.49],
      [-27-.88*a,-29+1.68*a,-20.58],[-34.45,-32.05+1.83*a,-20.58],[-38.05,y,-20.47],[-40.3,y,-18.4],[-40.3,y,-15.55]];
    if(j===0)path.push([-42.89,-35,-12],[-43.13,-34.32,-6],[-43.06,-34.44,.4],[-42.27,-35.64,2.99],[-40.56,-38.53,exit]);
    else{
      const r=6.2+key*2.5;
      for(let k=0;k<=5;k++){
        const angle=Math.PI*k/10;
        path.push([-40.3,-38.7+r*Math.cos(angle),-9.95+r*Math.sin(angle)]);
      }
    }
    path.push([-40.3,-40.1,exit],[-40.3,-41.98,exit]);
    tube(n,path,trayColors[key],.70,42);
  }
  C(n,shell,-35.4,-32.23,-21.99,2.25,9.6,1.07,.25).rotation.z=.11;
  for(const d of xe)C(n,shell,-35.4-d*.47,-32.23+d*4.17,-20.25,2.24,.91,3.83,.22);
}
function p_(n) {
  // Open stamped trays with a 1.6 mm support lip at the bottom of each guide.
  // The mechanism is aligned to the 68.20 mm lower edge of the intake flange.
  for(const z of [177,119])for(const x of gh){
    netSheet(n,an,x,67.4,z,[[-48,-23.5],[48,-23.5],[48,23.5],[-48,23.5]],
      [[-40.3,0,11.05,16.8],[5.2,0,75,36.8]],[],1.6,'y');
    for(const d of xe)C(n,Ce,x,65.03,z+d*22.83,96,3.14,1.34);
  }
  // The paired rows share a central cable plate. A turned rubber lip on each
  // side keeps the four forward runs inside the side-panel cable corridor.
  const holes=gh.flatMap((x,i)=>[...(i?[[x-40.3,41,10.25]]:[]),[x+3.7,29.5,10.25]]);
  netSheet(n,an,0,0,148,[[-190,9],[-188,7],[188,7],[190,9],[190,49],[209,49],[209,66.6],[-209,66.6],[-209,49],[-190,49]],
    [],holes,1.52);
  const ring=[[8.1,-1.75],[8.83,-2.2],[11.49,-2.2],[12.2,-1.6],[12.2,-.8],
    [10.2,-.8],[10.2,.8],[12.2,.8],[12.2,1.6],[11.49,2.2],[8.83,2.2],[8.1,1.75],[8.1,-1.75]];
  const rubber=new $r(ring.map(p=>new it(...p)),32);
  for(const [x,y] of holes)sl(n,rubber,In,x,y,148).rotation.x=Math.PI/2;
  for(const d of xe)C(n,Ce,0,65.94,148+d*3.25,417,1.32,5.12);
  n=cutGroup(n,'fanDividers');
  const dividers=n;
  for (const t of [-207, -103.5, 0, 103.5, 207]) {
    n=cutGroup(dividers,'fanWall/'+t);
    fanFrameGuide(n,t);
  }
  n=cutGroup(dividers,'fanChannel');
  // Bent top channel. The four fasteners sit in dropped lands, below the
  // top lips of the two rails. Warning and flow labels span the inner posts.
  const lands=[-144,-64,64,144],channel=[[-213.5,164.1]];
  for(const x of lands)channel.push([x-11.9,166.45],[x-9.4,165.9],[x-8.28,163.78],
    [x-7.6,163.46],[x+7.6,163.46],[x+8.28,163.78],[x+9.4,165.9],[x+11.9,166.45]);
  channel.splice(1,0,[-210.6,166.45]);channel.push([210.6,166.45],[213.5,164.1]);
  const fold=channel.slice().reverse().map(([x,y])=>[x,y-1.14]);
  netSheet(n,Ln,0,0,148,[...channel,...fold],[],[],10.8);
  for(const d of xe){
    netSheet(n,an,0,0,148+d*4.76,[...fold,[-213.5,158.9],[-211.5,157.3],[211.5,157.3],[213.5,158.9]],[],[],1.28);
    for(const [a,b] of [[-210,-156],[-132,-76],[-52,52],[76,132],[156,210]])
      C(n,Ce,(a+b)/2,166.52,148+d*4.97,b-a,.26,.56);
  }
  for(const x of lands){
    C(n,Ce,x,161.42,148,16,2.1,8.42);
    ds(n,x,164.09,148,2.45);
  }
  for(const flow of [false,true]){
    const decal=Ks(29,8.6,18,c=>{
      c.fillStyle='#f8d629';c.fillRect(0,0,29,8.6);
      c.fillStyle=c.strokeStyle='#20201c';c.textAlign='center';
      if(flow){
        c.font='bold 2.32px sans-serif';c.fillText('AIRFLOW',14.5,3.83);c.fillText('DIRECTION',14.5,6.49);
        for(const x of [3.45,25.55]){
          c.beginPath();c.moveTo(x,.62);c.lineTo(x+2.43,4.27);c.lineTo(x-2.43,4.27);c.closePath();c.fill();
          c.fillRect(x-1.04,4.23,2.08,3.65);
        }
      }else{
        c.font='bold 2.37px sans-serif';c.fillText('WARNING',14.5,3.37);
        c.font='bold 1.4px sans-serif';c.fillText('Moving parts',14.5,5.24);c.fillText('Keep away from fans',14.5,7.29);
        for(const x of [3.62,25.38]){
          c.lineWidth=.34;c.beginPath();c.moveTo(x,.92);c.lineTo(x+2.89,6.08);c.lineTo(x-2.89,6.08);c.closePath();c.stroke();
          c.font='bold 3.26px sans-serif';c.fillText('!',x,5.52);
        }
      }
    });
    qs(n,decal,flow?103.5:-103.5,166.49,148,29,8.6);
  }
}
function m_(n, t) {
  // SNK-P0084AP4. Parent supplies the socket footprint, six captive screws and torque label.
  const tau=2*Math.PI, nickel=kt(0xd4ccba,.64,.3), bright=kt(0xe5e4df,.57,.25),
    sheet=kt(0xc8cbd0,.47,.37), edge=kt(0x81888a,.5,.47), resin=kt(0x202124,.13,.53);
  function plate(points,depth) {
    const path=new Zs();
    points.forEach(([x,z],i)=>path[i?'lineTo':'moveTo'](x,-z));
    path.closePath();
    return new vs(path,{depth,bevelEnabled:false});
  }
  function flat(g,m,y){sl(n,g,m,0,y,0).rotation.x=-Math.PI/2}
  // Nickel contact shoe and the raised, stepped saddle over the socket plate.
  flat(plate([[-32,-43.5],[32,-43.5],[35.3,-40.2],[35.3,40.2],[32,43.5],[-32,43.5],[-35.3,40.2],[-35.3,-40.2]],.31),nickel,-47.025);
  C(n,nickel,0,-40.8,0,76.8,4.65,89,1.35);
  C(n,Ce,0,-38.7,0,57,1.73,76,.8);
  C(n,an,0,-37,0,49.3,2.5,71,.72);
  // Estimate the fin count from the exposed side of the SNK-P0084AP4.
  // Keep the stack between the saddle and the lid, with clear front-to-back slots.
  const finCount=56, gauge=.24, bottom=-27.15, pitch=(40.05-bottom-gauge)/(finCount-1);
  const fin=plate([[-42,30],[42,30],[42,-43],[40,-45],[29,-45],[24,-47],
    [19,-54],[18,-59],[-18,-59],[-19,-54],[-24,-47],[-29,-45],[-40,-45],[-42,-43]],gauge);
  // Extrusion caps sit in shadow between leaves. Split them from the bright
  // cut edges, keeping the same metal finish for a single batched draw.
  const inside=kt(0x636668,.59,.34);
  const [faces,edges]=fin.groups.map(({start,count})=>{
    const g=new Ye();
    for(const key of ['position','normal'])
      g.setAttribute(key,new Fe(fin.attributes[key].array.subarray(3*start,3*(start+count)),3));
    return g;
  });
  for(let j=0;j<finCount;j++){
    const y=bottom+j*pitch;
    flat(faces,j===0||j===finCount-1?an:inside,y);
    flat(edges,Ln,y);
  }
  for(const d of xe){
    for(const z of [-39,-17,12])C(n,edge,42.05*d,6.5,z,.42,67.6,1.5);
    for(const z of [-52,-46])C(n,Ce,17*d,6.55,z,.55,67.5,3.1);
    // Five continuous plated bends from each side of the saddle to the top ports.
    for(let j=0;j<5;j++){
      const z=-24.4+j*10.8,x=d*(j%2?29.4:26.65);
      La(n,nickel,2.63,[[d*9,-38.75,z],[d*19,-38.75,z],[d*23.4,-37.5,z],
        [x,-33,z],[x,-26,z],[x,-21,z]]);
      yt(n,nickel,x,9.8,z,2.66,62.4,'y',14);
      yt(n,Ce,x,40.46,z,3.45,.6,'y',16);
      yt(n,nickel,x,41.35,z,2.67,1.38,'y',16);
      yt(n,bright,x,42.13,z,2.28,.38,'y',16);
      yt(n,an,x,42.39,z,1.25,.2,'y',12);
    }
    const skirt=new Zs();
    // Side cheeks are a single bent sheet carrying the front fan.
    skirt.moveTo(-30.5,42.5);skirt.lineTo(30.5,42.5);skirt.lineTo(30.5,-25);
    skirt.lineTo(27.6,-27);skirt.lineTo(-2,-27);skirt.quadraticCurveTo(-13,-27,-13,-15);
    skirt.lineTo(-13,16);skirt.quadraticCurveTo(-13,26,-30.5,32);skirt.closePath();
    sl(n,new vs(skirt,{depth:1.02,bevelEnabled:false}),sheet,d>0?43.2:-42.18,0,0).rotation.y=-Math.PI/2;
    yt(n,sheet,d*42.2,41.98,0,1.04,61,'z',12);
  }
  const lid=new Zs();
  lid.moveTo(-42,-30.5);lid.lineTo(42,-30.5);lid.lineTo(42,30.5);lid.lineTo(-42,30.5);lid.closePath();
  for(const d of xe){
    const x=d*28,hole=new Gs();
    hole.moveTo(x-4.9,-19.4);hole.lineTo(x-4.9,24.4);
    hole.absarc(x,24.4,4.9,Math.PI,0,true);
    hole.lineTo(x+4.9,-19.4);hole.absarc(x,-19.4,4.9,0,-Math.PI,true);
    hole.closePath();lid.holes.push(hole);
    C(n,In,x,40.13,-2.5,10.9,.2,55.5);
  }
  flat(new vs(lid,{depth:1.02,bevelEnabled:false,curveSegments:10}),sheet,41.42);
  yt(n,an,0,42.54,-11.4,6.28,.66,'y',32);
  yt(n,bright,0,42.93,-11.4,4.8,.42,'y',32);
  yt(n,In,0,43.17,-11.4,3.12,.12,'y',28);
  // Keep the front fan circular after the parent scales the pack to fit between DIMMs.
  const fan=Xe(n,0,7.1,41.5);fan.scale.set(.927,.756,.885);
  const flange=new Zs(),bore=new Gs();
  flange.moveTo(-43,-46);
  for(const [x,y] of [[43,-46],[46,-43],[46,43],[43,46],[-43,46],[-46,43],[-46,-43]])flange.lineTo(x,y);
  flange.closePath();bore.absarc(0,0,43.15,0,tau,true);flange.holes.push(bore);
  const rim=new vs(flange,{depth:3.34,bevelEnabled:false,curveSegments:24});
  for(const z of [-12.5,9.16])sl(fan,rim,resin,0,0,z);
  const duct=[[45.8,-10],[45.8,10],[43.7,12.2],[42.35,9],[42.35,-9],[43.7,-12.2],[45.8,-10]];
  sl(fan,new $r(duct.map(v=>new it(...v)),56),In,0,0,0).rotation.x=Math.PI/2;
  const blade=u_(),mat=kt(0x2e3034,.19,.48).clone();mat.side=wn;
  for(let j=0;j<9;j++)sl(fan,blade,mat,0,0,-2).rotation.z=tau*j/9;
  yt(fan,In,0,0,-1.5,17.1,20,'z',36);
  yt(fan,resin,0,0,8.69,15.8,.7,'z',36);
  yt(fan,an,0,0,9.2,10.7,.5,'z',32);
  yt(fan,bright,0,0,9.61,9.1,.44,'z',32);
  yt(fan,Ce,0,0,9.95,4.68,.28,'z',24);
  for(const d of xe)for(const k of xe){
    const x=d*41,y=k*41;
    yt(fan,resin,x,y,0,4.3,21.1,'z',12);
    yt(fan,In,x,y,13,3.7,1.12,'z',16);
    yt(fan,Ce,x,y,13.7,2.67,.76,'z',16);
    for(let j=0;j<2;j++)C(fan,Ae,x,y,14.15,3.3,.69,.18).rotation.z=.3+j*Math.PI/2;
    C(fan,In,d*21,k*21,-10.4,31,4.15,3.4).rotation.z=Math.atan2(k,d)+.19;
    La(fan,bright,.76,[[d*3.1,k*3.1,16.8],[d*31,k*31,16.8],[d*37,k*36,15.2],
      [d*39,k*38,14.2],[d*42.8,k*38.4,14],[d*44,k*41,14],[d*42,k*44,14],[d*38.6,k*43,14]]);
  }
  for(const r of [4.45,11,17.4,23.85,30.3,36.7,43.15])sl(fan,new js(r,.68,6,56),bright,0,0,16);
}

function g_(n, t) {
  const e = new Oe();
  cpuBoard(e,n); t.set("main-1",e); fitBT1(e,makePart(t,batteryId,...bt1Datum)); dimms(e,t); p_(cutGroup(n,"fanShelf"));
  const r=f_();buildSP5(e,t,r);
  const o = r.clone();
  d_(o);
  for (const [a, c] of [177, 119].entries())
    for (const [l, h] of gh.entries()) {
      const u = o.clone();
      (u.position.set(h, 116, c), t.set(`fan-${a * 4 + l + 1}`, u));
    }
}
const qn = kt(13160661, 0.59, 0.32),
  oi = kt(14738920, 0.59, 0.32),
  Re = kt(9938092, 0.59, 0.32),
  Ke = kt(5332325, 0.59, 0.32),
  Xn = kt(592912, 0.09, 0.6),
  pn = kt(2106409, 0.09, 0.6),
  ai = kt(3554370, 0.09, 0.6),
  Li = [-1, 1],
  Da = 17.375;
function Js(n, t, e, i, s = 0.18, r = 0.56) {
  const o = document.createElement("canvas");
  ((o.width = Math.ceil(n * e)), (o.height = Math.ceil(t * e)));
  const a = o.getContext("2d");
  (a.scale(o.width / n, o.height / t), i(a));
  const c = new _s(o);
  return (
    (c.colorSpace = be),
    (c.anisotropy = 4),
    new Ri({ map: c, metalness: s, roughness: r })
  );
}
function Wr(n, t, e, i, s, r, o) {
  const a = new Kt(new gn(r, o), t);
  return (a.position.set(e, i, s), n.add(a), a);
}
function __() {
  return Js(
    440,
    176,
    3,
    (n) => {
      const t = n.createLinearGradient(0, 0, 440, 110);
      (t.addColorStop(0, "#9ca8b1"),
        t.addColorStop(0.29, "#cdd4d9"),
        t.addColorStop(0.56, "#acb7c0"),
        t.addColorStop(0.81, "#c2cbd1"),
        t.addColorStop(1, "#a4afb7"),
        (n.fillStyle = t),
        n.fillRect(0, 0, 440, 176));
      for (let e = 0; e < 2600; e++)
        ((n.fillStyle = e % 2 ? "#ffffff20" : "#39475215"),
          n.fillRect(
            ((e * 111.3) % 550) - 110,
            (e * 7.621) % 176,
            60 + (e % 121),
            0.3,
          ));
      for (const e of [1.2, 173.4])
        ((n.fillStyle = "#36475366"),
          n.fillRect(0, e, 440, 0.92),
          (n.fillStyle = "#ffffff72"),
          n.fillRect(0, e + 0.92, 440, 0.48));
    },
    0.54,
    0.42,
  );
}
function bc(n, t, e, i) {
  (yt(n, Ke, t, e, i, 2.7, 0.34, "z", 12),
    yt(n, oi, t, e, i + 0.29, 2.24, 0.5, "z", 12));
  for (const s of [0.32, 0.32 + Math.PI / 2])
    C(n, Ke, t, e, i + 0.56, 3.1, 0.61, 0.1).rotation.z = s;
}
function v_(n, t) {
  // Four through bores align with the folded feet of the removable carrier.
  netSheet(n,Re,0,.9,0,[[-218.5,-368],[-218,-368.5],[218,-368.5],[218.5,-368],
    [218.5,368],[218,368.5],[-218,368.5],[-218.5,368]],[],frontFeet.map(x=>[x,229,1.54]),1.8,'y');
  const e = Js(
    136,
    28,
    4,
    (i) => {
      ((i.fillStyle = "#b4bfc7"), i.fillRect(0, 0, 136, 28));
      for (let s = 0; s < 24; s++)
        for (let r = 0; r < 5; r++) {
          const o = 3.8 + 5.5 * s + (r % 2) * 2.75,
            a = 3.6 + r * 5.2;
          for (const c of [1, 0])
            ((i.fillStyle = c ? "#f4f7f8" : "#31383e"),
              i.beginPath(),
              i.arc(o, a + c * 0.52, 1.86, 0, Math.PI * 2),
              i.fill());
        }
    },
    0.54,
    0.42,
  );
  for (const i of Li) {
    braceWall(n,t,i);
    for (const o of [-356, -272, -189, -104, -20, 64, 191])
      yt(n, Ke, i * 217.34, 175.85, o, .95, 0.18, "y", 10);
    for (const o of [-332, -183, -28, 128, 194])
      C(n, Re, i * 216.78, 86, o, 1.1, 154, 6.4, 0.5);
    const r = Xe(n, i * 218.5);
    ((r.rotation.y = (i * Math.PI) / 2), Wr(r, e, i * 263, 139, 0.08, 136, 28));
    for (const o of [7, 169])
      (C(r, Re, 0, o, 0.1, 733, 1.4, 0.45),
        C(r, oi, 0, o + 1, 0.1, 733, 0.6, 0.44));
    for (const o of [-355, -188, -46, 108, 207, 338])
      for (const a of [15, 162]) bc(r, -i * o, a, 0.14);
    for (const o of [-350, 204, 343]) C(r, Re, -i * o, 88, 0, 1.2, 158, 0.8);
    for (const o of [32, 119])
      for (const a of [-278, -112, 54, 220])
        (C(r, Re, -i * a, o, 0.32, 135, 5.5, 0.88, 0.42),
          C(r, qn, -i * a, o + 0.45, 0.75, 133, 3.8, 0.48));
  }
}
// MNL-2614 fig. 3-1. Four openings along each turned-down edge.
// Coordinates are local to the cover, +Z towards the front.
const lidReliefs=[-244,-75,94,247],lidStroke=16;
function x_(n, t) {
  // Low fixed apron. Its rear half nests UNDER the sliding sheet.
  netSheet(n,Re,0,175.22,0,[[-218.3,204],[218.3,204],[218.3,245],[-218.3,245]],
    Li.map(d=>[d*167,209.8,7.45,4.55]),[],1.52,'y');
  // Two cut-outs let the spring noses pass below the apron during the rearward stroke.
  for(const [a,b] of [[-218,-172],[-162,162],[172,218]])C(n,Re,(a+b)/2,172.55,205,b-a,5.36,1.82);
  // This return supports the latch deck even with the drive cage out.
  // It clears the upper backplane rail and stops ahead of the spring noses.
  netSheet(n,Re,0,173.8,0,[[-216.65,206],[-172,206],[-172,214],[-162,214],[-162,206],
    [162,206],[162,214],[172,214],[172,206],[216.65,206],[216.65,244],[-216.65,244]],[],[],1.32,'y');
  C(n, Ke, 0, 176.6, 244.5, 435, 1.3, 1.8);
  for(const side of Li){
    const x=side*167;
    // Leave both rectangular latch windows open, as in the WEEE top photograph.
    // The screws engage the two tapped side-wall holes.
    for(const z of lidReliefs){
      // A short shoulder catches the folded foot until the notch is over it.
      C(n,Re,side*218.84,171.04,z-83-lidStroke,.68,.88,10.4);
    }
    // Bridge over the end of each stamped tongue. The lid clears it before lifting.
    for(const d of Li)C(n,Re,x+10.6*d,176.85,230.6,1.22,1.85,6.8,.21);
    C(n,qn,x,177.72,230.6,22.4,.67,6.8,.24);
    C(n,Ke,x,176.63,233.86,19.8,1.25,.17);
    ds(n,54.4*side,176.83,239.35,2.08);
  }
  for(const x of [-179,-94,0,94,179]){
    C(n,qn,x,177.14,243.6,14.6,.73,3.45,.32);
    C(n,oi,x,177.52,242.95,13.96,.1,.42);
  }
  buildHood(n,t);
}
function M_(n,t){
  // MNL-2614 fig. 3-1 and SYS-420GP-TNR Lot 9 §7. Front release buttons, side screws.
  const lid=new Oe();lid.position.set(0,177,-83);n.set("cover-1",lid);
  const body=new Zs(),front=306.3,rear=-285.5,edge=218.65;
  body.moveTo(-edge+1,-front);body.lineTo(edge-1,-front);
  body.lineTo(edge,1-front);body.lineTo(edge,-rear-1);body.lineTo(edge-1,-rear);
  body.lineTo(1-edge,-rear);body.lineTo(-edge,-rear-1);body.lineTo(-edge,1-front);body.closePath();
  const ring=(profile,count=28)=>new $r(profile.reverse().map(v=>new it(...v)),count);
  const seat=ring([[7.16,-.75],[7.16,.36],[7.52,.72],[7.95,.99],[8.35,1.05],[8.85,.96],[9.22,.75],[9.22,-.75],[7.16,-.75]],40);
  const eye=ring([[1.85,0],[1.85,.18],[2.14,.25],[2.66,.18],[2.95,0],[1.85,0]],16);
  const hem=[[rear+1,-.2],[rear+1,-7.1],[rear+1.65,-7.75]];
  for(const z of lidReliefs)hem.push([z-7.4,-7.75],[z-7,-7.35],[z-7,-4.12],[z-6.6,-3.72],
    [z+6.6,-3.72],[z+7,-4.12],[z+7,-7.35],[z+7.4,-7.75]);
  hem.push([front-1.65,-7.75],[front-1,-7.1],[front-1,-.2]);
  for(const d of Li){
    const x=d*167,hole=new Gs();hole.absarc(x,-292.8,9.22,0,2*Math.PI,false);body.holes.push(hole);
    sl(lid,seat,qn,x,0,292.8);
    for(const z of [268.6,258.8]){
      yt(lid,Re,x,.775,z,1.22,.13);
      yt(lid,Ke,x,.852,z,.62,.05);
    }
    // Lower than the skin so the tongue enters the receiver on the fixed front apron.
    C(lid,qn,x,-.32,310.1,17.5,.98,11.95,.35);
    C(lid,Re,x,.18,315.03,15.3,.16,.83,.075);
    C(lid,qn,d*218.955,.02,10.4,2.38,1.46,590.6,.67);
    netSheet(lid,Re,d*219.72,0,0,hem,[],[[292.8,-3.9,1.85]],.85,'x');
    sl(lid,eye,qn,d*220.145,-3.9,292.8).rotation.z=-d*Math.PI/2;
    for(const z of lidReliefs)C(lid,qn,d*219.1125,-7.39,z-lidStroke,.365,.72,12.8);
  }
  // Eleven transverse pressings with splayed walls and a closed underside, not vents.
  const section=[[-13,-3.8],[13,-3.8],[14.3,-2.5],[14.3,2.5],[13,3.8],[-13,3.8],[-14.3,2.5],[-14.3,-2.5]];
  const verts=[],inds=[];
  for(const [sx,sz,y] of [[1,1,.75],[.94,.83,.48],[.88,.54,-.82],[.83,.41,-1.06],[.83,.41,-2.06],[.92,.65,-1.8],[1,1,-.75]]){
    for(const [x,z] of section)verts.push(x*sx,y,z*sz);
  }
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
    const a=j*8+i,b=j*8+(i+1)%8;
    inds.push(a,a+8,b,b,a+8,b+8);
  }
  for(let i=1;i<7;i++)inds.push(24,25+i,24+i,32,32+i,33+i);
  const stamp=new Ye();stamp.setAttribute('position',new he(verts,3));stamp.setIndex(inds);stamp.computeVertexNormals();
  for(const index of [-6,-4,-3,-2,-1,0,1,2,3,4,6]){
    const x=index*32.3,z=270.8,h=new Gs();
    for(const [i,[u,v]] of section.entries())h[i?'lineTo':'moveTo'](x+u,-z-v);
    h.closePath();body.holes.push(h);sl(lid,stamp,Re,x,0,z);
  }
  const plate=new vs(body,{depth:1.5,bevelEnabled:false,curveSegments:14});
  const {position,uv}=plate.attributes;
  for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/437.3+.5,(position.getY(i)+front)/(front-rear));
  const skin=sl(lid,plate,t,0,-.75,0);skin.rotation.x=-Math.PI/2;
  // Only a shallow outline on the outer face. The sheet is continuous here.
  const outline=(shape,r)=>{
    for(let i=0;i<4;i++)shape.absarc(i===0||i===3?115:-115,i<2?69:-69,r,
      i*Math.PI/2,(i+1)*Math.PI/2,false);
    shape.closePath();return shape;
  };
  const mark=outline(new Zs(),10);mark.holes.push(outline(new Gs(),9.1));
  sl(lid,new vs(mark,{depth:.08,curveSegments:4,bevelEnabled:false}),Re,0,.75,39).rotation.x=-Math.PI/2;
  C(lid,qn,0,-.08,rear+.62,436.8,1.75,1.78,.69);
}
// AS-4125GS-TNRT, service guide figs. 3-7/8 and EPEAT p. 7. The two
// cheeks turn around a common transverse axle. Hidden cam dimensions are
// fitted to the existing 7 mm connector stroke, not vendor tolerances.
function driveFascia(){
  const plate=new Zs(),span=6.27;
  plate.moveTo(-span,4.25);plate.lineTo(-span,-48.82);
  plate.quadraticCurveTo(-span,-50.08,-4.76,-50.08);
  plate.lineTo(4.76,-50.08);plate.quadraticCurveTo(span,-50.08,span,-48.82);
  plate.lineTo(span,4.25);plate.lineTo(5.82,4.61);plate.lineTo(-5.82,4.61);plate.closePath();
  const windows=[[-3.65,15.24],[-18.43,10.08],[-30.59,10.08],[-42.75,10.08]];
  for(const x of [-3.05,3.05])for(const [y,h] of windows){
    const cut=new Gs(),r=1.94,u=y+h/2-r,v=y-h/2+r;
    cut.moveTo(x-r,u);cut.absarc(x,u,r,Math.PI,0,true);cut.lineTo(x+r,v);
    cut.absarc(x,v,r,0,-Math.PI,true);cut.closePath();plate.holes.push(cut);
  }
  const face=new vs(plate,{depth:1.6,bevelThickness:.16,bevelSize:.16,bevelSegments:1,curveSegments:3});
  // Coordinates in the side sketch are (z,y). A 3 mm fork straddles
  // a stationary 1.44 mm striker. Its two jaws bear in opposite directions.
  const arm=u2Shape('eject:fork',[[4.88,4.22],[3.97,5.31],[2.38,6.27],[2.21,8.95],
    [1.82,8.95],[1.49,8.43],[1.49,6.33],[-1.49,6.33],[-1.49,8.43],[-1.82,8.95],
    [-2.21,8.95],[-2.44,6.24],[-3.61,4.14],[-4.06,1.67],[-4.06,-1.92],
    [-3.29,-4.32],[-.25,-8.63],[.12,-26.1],[.47,-36.3],[1.27,-43.7],
    [2.35,-48.24],[3.09,-49.38],[4.25,-49.38],[4.88,-48.6]],1.54,[[0,0,1.58]]);
  const flank=u2Shape('eject:flank',[[48,-19.55],[59.64,-19.55],[59.51,-18.13],
    [57.82,-12.14],[57.17,-4.67],[56.81,5.4],[56.42,22.77],[53.50,26.99],
    [52.66,29.42],[51.16,31.17],[50.27,32.94],[48.17,35.27],[48.72,36.38],
    [48,36.38]],1.51);
  const floor=u2Shape('eject:panel',[[42.79,-34.94],[48,-34.94],[48,-38.46],
    [57.46,-38.46],[59.46,-37.23],[59.46,-33.15],[54.62,-33.15],[54.62,-19.35],
    [56.85,-19.35],[56.85,-17.82],[42.79,-17.82]],12.58);
  return {face,arm,flank,floor};
}
function driveHeader(n){
  // Keep each pair of grille tongues clear of the web during withdrawal.
  // The underside still meets the drive rails and both ejector cheeks.
  C(n,pn,0,87.32,362.8,433,3.72,11);
  for(let i=0;i<24;i++){
    const x=(i-11.5)*Da;
    C(n,pn,x,83.98,362.8,12.08,2.96,11);
    for(const s of Li)
      yt(n,Ke,x+s*7.077,82.85,364.4,.72,2.074,'x',12);
  }
  for(let i=0;i<=24;i++)C(n,pn,(i-12)*Da,83.98,362.8,1.15,2.96,11);
}
function driveEjector(deck,root,slide,id,nvme,profile,sideBand){
  const cap=kt(0x292b30,.09,.6),ink=kt(0x121418,.09,.6);
  const side=(parent,geo,mat,x,y=0,z=0)=>sl(parent,geo,mat,x,y,z).rotation.y=-Math.PI/2;
  const lever=joint(deck,id+'/handle',0,31.55,56.9,sync,[0,-43,5.04]);
  const button=joint(deck,id+'/release',0,-26.54,60.14,sync,[0,0,1.4]);
  const catchTab=Xe(deck),returnPad=Xe(deck,0,-26.54,54.78);
  catchTab.userData.joint=returnPad.userData.joint=true;
  C(returnPad,ink,0,0,.5,4.3,4.7,1);returnPad.scale.z=3.315;
  const handleLink=joints.get(id+'/handle'),pressLink=joints.get(id+'/release');
  function sync(){
    const hand=handleLink.t,press=Ze(pressLink.t,0,1);
    // The button lowers the catch before the spring can move the handle.
    // While the fork is engaged, resolve the striker in the lever frame.
    // On return the carrier stays open until its last few millimetres.
    const d=slide.position.z+(hand?Math.max(0,root.position.z-307.5):0);
    const pull=Math.max(Ze(press,.58,.92),Ze(hand,.34,.53));
    const push=(1-pull)*Ze(d,0,1.1);
    const cam=Math.atan2(d,7.8)+Math.asin(.77/Math.hypot(7.8,d))*(pull-push);
    const free=Ze(d,6.45,7)*Ze(hand,.46,1);
    const angle=Math.min(0.92,Math.max(0,cam)*(1-free)+0.92*free);
    lever.rotation.x=-angle;
    // The bevel nudges the latch down again as the handle snaps home.
    const snap=Ze(angle,.00012,.0024)*(1-Ze(angle,.041,.074))*(1-pull);
    button.position.z=60.14-2.25*press;
    returnPad.scale.z=3.315-2.25*press;
    catchTab.position.y=-.96*Math.max(Ze(press,0,.54),snap);
  }
  // The open frame ends just ahead of the drive. Do not fill the air
  // passage with a solid block or let the rail ends enter the side skins.
  side(deck,profile.floor,pn,6.29);
  // A dark, open throat behind each front aperture.
  for(const s of Li)for(const y of [13.12,.96,-11.20])
    C(deck,ink,s*3.10,y,48.0,5.12,.42,12.55).rotation.x=-.82;
  C(deck,ink,0,-26.04,54.7,12.37,13.62,.16);
  C(deck,ink,0,-22.66,54.87,4.03,2.33,.18);
  C(deck,pn,0,30.62,47.58,12.58,12.82,9.58);
  C(deck,pn,0,30.8,54.33,12.58,5.52,3.92);
  yt(deck,pn,0,31.55,56.9,2.87,12.58,'x',16);
  C(deck,ink,0,21.30,49.81,12.46,5.79,14.04);
  C(deck,ink,0,6.98,49.81,12.46,1.4,14.04);
  C(deck,ink,0,-5.16,49.81,12.46,1.4,14.04);
  C(deck,ink,0,2.54,49.72,1.11,40.72,13.86);
  for(const s of Li){
    C(deck,sideBand,s*5.97,3.20,49.81,.65,42.00,14.04);
    C(deck,sideBand,s*6.35,0,49.81,.20,45.25,3.62);
    C(deck,sideBand,s*7.14,-28.98,53.83,1.58,18.86,11.66);
    C(deck,pn,s*(s>0?6.91:7.14),0,45.39,s>0?1.22:1.58,69.88,5.2);
    side(deck,profile.flank,sideBand,s>0?7.91:-6.4);
    // The button runs between two raised corner guides.
    C(deck,pn,s*5.996,-26.25,56.99,.57,13.8,4.4);
    side(lever,profile.arm,cap,s>0?7.86:-6.32);
    yt(deck,Ke,s*7.925,31.55,56.9,1.94,.13,'x',20);
    yt(deck,qn,s*8.005,31.55,56.9,1.62,.075,'x',20);
    // Shallow upper grip recesses are blind. Six lower slots pass through.
    C(lever,ink,s*3.05,-3.65,3.12,4.37,15.82,.27);
    C(lever,cap,s*3.05,-3.65,3.26,3.42,14.41,.25,.12);
  }
  yt(deck,Ke,0,31.55,56.9,1.5,15.72,'x',16);
  sl(lever,profile.face,cap,0,0,3.28);
  if(nvme)Nn(lever,'NVMe','#f3f4f5',3.05,-3.65,3.42,12.35,3.25).rotation.z=-Math.PI/2;
  // A return hook at the bottom of the handle engages the sprung pawl.
  side(lever,u2Shape('eject:toe',[[1.18,-49.14],[3.32,-49.14],[3.32,-50.05],
    [2.08,-50.05],[2.08,-51.24],[1.75,-51.24],[1.18,-50.55]],4.15),cap,2.075);
  side(catchTab,u2Shape('eject:pawl',[[-1.94,-22.74],[-1.53,-22.74],[-1.53,-19.94],[3.15,-19.94],[3.15,-19.71],
    [2.59,-19.01],[2.24,-19.01],[2.24,-19.78],[-1.94,-19.78]],3.98),ink,1.99,0,56.9);
  const base=kt(nvme?0xed9522:0x693441,.09,.6),rib=kt(nvme?0xf3a22e:0x82414c,.09,.6);
  C(button,base,0,0,-1.51,6.66,6.98,1.07);
  if(nvme){
    // Smooth orange face with a recessed slotted lock and a turned-up lower lip.
    const keycap=u2Shape('eject:button',[[-5.505,-4.89],[-4.925,-5.47],[4.925,-5.47],
      [5.505,-4.89],[5.505,4.89],[4.925,5.47],[-4.925,5.47],[-5.505,4.89]],2.18,[[0,-.21,2.31]]);
    sl(button,keycap,base,0,0,-1.09);
    yt(button,ink,0,-.21,-.19,2.29,1.61,'z',16);
    const rim=Array.from({length:20},(_,i)=>[1.94*Math.cos(i*Math.PI/10),1.94*Math.sin(i*Math.PI/10)]);
    const keyway=[[-.365,-1.57],[-.365,1.57],[.365,1.57],[.365,-1.57]];
    sl(button,trayStamp('lock',rim,[keyway],.35),qn,0,-.21,.615);
    side(button,u2Shape('eject:lip',[[1.09,-3.42],[1.09,-5.47],[1.78,-5.47],
      [1.98,-5.2],[1.98,-4.66],[1.78,-4.39]],9.78),rib,4.89);
  }else{
    C(button,base,0,0,0,11.01,10.94,2.18,.58);
    for(let j=0;j<3;j++){
      const h=.30+.16*j;
      C(button,rib,0,-.21-1.80*j,1.09+h/2,9.92,.81,h);
    }
  }
  // Two independent unlit lenses sit below the release, inside a common bezel.
  const lensRing=trayStamp('lenses',[[-5.83,-1.42],[5.83,-1.42],[5.83,1.42],[-5.83,1.42]],
    Li.map(s=>{const x=s*2.84;return [[x-1.67,-.93],[x-1.67,.93],[x+1.67,.93],[x+1.67,-.93]]}),.51);
  sl(deck,lensRing,sideBand,0,-35.81,59.46);
  for(const s of Li){
    C(deck,ink,s*2.84,-35.81,59.54,3.33,1.85,.16);
    C(deck,s>0?0x384046:0x443e40,s*2.84,-35.81,59.725,2.98,1.40,.21);
    C(deck,0x53575b,s*2.84,-35.19,59.85,2.76,.13,.04);
  }
}
// Sketch in the local plane of each stamping. Reuse the same pierced
// section at both sides of the tray and across the entire drive bank.
function trayStamp(id,outline,cuts,depth,bores=[]){
  const key='tray:'+id;
  if(!Vr.has(key)){
    const plate=new Zs();
    const trace=(contour,points)=>{
      points.forEach(([x,y],i)=>contour[i?'lineTo':'moveTo'](x,y));
      contour.closePath();return contour;
    };
    trace(plate,outline);
    for(const path of cuts)plate.holes.push(trace(new Gs(),path));
    for(const [x,y,r] of bores){
      const bore=new Gs();bore.absarc(x,y,r,0,Math.PI*2,true);plate.holes.push(bore);
    }
    Vr.set(key,new vs(plate,{depth,bevelEnabled:false,curveSegments:8}));
  }
  return Vr.get(key);
}
function traySidewall(nvme,outer,pinZ,stops,fixed=false){
  // The outer moulding shows three short catches and two long spring
  // windows. Leave a continuous bearing edge on either side of the slots.
  const w=outer?5.85:7.4,end=outer?-57.5:-58,front=outer?47.5:48;
  const outline=[[-w,front],[-w,end+2.8],[-w+.63,end+1.18],[-w+2.52,end],
    [w-2.52,end],[w-.63,end+1.18],[w,end+2.8],[w,front]];
  const cuts=[],bores=[];
  const windowAt=(x,z,a,b)=>cuts.push([[x-a,z-b],[x-a,z+b],[x+a,z+b],[x+a,z-b]]);
  for(const [z,h] of stops)windowAt(0,z,outer?2.08:1.96,h||5.62);
  if(outer)for(const z of nvme?[-5.55]:[-37,3]){
    for(const s of Li)cuts.push([[s*3.58,z-6.59],[s*4.50,z-4.8],[s*4.81,z],
      [s*4.50,z+4.8],[s*3.58,z+6.59]]);
  }
  if(nvme&&!fixed)for(const z of pinZ){
    bores.push([-3.6,z,1.92]);
    windowAt(1.94,z-Math.sign(z)*2.66,2.35,3.71);
  }
  return trayStamp('rail:'+nvme+':'+outer+(fixed?':fixed':''),outline,cuts,
    nvme?(outer?1.5:.6):(outer?1.59:1.22),bores);
}
function trayRunner(deck,side,profile){
  const {steel,skin,stops,sideBand,nvme}=profile;
  // The thinner U.2 stamping leaves room for the 15 mm case to roll out.
  // Keep the exterior and the two spring contact lines on their bay datums.
  sl(deck,steel,qn,0,nvme?side*36+.3:side*35.6+.61,0).rotation.x=Math.PI/2;
  sl(deck,skin,sideBand,0,nvme?side*37.05+.75:side*37.005+.795,0).rotation.x=Math.PI/2;
  // Rolled lower edge leaves the countersunk screw heads behind the runner.
  C(deck,qn,-7.49,side*35.55,-4.1,.18,1.02,99.2);
  const spring=u2Shape('guide:leaf',[[-5.62,35.34],[-4.71,35.34],[-1.27,37.97],
    [-.57,38.22],[.57,38.22],[1.27,37.97],[4.68,35.34],[5.62,35.34],
    [5.62,35.62],[4.8,35.62],[1.46,38.2],[.61,38.50],[-.61,38.50],
    [-1.46,38.2],[-4.8,35.62],[-5.62,35.62]],2.91);
  for(const [z,size] of stops){
    // Stamped lips bear against the end of the opening. The arched
    // contacts sit proud of the moulding, with open slots on both sides.
    const tab=size?u2Shape('guide:end'+size,[[-size,35.19],[-size+.64,35.19],
      [-size+1.74,37.18],[-size+3.95,37.18],[-size+3.95,37.53],
      [-size+1.53,37.53],[-size+.43,35.54],[-size,35.54]],2.91):spring;
    const m=sl(deck,tab,oi,1.455,0,z);m.rotation.y=-Math.PI/2;m.scale.y=side;
    if(nvme){m.scale.y*=.83;m.position.y=side*38.5*.17}
  }
}
// A folded transverse web across the rear of the bezel, including the long
// punched opening visible from the bottom. The centre of the tray stays open.
function trayCrossTie(deck,nvme){
  const y=nvme?26.56:25.95,d=nvme?.8:.95;
  const outline=[[-3.70,-y],[-3.70,y],[3.70,y],[3.70,-y]];
  const cuts=[[[-1.43,-21.24],[-1.43,21.24],[-1.10,21.72],[1.10,21.72],
    [1.43,21.24],[1.43,-21.24],[1.10,-21.72],[-1.10,-21.72]]];
  const web=trayStamp('web:'+nvme,outline,cuts,d),x=nvme?-6.6:-6.375;
  sl(deck,web,qn,x,0,38.6).rotation.y=-Math.PI/2;
  C(deck,oi,x-d-.16,0,40.13,.32,43.3,.55);
  for(let i=-2;i<=2;i++)C(deck,Re,x-d-.16,i*9.43,39.34,.32,4.23,1.03);
}

// Closed carriers run along Z. The bowed contacts ride on the two middle
// lands. Recess the upper lead-in behind the stationary handle strikers.
function trayGuideLands(rails){
  const upper=u2Shape('guide:top',[[249.5,85.6],[249.5,82.0],[353.0,82.0],
    [357.3,82.50],[357.3,85.6]],4.2);
  const lower=u2Shape('guide:bottom',[[249.5,4.7],[249.5,5.0],[353.0,5.0],[358.2,4.7]],4.2);
  for(let i=0;i<24;i++)for(const runner of [upper,lower]){
    sl(rails,runner,Ke,(i-11.5)*Da+2.1,0,0).rotation.y=-Math.PI/2;
  }
}
// AS-4125GS-TNRT WEEE p.10: two independent clasps opposite two posts.
// With the label up and the handle facing the operator, +Y is the left rail.
function u2Fasteners(deck,id,pinX,pinZ,band){
  const blue=kt(0x397bbe,.12,.45),edge=kt(0x78abdb,.12,.48);
  const grip=u2Shape('guide:grip',[[-4.94,-2.39],[-1.53,-2.39],[4.35,1.15],
    [4.35,10.63],[3.62,11.31],[.23,11.31],[.23,5.67],[-2.41,3.36],[-4.94,3.36]],.59);
  for(const z of pinZ){
    // The right-hand studs stay in the carrier when the drive is lifted.
    sl(deck,new ja(.82,1.14,2.18,16),Ke,pinX,-34.75,z);
    const end=Math.sign(z),k=id+'/retainer'+end,root=z-end*11.31;
    // The inboard end of each moulded spring stays anchored. The two free
    // ends sweep in opposite arcs, carrying their own tapered pins out.
    yt(deck,band,2.21,37.77,root,.57,4.55,'x',16);
    const arm=joint(deck,k,0,37.88,root,(g,p)=>g.rotation.x=-end*1.06*p,[.25,.555,end*9.74]);
    const tab=sl(arm,grip,blue,0,.555,end*11.31);
    tab.rotation.x=Math.PI/2;tab.scale.y=-end;
    sl(arm,new ja(1.16,.76,4.24,16),blue,pinX,-2.135,end*11.31);
    C(arm,edge,1.55,.576,end*9.48,4.17,.042,.64).rotation.y=end*.54;
    joints.get(k).duration=.58;
  }
}
// SCLB13-AW fig. 3-4: seat the two right-hand holes first, then lower
// the left edge. Removal traces the same path backwards.
function u2Lift(g,p){
  const angle=on(18)*Ze(p,0,.48)*(1-Ze(p,.66,1));
  const s=Math.sin(angle),c=Math.cos(angle);
  const rise=53*Ze(p,.42,1),slip=2.1*Ze(p,.31,.58)*(1-Ze(p,.68,1));
  // Roll about the two right bores. Ease the rim away from the steel
  // as it tilts, then pull clear of the short posts before lifting.
  g.rotation.z=-angle;
  g.position.x+=rise+34.925*s-3.6*(1-c);
  g.position.y+=slip+Math.max(0,11.5*s-.78)-3.6*s-34.925*(1-c);
}

// RackLab storage service · MNL-2614 figures 1-1, 3-7 and 3-8.
// Installed vertically. Bottom-mount screw heads face local -X, label faces +X.
function y_(n, t) {
  // Gen 3 caddies MCP-220-00047-0B / MCP-220-00167-0B. Openings pass through the lever.
  const profile=driveFascia(),sideBand=kt(0x252528,.09,.6);
  // In tray coordinates the SSD's side bores are 6.7 mm aft of its local datum.
  const pinX=-3.6,pinZ=[-37.15-6.7,39.45-6.7];
  const runners=[false,true].map(nvme=>{
    // Each entry sets a Z centre and a half-length. The longer openings receive leaf springs.
    const stops=nvme?[[-51.7,3.62],[-21.5],[-5.55,4.62],[10.4],[40.6,3.62]]:
      [[-47,4.62],[-27],[-7,4.62],[13],[33,4.62]];
    const rail=fixed=>({steel:traySidewall(nvme,false,pinZ,stops,fixed),
      skin:traySidewall(nvme,true,pinZ,stops,fixed),sideBand,stops,nvme});
    const left=rail(false);
    return {left,right:nvme?rail(true):left};
  });
  const labels={};
  const cage=makePart(t,cageId);
  driveBackplane(t);
  const rails=cutGroup(cage,"driveRails");
  C(rails,pn,0,3.3,307.5,432,2.8,121);
  trayGuideLands(rails);
  for(let index=0;index<=24;index++)C(rails,Xn,(index-12)*Da,43.5,306.5,1.15,78,121);
  for(let slot=0;slot<24;slot++){
    const id='drive-'+(slot+1),nvme=isNvmeBay(slot),loaded=driveLoaded(slot),x=(slot-11.5)*Da;
    const root=new Oe();root.position.set(x,43.5,307.5);t.set(id,root);
    target(cage,id+'/bay',x,43.5,367);
    target(cage,id+'/number',x,85.6,368.8);
    Nn(cage,String(slot).padStart(2,'0'),(!withRaid&&(slot===20||slot===21))?'#9de3db':nvme?'#ffcc66':'#c2c9cd',x,85.6,368.62,8.8,4.7);
    const slide=joint(root,id+'/slide',0,0,0,(g,p)=>{g.position.z+=7*p;joints.get(id+'/handle')?.apply()},[0,0,46]);
    let deck;
    {
      // Clear the guides and neighboring carriers before turning the tray over.
      const bench=joint(slide,id+'/bench',0,0,0,(g,p)=>{
        const shift=Ze(p,0,.68),turn=Ze(p,.58,1);
        g.position.z+=191*shift;g.position.x+=(slot>=12?-43:43)*turn;
        // Empty carriers finish with the moulded insert facing up.
        g.rotation.z=(loaded?-1:1)*Math.PI*.5*turn;
      },[0,0,17]);
      deck=joint(bench,id+'/face',0,0,0,(g,p)=>g.rotation.z=Math.PI*p,[0,0,-10]);
    }
    // Two folded rails and two bottom flanges, open in the centre.
    for(const side of Li){
      trayRunner(deck,side,runners[+nvme][side>0?'left':'right']);
      if(nvme)u2TrayFlange(deck,side);
      else sataBottomFlange(deck,side);
      if(!nvme){
        // Place the installation marks beside the four seats called out in fig. 3-8.
        if(!labels.holes){
          const marks=Js(69,3.82,14,g=>{
            g.font='bold 3px sans-serif';g.textAlign='center';g.fillStyle='#364048';
            for(const z of [5.2,63.8])g.fillText('SATA',z,3.05,10.1);
          });
          marks.transparent=true;marks.depthWrite=false;labels.holes=marks;
        }
        const mark=Wr(deck,labels.holes,-7.36,side*30.35,-5.55,69,3.82);
        mark.rotation.y=-Math.PI/2;if(side<0)mark.rotation.z=Math.PI;
      }
    }
    trayCrossTie(deck,nvme);
    // Tool-free pins and clips are part of the empty carrier too.
    if(nvme)u2Fasteners(deck,id,pinX,pinZ,sideBand);
    target(deck,id+'/frame',7.33,35.61,18);
    if(!loaded){
      driveFiller(deck,nvme,pinX,pinZ,labels);
      // The exposed edge stays visible after the roll, clear of the U.2 window.
      target(deck,id+'/bench',7.39,36,18);
    }else{
      const ssd=joint(deck,id+'/ssd',0,0,-6.7,nvme?u2Lift:(g,p)=>g.position.x+=53*p,[.84,0,0]);
      if(nvme)joints.get(id+'/ssd').duration=1.12;
      diskModel(ssd,slot,nvme,labels);driveAnchors(deck,ssd,id,nvme);

      if(!nvme)for(const [index,[y,z]] of [[-30.86,32.75],[30.86,-43.85],[30.86,32.75],[-30.86,-43.85]].entries())
        sataBolt(deck,id+'/bolt'+(index+1),y,z);
    }
    // Common front tie. Its rear edge clears the 100.2 mm drive by 0.50 mm.
    C(deck,qn,7.81,0,44.96,.51,74.5,4.22);
    driveEjector(deck,root,slide,id,nvme,profile,sideBand);
  }
}
function S_() {
  const n = Js(
    139,
    78,
    7,
    (t) => {
      ((t.fillStyle = "#697177"), t.fillRect(0, 0, 139, 78));
      for (let e = 0; e <= 31; e++)
        for (let i = -1; i <= 15; i++) {
          const s = e * 4.5,
            r = (i + (e % 2) / 2) * 5.2;
          t.beginPath();
          for (let o = 0; o < 6; o++) {
            const a = (o * Math.PI) / 3;
            t.lineTo(s + 2.34 * Math.cos(a), r + 2.34 * Math.sin(a));
          }
          (t.closePath(),
            (t.strokeStyle = "#30383f"),
            (t.lineWidth = 0.6),
            t.stroke(),
            (t.globalCompositeOperation = "destination-out"),
            t.fill(),
            (t.globalCompositeOperation = "source-over"),
            t.beginPath(),
            t.moveTo(s - 2.55, r + 0.1),
            t.lineTo(s - 1.28, r + 2.24),
            t.lineTo(s + 1.28, r + 2.24),
            (t.strokeStyle = "#aab4bc"),
            (t.lineWidth = 0.52),
            t.stroke());
        }
    },
    0.3,
    0.46,
  );
  n.transparent=true;n.depthWrite=false;n.side=wn;
  return n;
}
function E_(parts) {
  const n=parts.get(cageId);
  intakeParts(n,parts,S_());
  hoodSupports(n);
  C(n,pn,0,171.94,363.5,433,8.12,10,.65);
  driveHeader(n);
  C(n,ai,0,88.70,368.17,427,.88,.64);
  for (const e of Li) {
    C(n,pn,e*212.8,43.5,361,7.4,81,14);
    netSheet(n,pn,e*214.8,0,0,[[247,89],[349,89],[349,173.2],[247,173.2]],
      baySides.filter(([d])=>d===e).map(([,z])=>[z,145,10,12]),[],3.2,'x');
    for (let i = 0; i < 8; i++)
      C(n, Xn, e * 212.8, 10.3 + i * 9.3, 368, 3.6, 5.4, 0.44);
  }
}
function b_(n,parts) {
  // MNL-2614 figs. 1-1 and 1-3. Front is +Z. Both ears have a slotted
  // rack fastener below the handle, only the left ear carries the switches.
  const silver=kt(0xc8cdd0,.51,.38),ink=kt(0x22272c,.09,.6),
    green=kt(0x145340,.15,.49),gold=kt(0xd4b265,.59,.32),
    resin=kt(0x35383d,.09,.6),lens=kt(0x465152,.15,.26),
    red=kt(0xc52b2b,.11,.43),pi=Math.PI;
  const profile=new Zs();
  profile.moveTo(0,75);profile.lineTo(11,75);
  profile.bezierCurveTo(25,75,34,86,34,100);profile.lineTo(34,140);
  profile.bezierCurveTo(34,154,25,165,11,165);profile.lineTo(0,165);
  profile.lineTo(0,156);profile.lineTo(9,156);
  profile.bezierCurveTo(18,156,23,149,23,140);profile.lineTo(23,100);
  profile.bezierCurveTo(23,91,18,84,9,84);profile.lineTo(0,84);profile.closePath();
  const handle=new vs(profile,{depth:10.4,bevelThickness:1.1,bevelSize:1.05,bevelSegments:3,curveSegments:9});
  const upright=new Zs(),slot=new Gs();
  upright.moveTo(-10.82,58.4);upright.lineTo(10.82,58.4);upright.lineTo(10.82,175.5);
  upright.quadraticCurveTo(10.82,177.24,9.08,177.24);upright.lineTo(-9.08,177.24);
  upright.quadraticCurveTo(-10.82,177.24,-10.82,175.5);upright.closePath();
  slot.moveTo(-2.12,63.26);slot.lineTo(2.12,63.26);
  slot.absarc(2.12,66.44,3.18,-pi/2,pi/2,false);slot.lineTo(-2.12,69.62);
  slot.absarc(-2.12,66.44,3.18,pi/2,1.5*pi,false);slot.closePath();upright.holes.push(slot);
  // Front face and slot retain their original locations. At the back, the two
  // rack hook noses enter blind reliefs. The lower one opens into the slot.
  const bevel={bevelThickness:.46,bevelSize:.44,bevelSegments:2,curveSegments:12};
  const frame=new vs(upright,{...bevel,depth:9.11}),back=new Zs();
  back.moveTo(-10.82,58.4);back.lineTo(-6.18,58.4);back.lineTo(-6.18,69.34);
  back.quadraticCurveTo(-6.18,70.8,-4.72,70.8);back.lineTo(6.14,70.8);
  back.quadraticCurveTo(7.6,70.8,7.6,69.34);back.lineTo(7.6,58.4);
  back.lineTo(10.82,58.4);back.lineTo(10.82,175.5);
  back.quadraticCurveTo(10.82,177.24,9.08,177.24);back.lineTo(-9.08,177.24);
  back.quadraticCurveTo(-10.82,177.24,-10.82,175.5);back.closePath();
  const relief=new Gs();
  relief.moveTo(-1.56,102.12);relief.lineTo(6.86,102.12);relief.lineTo(7.54,102.8);
  relief.lineTo(7.54,111.79);relief.lineTo(6.86,112.47);relief.lineTo(-1.56,112.47);
  relief.lineTo(-2.24,111.79);relief.lineTo(-2.24,102.8);relief.closePath();back.holes.push(relief);
  for(const y of [79.7,160.3]){
    const seat=new Gs();seat.absarc(1.26,y,3.88,0,2*pi,false);back.holes.push(seat);
  }
  const rearEar=new vs(back,{...bevel,depth:4.72});
  for(const side of Li){
    const ear=Xe(n,side*229.9,0,0),dx=side*1.26;
    sl(ear,frame,qn,0,0,356.12);
    sl(ear,rearEar,qn,0,0,350.48).scale.x=side;
    for(const y of [17.3,54.4,85.8,156.3]){
      C(ear,Re,-side*11.26,y,357.95,.43,8.24,12.22,.19);
    }
    for(const y of [79.7,160.3]){
      C(ear,Re,dx,y,366.03,13.86,13.15,1.69,.72);
      // The handle fasteners sit inside the ear, clear of the front post.
      yt(ear,Re,dx,y,353.74,3.37,3.84,'z',24);
      yt(ear,Ke,dx,y,351.505,3.2,.63,'z',18);
      yt(ear,qn,dx,y,350.76,2.66,.86,'z',18);
      for(const d of Li)C(ear,Ke,dx,y,350.33,3.42,.67,.16).rotation.z=d*.785;
    }
    sl(ear,handle,oi,dx+5.2,0,366.6).rotation.y=-pi/2;
    // Folded edges and the small lip below the oblong mounting slot.
    for(const d of Li){
      C(ear,silver,d*10.18,29.59,358.16,2.2,58.32,15.92,.6);
      C(ear,oi,d*8.66,64.32,367.36,2.35,12.24,4.22,1.02).rotation.x=-.23;
      C(ear,Re,d*9.56,29.5,365.84,.58,56.2,.61,.24);
    }
    C(ear,qn,0,1.15,358.15,18.9,1.86,15.95,.69);
    C(ear,silver,0,59.13,366.82,17.91,2.58,4.66,1.02);
    C(ear,oi,0,59.78,368.52,16.79,.88,1.99,.38);
    const lamps=Array.from({length:6},(_,i)=>35.5-i*4.98),lx=5.04;
    const {trim,face}=buildEarTrim(parts,ear,side,silver,lamps,lx);
    if(side>0){
      const badge=Js(51,12,16,c=>{
        c.fillStyle='#c8cdd0';c.fillRect(0,0,51,12);
        c.font='10px Georgia,serif';c.textBaseline='alphabetic';
        const word='SUPERMICRO',width=49.17;
        const oWidth=c.measureText('O').width*width/c.measureText(word).width;
        c.save();c.beginPath();c.rect(0,0,.34+width-oWidth,12);c.clip();
        c.fillStyle='#212e72';c.fillText(word,.34,9.34,width);c.restore();
        // The original badge uses a solid red disc for the final O.
        c.fillStyle='#be2331';c.beginPath();c.arc(.34+width-oWidth*.5,6.23,2.79,0,2*pi);c.fill();
        c.fillStyle='#212e72';c.font='bold 2.62px Arial,sans-serif';c.fillText('®',48.54,4.14,2.37);
      },.51,.38);
      Wr(trim,badge,0,33.2,366.07,46.9,12).rotation.z=-pi/2;
      continue;
    }

    // The switch plungers and all six light pipes pass through the face.
    trimLegend(face,Js(18,56,22,c=>{
      c.fillStyle='#cdd2d6';c.fillRect(0,0,18,56);
      c.fillStyle='#252b32';c.textAlign='center';c.font='bold 1.67px Arial,sans-serif';
      c.fillText('RESET',9,17.91,6.2);
      c.fillStyle='#414851';c.beginPath();c.roundRect(1.12,20.22,15.76,28.94,1.11);c.fill();
      c.lineJoin='round';c.lineCap='round';c.lineWidth=.22;
      c.strokeStyle='#d8dee0';c.fillStyle='#d8dee0';
      function lines(...a){
        c.beginPath();c.moveTo(a[0],a[1]);
        for(let j=2;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);c.stroke();
      }
      for(const [k,y] of lamps.entries()){
        c.save();c.translate(4.03,58-y);
        if(k===0||k===5){
          c.beginPath();c.arc(0,-.11,.72,.67,pi-.67,true);
          c.lineTo(-.29,.86);c.lineTo(.29,.86);c.lineTo(.57,.34);c.stroke();
          lines(-.24,1.18,.24,1.18);
          for(let a=0;a<7;a++){
            const b=(a-3)*.6;c.save();c.rotate(b);lines(0,-1.08,0,-1.41);c.restore();
          }
          if(k===5){
            lines(.25,1.27,1.16,-.15,2.04,1.27,.25,1.27);
            lines(1.16,.44,1.16,.67);c.fillRect(1.05,.89,.23,.22);
          }
        }else if(k===1){
          c.beginPath();c.ellipse(0,-.93,.94,.29,0,0,2*pi);c.stroke();
          c.beginPath();c.moveTo(-.94,-.93);c.lineTo(-.94,.85);
          c.bezierCurveTo(-.94,1.3,.94,1.3,.94,.85);c.lineTo(.94,-.93);c.stroke();
        }else if(k===2||k===3){
          for(const [x,v] of [[0,-1.31],[-.88,.41],[.88,.41]]){
            c.strokeRect(x-.46,v,.92,.62);lines(x-.65,v+.8,x+.65,v+.8);
          }
          lines(0,-.51,0,-.09);lines(-.88,.39,-.88,-.09,.88,-.09,.88,.39);
          c.font='bold 1.46px Arial,sans-serif';c.fillText(String(k-1),1.88,-.18);
        }else{c.font='italic bold 3.79px Georgia,serif';c.fillText('i',0,1.13)}
        c.restore();
      }
    },.33,.5));

    // Recessed daughtercard, two retained mounting points and the FFC latch.
    // A clearance notch leaves the trim's threaded boss on the metal ear.
    netSheet(ear,green,0,0,359.1,[[-8.01,3.01],[-2.61,3.01],[-2.61,7.48],
      [-1.57,8.52],[1.57,8.52],[2.61,7.48],[2.61,3.01],[8.01,3.01],
      [8.01,56.93],[-8.01,56.93]],[],[],1.34);
    for(const [x,y] of [[-4.97,5.97],[5.69,54.49]]){
      C(ear,Re,x,y,362.21,4.24,4.33,4.9,.4);
      yt(ear,gold,x,y,358.37,2.02,.14,'z',16);
      yt(ear,qn,x,y,357.93,1.51,.78,'z',14);
      for(const d of Li)C(ear,Ke,x,y,357.48,2.12,.41,.12).rotation.z=d*.785;
    }
    const plunger=Xe(ear);
    plunger.name='front power button';
    plunger.userData.joint=true;
    for(const [y,r] of [[51.45,3.41],[44.44,1.17]]){
      const pwr=y>50;
      C(ear,ink,0,y,361.03,5.74,5.71,2.58,.32);
      C(ear,qn,0,y,362.34,5.53,5.49,.39,.19);
      yt(ear,ink,0,y,363.57,1.78,2.14,'z',18);
      yt(pwr?plunger:ear,pwr?red:ink,0,y,pwr?365.62:365.1,r,pwr?2.36:1.34,'z',28);
      for(const d of Li)for(const v of Li)C(ear,qn,d*2.01,y+v*1.91,358.29,.83,1.02,.35);
    }
    sl(plunger,new js(1.62,.31,6,28,4.86),oi,0,51.45,366.82).rotation.z=2.28;
    C(plunger,oi,0,52.58,366.87,.63,2.32,.25,.11);
    for(const y of lamps){
      C(ear,ink,lx,y,360.49,3.94,2.63,1.45,.18);
      C(ear,lens,lx,y,363.55,3.26,1.94,4.79,.17);
      for(const d of Li)C(ear,qn,lx+1.15*d,y,358.31,.76,1.12,.32);
      C(ear,Re,lx-1.49,y,366.01,.15,1.68,.13);
      C(ear,Re,lx,y-.87,366.01,3.03,.13,.13);
    }
    C(ear,0xe0d7bf,1.35,39.5,357.5,4.36,11.34,1.94,.21);
    C(ear,ink,3.34,39.5,356.95,1.39,10.77,1.34,.13);
    for(let j=0;j<16;j++)C(ear,gold,-.99,39.5+(j-7.5)*.53,358.25,.86,.24,.41);
  }

  // TB826 reference photos show JP1, two plated mounting ears and a smaller
  // JP2 flex connector. The bracket location and flex bends are schematic.
  // In this frame +X is chassis up, +Y is inboard and +Z faces the rear.
  // Keep the fixed board behind the carrier travel and use JP1 as the datum.
  const [px,py,pz]=panelLead.points.at(-1);
  const a=Xe(n,px,py,pz);
  a.rotation.y=pi;a.rotation.z=pi/2;
  C(a,Re,0,-3,-9.64,41.94,15.34,1.4,.31);
  for(const d of Li){
    C(a,qn,d*18.42,-11.07,-8.91,4.72,1.78,3.21,.29);
    C(a,Re,d*18.42,-10.26,-9.6,4.72,1.52,1.35);
    yt(a,Re,d*17.04,0,-7.89,2.85,2.48,'z',16);
  }
  C(a,green,0,-2.51,-6,42,16.86,1.4,.32);
  const board=Js(41.52,16.38,15,c=>{
    c.fillStyle='#125540';c.fillRect(0,0,41.52,16.38);
    c.strokeStyle='#206952';c.lineWidth=.14;
    for(let j=0;j<16;j++){
      const x=9.84+j*1.39;
      c.beginPath();c.moveTo(x,5.2);c.lineTo(x,9.88+j*.17);
      c.lineTo(25.47+j*.54,13.92);c.stroke();
    }
    c.fillStyle='#ebf0df';c.font='bold 1.61px monospace';
    c.fillText('JP1',8.88,12.79);c.fillText('JP2',20.36,14.66);
    c.fillText('SUPER',1.38,12.78);c.font='bold 2.09px monospace';c.fillText('TB826',1.38,14.82);
    c.strokeStyle='#e1ead9';c.lineWidth=.17;c.strokeRect(7.75,1.03,26.02,9.43);
    c.beginPath();c.moveTo(7.38,9.26);c.lineTo(6.42,10.75);c.lineTo(8.25,10.75);c.fill();
  });
  Wr(a,board,0,-2.51,-5.277,41.52,16.38);
  for(const d of Li){
    const x=d*17.04;
    yt(a,gold,x,0,-5.2,3.16,.19,'z',22);
    yt(a,Ke,x,0,-5.02,2.46,.29,'z',20);
    yt(a,qn,x,0,-4.57,2.16,.76,'z',20);
    for(const s of Li)C(a,Ke,x,0,-4.16,2.83,.54,.15).rotation.z=.32+s*.785;
  }
  // Keyed shroud. With panelTail mounted the IDC nose seats at local Z=-3.2.
  const socket=Xe(n,px,py,pz);
  socket.quaternion.copy(a.quaternion);
  registerSocket(socket,25.14,8.7,1.86);
  C(socket,ink,0,0,-4.29,25.14,8.7,2.12,.17);
  C(socket,resin,0,3.72,-.75,25.14,1.26,5.22,.12);
  for(const d of Li){
    C(socket,ink,d*11.69,0,-.75,1.76,6.32,5.22,.09);
    C(socket,resin,d*7.3,-3.72,-.75,10.54,1.26,5.22,.12);
    C(socket,ink,d*11.69,0,1.94,1.64,5.78,.26);
    for(let j=0;j<8;j++)C(socket,gold,(j-3.5)*2.54,d*1.27,-.72,.6,.6,5.02,.04);
  }
  C(a,ink,11,-8.48,-4.68,11.66,3.28,1.33,.1);
  C(a,0xe3dcc9,11,-8.12,-3.98,11.23,2.18,.66,.12);
  C(a,resin,11,-9.55,-4.13,10.56,.82,1.19,.12);
  for(let j=0;j<16;j++)C(a,qn,11+(j-7.5)*.53,-6.55,-5.05,.28,.92,.42);

  // Constant-width FFC. It passes between the sidewall and the drive cage,
  // folds through the sidewall slot and enters the latch behind the switches.
  const path=[[-214.08,pz+4.03],[-214.71,pz+4.03]];
  function arc(x,z,r,from,to){
    for(let j=1;j<=8;j++){
      const q=from+(to-from)*j/8;path.push([x+r*Math.cos(q),z+r*Math.sin(q)]);
    }
  }
  arc(-214.71,pz+5.34,1.31,-pi/2,-pi);
  // Keep both faces of the flex between the wall rib and the moving upright.
  path.push([-216.02,345.82]);arc(-218.7,345.82,2.68,0,pi/2);
  path.push([-220.96,348.5]);arc(-220.96,350.58,2.08,-pi/2,-pi);
  path.push([-223.04,354.43]);arc(-225.56,354.43,2.52,0,pi/2);
  path.push([-227.31,356.95]);
  const rim=[];
  for(const d of Li){
    const edge=path.map(([x,z],j)=>{
      const b=path[Math.max(0,j-1)],e=path[Math.min(path.length-1,j+1)];
      const dx=e[0]-b[0],dz=e[1]-b[1],s=d*.123/Math.hypot(dx,dz);
      return [x-dz*s,z+dx*s];
    });
    rim.push(...(d<0?edge:edge.reverse()));
  }
  netSheet(n,kt(0xe6e1d5,.14,.55),0,39.5,0,rim,[],[],8.92,'y');
  C(n,0x316999,-225.95,39.5,356.93,1.28,8.94,.32);
  C(n,0x316999,-214.39,39.5,pz+4.02,.91,8.94,.31);
}

const cutGroups=new Map();
function cutGroup(parent,id){
 const g=Xe(parent);g.userData.joint=true;cutGroups.set(id,g);return g;
}
function T_(n, t) {
  const e = __();
  const skin=cutGroup(n,"shell");
  (v_(skin,e),x_(skin,e),y_(n,t),E_(t),b_(cutGroup(n,"ears"),t),M_(t,e));
}
const Ia = [0,1,2,3,6,7,8,9].map(i=>-174.5+40.64*i-13.5),
  cn = [-1, 1],
  Qe = kt(11648452, 0.63, 0.37),
  _e = kt(14475745, 0.63, 0.37),
  Be = kt(7898510, 0.63, 0.37),
  je = kt(3159357, 0.35, 0.5),
  ze = kt(2040617, 0.35, 0.5),
  We = kt(1185307, 0.09, 0.6),
  ps = kt(461326, 0.09, 0.6),
  Xr = kt(1399981, 0.09, 0.6),
  _h = kt(15317335, 0.63, 0.37),
  rl = kt(741437, 0.09, 0.6);
function hi(n, t, e, i) {
  const s = document.createElement("canvas");
  ((s.width = n * e), (s.height = t * e));
  const r = s.getContext("2d");
  (r.scale(e, e), i(r));
  const o = new _s(s);
  return (
    (o.colorSpace = be),
    (o.wrapS = o.wrapT = Fr),
    (o.anisotropy = 4),
    new Ri({
      map: o,
      roughness: 0.46,
      metalness: 0.33,
      polygonOffset: !0,
      polygonOffsetFactor: 0,
      polygonOffsetUnits: -1,
    })
  );
}
function Le(n, t, e, i, s, r, o, a, c = 1, l = 1) {
  const h = new gn(r, o),
    u = h.getAttribute("uv");
  for (let d = 0; d < u.count; d++) u.setXY(d, u.getX(d) * c, u.getY(d) * l);
  const p = new Kt(h, t);
  (p.position.set(e, i, s),
    a === "rear" && (p.rotation.y = Math.PI),
    a === "left" && (p.rotation.y = -Math.PI / 2),
    a === "right" && (p.rotation.y = Math.PI / 2),
    a === "spine" && p.rotation.set(-Math.PI / 2, 0, -Math.PI / 2),
    n.add(p));
}
function Kr(n, t, e, i) {
  (yt(n, ze, t, e, i, 2.55, 0.45, "y", 12),
    yt(n, Qe, t, e + 0.32, i, 1.95, 0.6, "y", 12),
    yt(n, We, t, e + 0.67, i, 1.04, 0.18, "y", 6));
}
// PCIe CEM Gen5. TE 114-160367 fig. 5, Amphenol CEEP164, sheet 3.
// X is normal to the PCB, Z runs along the slot from the bracket to the tail.
// Key-centred drawing dimensions give both banks the same 1 mm pitch.
const pcieKey=-29.24,pcieFoil=.785,pcieBoard=.77,pcieTip=-55.6;
const pciePinZ=Array.from({length:82},(_,i)=>pcieKey+(i<11?i-11.5:i-9.5));
const pcieShapes=new Map();
function pcieGeometry(name,make){
 if(!pcieShapes.has(name))pcieShapes.set(name,make());
 return pcieShapes.get(name);
}
// A continuous coined contact ribbon per terminal. Gaps between neighbouring
// terminals are open, even when viewed obliquely through an unoccupied slot.
function pcieStrip(d,socket){
 return pcieGeometry((socket?'beams':'pads')+d,()=>{
  const gold=pcieFoil;
  const path=socket?[[1.12,2.27],[.979,4.97],[.81,6.04],[gold,6.28],
   [gold,6.63],[.813,6.86],[.97,7.44],[1.14,7.69]]:
   [[pcieBoard,-53.00],[gold,-52.98],[gold,-50.02],[pcieBoard,-50.00]];
  const half=socket?.191:.3,vertices=[],faces=[];
  for(const z of pciePinZ){
   for(let i=0;i<path.length;i++){
    const [x,y]=path[i],u=vertices.length/3;
    vertices.push(d*x,y,z-half,d*x,y,z+half);
    if(!i)continue;
    if(socket===(d<0))faces.push(u-2,u,u+1,u-2,u+1,u-1);
    else faces.push(u-2,u+1,u,u-2,u-1,u+1);
   }
  }
  const mesh=new Ye();
  mesh.setAttribute('position',new Fe(new Float32Array(vertices),3));
  mesh.setIndex(faces);mesh.computeVertexNormals();
  return mesh;
 });
}
function Oo(n,t){
 const e=Xe(n,t,slotY,-276),shell=kt(0x202226,.09,.52),lip=kt(0x393a3b,.17,.45);
 C(e,We,0,.96,.73,7.38,1.92,89.02);
 for(const d of cn){
  C(e,shell,d*2.33,5.41,.73,2.53,7.04,89.02,.13);
  C(e,lip,d*2.37,8.99,.73,1.71,.18,87.4,.049);
  C(e,shell,0,5.41,.73+d*43.51,3.75,7.04,2,.14);
  sl(e,pcieStrip(d,true),kt(0xd4ad65,.62,.37),0,0,0);
  // Short stiffeners and the two footprints visible beside the slot banks.
  for(const a of [-40.28,-29.24,-7,15,37,42.06])C(e,shell,3.68*d,5.68,a,.41,6.11,1.4,.09);
  for(const [z,l] of [[-35.615,11.85],[7.31,71.9]]){
   C(e,0x131519,3.59*d,2.16,z,.32,1.65,l);
  }
 }
 C(e,shell,0,5.22,pcieKey,2.35,6.82,1.31,.1);
 C(e,lip,0,8.57,pcieKey,2.22,.61,1.17,.13);
}
// Mill both lower corners of each tab and the semicircular end of the key.
// Across the plated pads the thickness is 1.57 mm. The lower 1.3 mm bevel
// is unplated and meets the solder mask without a second solid under it.
function xh(g,edge,x,z){
 const board=kt(z===0?0x151821:0x15191b,.15,.49),key=pcieKey,low=pcieTip+1.3;
 const boundary=[key-12.15,key-.95,key+.95,key+72.15];
 const substrate=pcieGeometry('notch',()=>{
  const s=new Zs(),[a,b,c,d]=boundary;
  s.moveTo(a,-47.18);s.lineTo(a,low);s.lineTo(b,low);
  s.lineTo(b,-48.15);s.absarc(key,-48.15,.95,Math.PI,0,true);
  s.lineTo(c,low);s.lineTo(d,low);s.lineTo(d,-47.18);s.closePath();
  const geo=new vs(s,{depth:pcieBoard*2,curveSegments:10,bevelEnabled:false});
  geo.translate(0,0,-pcieBoard);geo.rotateY(-Math.PI/2);return geo;
 });
 sl(g,substrate,board,x,0,z);
 const bevel=pcieGeometry('bevel',()=>{
  const pos=[];
  function quad(a,b,c,d){pos.push(...a,...b,...c,...a,...c,...d)}
  for(let j=0;j<4;j+=2){
   const ring=(h,cut)=>{
    const w=pcieBoard-(1.3-h)*Math.tan(Math.PI/9),y=pcieTip+h;
    const a=boundary[j]+cut,b=boundary[j+1]-cut;
    return [[-w,y,a],[w,y,a],[w,y,b],[-w,y,b]];
   };
   const tip=ring(0,.50),step=ring(.5,0),top=ring(1.30,0);
   quad(...tip);
   for(const [u,v] of [[tip,step],[step,top]])for(let i=0;i<4;i++){
    const k=(i+1)%4;quad(u[i],v[i],v[k],u[k]);
   }
  }
  const geo=new Ye();geo.setAttribute('position',new Fe(new Float32Array(pos),3));
  geo.computeVertexNormals();return geo;
 });
 sl(g,bevel,kt(0xae955c,.19,.57),x,0,z);
 for(const d of cn)sl(g,pcieStrip(d,false),kt(0xedb754,.58,.32),x,0,z);
}
// MNL-2614 fig. 1-4, photographed pin layout. -Z points out of the chassis.
// Inboard cable end centres in chassis mm (CBL-0010L, CBL-OTHR-1062A-10).
const rearIO={face:-365.2,com:[3.55,32.8,-352],vga:[-37.2,32.8,-352]};
function Ua(panel,x,y,side,bmc=false){
  // With the latch at +Y the spring contacts are at -Y. The two LAN jacks
  // face away from one another. The lower BMC jack faces the same way as LAN2.
  const g=Xe(panel,x,y,-.55);
  g.rotation.z=-side*Math.PI/2;
  const cut=[[-6.1,-5.03],[6.1,-5.03],[6.1,2.58],[3.85,2.58],[3.85,4.01],[2.92,4.01],[2.92,5.21],[-2.92,5.21],[-2.92,4.01],[-3.85,4.01],[-3.85,2.58],[-6.1,2.58]];
  const face=new Zs(),key=new Gs();
  face.moveTo(-7.3,-5.76);face.lineTo(7.3,-5.76);face.lineTo(7.3,5.76);face.lineTo(-7.3,5.76);face.closePath();
  for(const [j,p] of cut.entries())key[j?'lineTo':'moveTo'](...p);
  key.closePath();face.holes.push(key);
  for(const d of cn){
    const a=new Gs(),u=5.6*d;
    a.moveTo(u-1.28,3.1);a.lineTo(u+1.28,3.1);a.lineTo(u+1.28,5.16);a.lineTo(u-1.28,5.16);a.closePath();face.holes.push(a);
    C(g,We,u,4.13,1.91,2.54,2.04,3.02);
    const amber=(d===side)===bmc;
    C(g,amber?0x86742c:0x41544c,u,4.13,.225,2.27,1.82,.35,.12);
    C(g,Qe,d*7.04,0,10.48,.52,11.52,19.84);
    C(g,Qe,0,d*5.52,10.48,13.56,.48,19.84);
    C(g,We,d*6.44,-1.24,7.95,.68,7.58,14.74);
    C(g,We,d*5.34,3.94,9.01,2.87,2.68,10.96);
    C(g,In,d*3.52,4.68,7.95,1.18,1.2,14.74);
  }
  sl(g,new vs(face,{depth:.56,bevelEnabled:false}),_e,0,0,0);
  C(g,We,0,5.01,7.95,5.83,.54,14.74);
  C(g,ps,0,0,17.86,13.56,10.56,5.08);
  C(g,We,0,-4.89,7.95,12.2,.78,14.74);
  for(let k=0;k<8;k++)C(g,_h,(k-3.5)*1.02,-3.61,7.05,.36,.25,9.3).rotation.x=-.19;
}
function ioUSB(panel,x){
  const g=Xe(panel,x,15.58,-.58);
  netSheet(g,_e,0,0,.32,[[-3.48,-7.32],[3.48,-7.32],[3.48,7.32],[-3.48,7.32]],[[0,0,5.55,12.78]],[],.64);
  for(const d of cn){
    C(g,Be,d*3.13,0,7.18,.7,14.64,13.08);
    C(g,Be,0,d*6.86,7.18,5.56,.92,13.08);
    C(g,Qe,2.49,d*3.53,5.17,.25,1.55,4.63).rotation.y=-.11;
  }
  C(g,We,0,0,15.44,6.96,14.64,3.44);
  C(g,Xr,-1.06,0,7.48,1.72,11.53,12.48,.19);
  for(let j=0;j<4;j++)C(g,_h,-.15,(j-1.5)*2.09,6.67,.12,.68,7.47);
  for(let j=0;j<5;j++)C(g,Be,-.15,(j-2)*2.03,2.15,.12,.51,1.05);
}
function ioDPath(vga,offset=0,hole=false,cx=0,cy=0){
  const p=hole?new Gs():new Zs(),x=(vga?8.165:8.46)+offset,y=(vga?4:4.19)+offset,r=1.68+offset,b=x-1.03;
  p.moveTo(cx+x-r,cy+y);p.lineTo(cx-x+r,cy+y);p.quadraticCurveTo(cx-x-.23,cy+y,cx-x,cy+y-r);
  p.lineTo(cx-b,cy-y+r);p.quadraticCurveTo(cx-b+.23,cy-y,cx-b+r,cy-y);p.lineTo(cx+b-r,cy-y);
  p.quadraticCurveTo(cx+b-.23,cy-y,cx+b,cy-y+r);p.lineTo(cx+x,cy+y-r);
  p.quadraticCurveTo(cx+x+.23,cy+y,cx+x-r,cy+y);p.closePath();return p;
}
function Ac(panel,vga){
  const [x,y,end]=vga?rearIO.vga:rearIO.com,g=Xe(panel,x,y);
  const stamp=(s,mat,z,d)=>sl(g,new vs(s,{depth:d,bevelEnabled:false,curveSegments:5}),mat,0,0,z);
  // Two formed shells, mounting flange behind the shield, front rolled edge.
  const rim=ioDPath(vga,.24),wall=ioDPath(vga);
  rim.holes.push(ioDPath(vga,-.41,true));wall.holes.push(ioDPath(vga,-.41,true));
  stamp(rim,_e,-5.48,.45);stamp(wall,Qe,-5.03,6.23);
  const flange=new Zs();
  flange.moveTo(-15.405,-6.275);flange.lineTo(15.405,-6.275);flange.lineTo(15.405,6.275);
  flange.lineTo(-15.405,6.275);flange.closePath();
  for(const d of cn){
    const hole=new Gs();hole.absarc(d*12.495,0,1.51,0,2*Math.PI,true);flange.holes.push(hole);
  }
  stamp(flange,Qe,1.2,.76);
  C(g,We,0,0,5.21,19.3,9.47,6.5,.78);
  const tail=end-rearIO.face;
  C(g,In,0,0,(tail+8.46)/2,vga?13.1:15.5,6.08,tail-8.46,.47);
  const face=ioDPath(vga,-.45);
  if(vga){
    for(let row=-1;row<=1;row++)for(let j=-2;j<=2;j++){
      const hole=new Gs();hole.absarc(j*2.29+(row ? .5725 : -.5725),row*1.98,.555,0,2*Math.PI,true);face.holes.push(hole);
    }
    stamp(face,[kt(0x134db3,.14,.53),ps],-5.06,2.55);
    stamp(ioDPath(true,-.45),ps,-2.51,3.71);
  }else{
    stamp(face,0x117798,-.63,1.83);
    for(const row of cn)for(let j=0;j<(row>0?5:4);j++){
      const u=(j-(row>0?2:1.5))*2.77,v=1.42*row;
      yt(g,Be,u,v,-.86,.57,.46,'z',12);
      yt(g,_h,u,v,-2.92,.38,3.66,'z',12);
    }
  }
  for(const d of cn){
    const u=d*12.495;
    const hex=Array.from({length:6},(_,j)=>[2.62*Math.sin(j*Math.PI/3),2.62*Math.cos(j*Math.PI/3)]);
    const key=jumperIds[+vga]+'/bolt'+(d>0?1:2);
    const stud=joint(g,key,u,0,0,(node,t)=>{
      const turn=Math.min(1,t/.69);
      node.rotation.z=-6*Math.PI*turn;
      node.position.z-=2.42*turn+11*Ze(t,.69,1);
      node.visible=t<.999;
    });
    target(g,key,u,0,-4.74);
    netSheet(stud,_e,0,0,-2.37,hex,[],[[0,0,1.12]],4.74);
    yt(stud,We,0,0,-2.7,1.1,.41,'z');
    yt(stud,Be,0,0,1.25,1.41,2.5,'z');
  }
}
// AS-4125GS-TNRT WEEE p.12. The photographed PTG riser is vertical,
// component side towards -X. Slot and edge share one dimensional reference.
const ptgEdge={x:57.12,banks:[[-177.33,21],[-157.33,52]],pitch:.8};
function ptgSocket(parent){
 const g=Xe(parent,ptgEdge.x,0,0),resin=kt(0x202128,.13,.48);
 g.name='PTG/socket';
 // Real open throat. The key stops below the round end of the notch.
 C(g,In,0,16.5,-146.9,6.52,3,64.4);
 for(const d of xe){
  C(g,resin,d*2.06,20.83,-146.9,2.40,5.66,64.4,.14);
  C(g,0x3a3c41,d*2.19,23.72,-146.9,1.92,.12,63.98);
 }
 for(const [z,w] of [[-178.60,1],[-115.1,.8],[-159.33,2.24]])C(g,In,0,20.81,z,1.72,5.62,w);
 for(const [z,n] of ptgEdge.banks)for(let k=0;k<n;k++){
  const u=z+k*ptgEdge.pitch;
  for(const d of xe){
   C(g,Ns,d*.855,20.04,u,.074,2.6,.38);
   C(g,an,d*3.54,15.3,u,.58,.6,.41);
  }
 }
 Nn(g,'JSLOT1','#e7eee3',51.92,15.1,-153,12.5,2.4,'top').rotateZ(Math.PI/2);
}
function ptgAssembly(parent){
 const {x,banks,pitch}=ptgEdge,face=x-.8;
 const group=tag=>{const g=Xe(parent);g.name='PTG/'+tag;return g};
 const pcb=group('pcb'),cage=group('ports'),bracket=ptgBracket(parent),ic=group('components');
 const holes=[[-318.6,16.65,1.76],[-223.55,33.08,1.76],[-130.75,35.9,1.76]];
 const outline=[[-362.2,8.75],[-320,8.75],[-318.6,10.16],[-253,10.16],[-250.5,16.36],[-205.8,16.36],[-200,20.88],[-182,20.88],[-181.4,21.48],[-181.4,24.75],[-180.75,25.5],[-179,25.5],[-177.86,24.45],[-177.86,18.55],[-160.93,18.55],[-160.93,24.03],[-160.38,24.64],[-158.27,24.64],[-157.83,24.06],[-157.83,18.55],[-116.04,18.55],[-116.04,39.92],[-116.65,40.53],[-362.2,40.53]];
 const mask=hi(248,34,7,c=>{
  c.fillStyle='#10412e';c.fillRect(0,0,248,34);
  let seed=3454;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let k=0;k<64;k++){
   const u=7+k*.39,off=k%9; c.strokeStyle=k%3?'#225237':'#0c3527';c.lineWidth=.18;
   c.beginPath();c.moveTo(42,u);c.lineTo(112+off,u);c.lineTo(124+off,u-4);c.lineTo(170+off,u-4);c.lineTo(180+off,u+2);c.stroke();
   c.beginPath();c.moveTo(186+k*.98,23);c.lineTo(186+k*.98,21);c.lineTo(178+k*.97,13);c.stroke();
  }
  for(let j=0;j<110;j++){
   const u=42+random()*200,v=2+random()*(u<163?26:10);
   if(u>196&&v>7||u>223&&v<7)continue;
   const n=2+Math.floor(4*random());
   c.strokeStyle='#acbfa37a';c.lineWidth=.094;c.strokeRect(u-.3,v-.3,n*.89+.47,2.28);
   for(let k=0;k<n;k++){
    c.fillStyle='#c9c7ac';c.fillRect(u+k*.89,v,.58,1.7);
    c.fillStyle=j%4?'#493a2c':'#141d1e';c.fillRect(u+k*.89,v+.35,.58,1.02);
   }
   if(j%2){c.fillStyle='#e2e9d8';c.font='1.02px monospace';c.fillText((j%3?'C':'R')+(120+j),u,v-.73)}
  }
  for(let i=0;i<170;i++){
   const u=45+random()*199,v=2+random()*(u>160?11:23);
   c.fillStyle='#9a9658';c.fillRect(u,v,.39,.39);c.fillStyle='#0e261f';c.fillRect(u+.09,v+.09,.24,.24);
  }
  c.fillStyle='#dae2cc';c.font='2.82px monospace';c.fillText('AOM-PTG-I2T',198,11.7,22.5);
  c.font='1.82px monospace';c.fillText('REV:1.03',207,14.08,11.8);
  c.font='1.32px monospace';c.fillText('JCOM1', 50,22.4);c.fillText('VGA',69,31.4);
 });
 const card=netSheet(pcb,[mask,kt(0x326046,.09,.53)],x,0,0,outline,[],holes,1.6,'x');
 // Only the component face has printed references. Isolate the back cap
 // of the extruded board so that the lettering cannot appear mirrored.
 const caps=card.geometry.groups[0],half=caps.count/2;
 card.material.push(kt(0x114630,.13,.55));
 card.geometry.addGroup(caps.start,half,2);caps.start+=half;caps.count=half;
 const {position,uv}=card.geometry.attributes;
 for(let k=0;k<position.count;k++)uv.setXY(k,(position.getX(k)+363)/248,(position.getY(k)-7.5)/34);
 // The two unequal banks and their visible pad count follow the component-side photo.
 for(const [z,n] of banks)for(const d of xe)for(let k=0;k<n;k++){
  const u=z+pitch*k;
  C(pcb,0xe2b654,x+d*.809,20.32,u,.018,3.16,.57);
  C(pcb,0x918a52,x+d*.804,22.26,u,.009,.72,.15);
 }
 // The LAN jacks form one deep metal block. The lower BMC and two USB
 // sockets share a shorter shield. Both packages sit against the PCB.
 for(const [x0,x1,y,h,z0,z1] of [[29.88,face,34.42,14.62,-345.35,-321.8],[25.65,face,15.58,14.72,-345.35,-332.12]]){
  const cx=(x0+x1)/2,w=x1-x0,z=(z0+z1)/2,d=z1-z0;
  C(cage,Qe,cx,y,z,w,h,d,.33);
  C(cage,In,cx,y,z1+.39,w-.64,h-.8,.78,.24);
  for(const s of xe){
   C(cage,Be,cx,y+h*.5*s,z,w-.93,.24,d-.4);
   for(const u of [x0+1.06,x1-1.06])C(cage,_e,u,y+h*.5*s,z,.69,.37,d-1.28);
   for(let j=0;j<4;j++)C(cage,Ce,x0-.035,y+s*(h*.5-1.45),z1-2.1-2.31*j,.11,.53,1.02);
   for(let j=0;j<7;j++)C(cage,an,x+.99,y+s*3.62,z1-2.9-j*1.28,.38,.59,.59);
  }
  for(let j=0;j<7;j++)C(cage,0x313438,x0+2.6+j*3.13,y,z1+.94,1.65,h-3.02,.32);
 }
 for(const [a,b] of [[41.72,44.69],[37.34,40.28],[47.24,48.85],[55.81,face]]){
  const upper=a===41.72;
  C(cage,Be,(a+b)/2,upper?34.42:15.58,upper?-353.88:-355.515,b-a,upper?14.52:14.61,upper?17.06:13.79);
 }
 C(cage,Be,56.265,34.42,-353.88,.11,14.52,17.06);
 for(const u of [43.76,52.33])C(cage,Qe,u,15.58,-346.985,6.96,14.64,3.27);
 C(cage,Be,38.81,15.58,-346.985,2.94,14.61,3.27);
 C(cage,Be,48.045,15.58,-346.985,1.61,14.61,3.27);
 C(cage,Be,56.065,15.58,-346.985,.51,14.61,3.27);

 const tag=hi(27,17,8,c=>{
  c.fillStyle='#ebe8dd';c.fillRect(0,0,27,17);
  c.fillStyle='#393834'; c.font='1.42px monospace';
  for(let n=0;n<2;n++){
   c.fillText(n?'LAN2':'LAN1',1,2.15+n*8.2);
   for(let i=0;i<47;i++)c.fillRect(1+i*.52,2.93+n*8.2,.13+(i*7%5)*.065,3.98);
  }
 });
 qs(cage,tag,42.98,41.877,-336.65,24.7,15.8);
 // Formed edge support and screw bosses visible with the PCIe tray lifted.
 const flange=[[58.51,-316.8],[58.51,-120.13],[46.5,-120.13],[44.3,-122.33],[44.3,-151.7],[49.85,-172.91],[53.46,-180.41],[53.46,-268.6],[44.32,-285.3],[44.32,-315.17],[46.3,-316.8]];
 netSheet(bracket,Be,0,41.29,0,flange,[],[[49.53,-301.4,3.47],[49.53,-132.6,3.47]],1.1,'y');
 ptgBacking(parent,bracket,holes);
 for(const z of [-301.4,-132.6])yt(bracket,We,49.53,41.45,z,3.46,1.42,'y',20);
 // Staggered fin channels and two diagonal nylon retainers on the riser.
 C(ic,In,face-.66,27,-267.4,1.32,22.3,22.3);
 C(ic,Be,face-2.01,27,-267.4,1.38,24.64,25.62,.31);
 for(let k=0;k<8;k++)for(let j=0;j<3;j++){
  C(ic,Qe,face-8.89,16.05+k*3.13,-276.12+j*8.68,12.38,.81,7.35,.17);
 }
 for(const [z,y] of [[-282.89,22.65],[-251.99,31.38]]){
  yt(ic,Qe,face-1.99,y,z,3.62,1.42,'x',20);
  yt(ic,Gr,face-7.55,y,z,1.87,15.1,'x',14);
  yt(ic,Gr,face-15.4,y,z,2.21,.68,'x',18);
 }
 for(const [z,y] of [[-303.42,15.31],[-171.7,31.8]]){
  yt(ic,In,face-.53,y,z,3.05,1.06,'x');yt(ic,an,face-3.35,y,z,2.82,4.65,'x');
  yt(ic,Ln,face-5.76,y,z,2.69,.16,'x');C(ic,0x3999c0,face-5.87,y,z-1.18,.11,3.07,1.23);
 }
 for(const [z,y,w] of [[-244.8,34.8,5.9],[-225.6,22,5.8],[-205.5,33.8,6.1],[-198.3,26.2,4.62],[-190.7,34,3.65],[-141.25,36.51,4.86],[-238.1,21.25,4.92]]){
  C(ic,0x1f2428,face-.68,y,z,1.36,w,w,.26);
  yt(ic,Ce,face-1.39,y+w*.28,z-w*.28,.26,.06,'x',8);
  for(const d of xe)for(let j=0;j<5;j++)C(ic,an,face-.36,y+(j-2)*.64,z+(w/2+.42)*d,.72,.34,.84);
 }
 ptgPorts(cage);
}
// The 10-position COM plug and the 2 mm-pitch 14-position VGA plug
// face into the aisle. The exposed cable folds are a fit to this assembly.
function ptgLeads(jumpers,riser){
 const face=ptgEdge.x-.8,group=(i,tag)=>{const g=Xe(jumpers[i]);g.name='PTG/'+tag;g.userData.joint=true;return g};
 const black=kt(0x202227,.054,.58),light=kt(0xb8bab6,.07,.62);
 const com=group(0,'com'),vga=group(1,'vga');
 const ends=group(0,'ends'),videoEnd=group(1,'videoEnd');
 com.userData.control=ends.userData.control='lead/riser-1/com';
 vga.userData.control=videoEnd.userData.control='lead/riser-1/vga';
 const cY=25.5,cZ=-303.8,vY=14.8,vZ=-291.5;
 function header(n,p,y,z,plugX,key,loom){
  const ends=Xe(riser);
  ends.userData.terminal='riser-1/'+key+'Socket';
  const span=n*p+1.68,h=2*p+.79,base=face-2.23;
  C(ends,In,face-1.115,y,z,2.23,h+1.33,span+1.24,.19);
  for(const d of xe){
   C(ends,We,base-2.74,y+d*(h/2+.37),z,5.48,.74,span+1.24);
   C(ends,We,base-2.74,y,z+d*(span/2+.31),5.48,h,.62);
   for(let j=0;j<n;j++){
    const u=z+(j-(n-1)/2)*p,v=y+d*p*.5;
    C(ends,Ns,base-1.23,v,u,2.46,.48,.48);
    yt(ends,an,face+1.83,v,u,.49,.46,'x',8);
    C(ends,Ce,face+2.26,v,u,.41,.48,.48);
   }
  }
  const start=base-2.46,plug=ptgShortPlug(loom.parent,key,loom,plugX,y,z);
  C(plug,black,(start+plugX)/2,y,z,start-plugX,h-.12,span-.11,.28);
  C(plug,We,plugX+.58,y,z,1.16,h+.35,span+.46,.17);
  for(const d of xe)for(let j=0;j<n;j++)C(plug,0x393a3e,plugX+2.8,y+d*(h/2-.05),z+(j-(n-1)/2)*p,2.37,.14,p*.55);
  C(plug,0x404346,plugX+3.3,y+(h+.3)/2,z,4.85,.48,2.48,.14);
 }
 header(5,2.54,cY,cZ,39.36,'com',com);
 header(7,2,vY,vZ,42.18,'vga',vga);
 // Strain relief at the two moulded D-sub backs. Both tails start
 // flush with the inboard faces of the existing flanged connectors.
 const [cx,cy,cz]=rearIO.com,[vx,vy,vz]=rearIO.vga;
 C(ends,black,cx,cy,cz+2.72,14.58,5.81,5.44,.52);
 for(let j=0;j<4;j++)C(ends,0x3f4347,cx,cy+2.92,cz+.91+j*1.17,9.76,.21,.52,.09);
 C(ends,black,cx,cy,cz+5.84,13.8,2.93,.8,.21);
 C(videoEnd,black,vx,vy,vz+2.96,11.82,5.88,5.92,.61);
 yt(videoEnd,black,vx,vy,vz+8.46,2.72,5.08,'z');
 for(let j=0;j<5;j++)yt(videoEnd,0x313338,vx,vy,vz+6.47+.95*j,2.85,.5,'z');
 const strain=joints.get('riser-1/vga').g;
 C(strain,black,41.04,vY,vZ,2.28,4.84,12.84,.58);
 C(strain,black,38.99,vY,vZ,1.82,4.7,8.17,.73);
 yt(strain,black,37.32,vY,vZ,2.39,1.52,'x');
 // Continuous grey ribbon. The width starts along X at the DE-9,
 // then rolls into Z for the folded slack and the IDC pressure bar.
 const controls=[[cx,cy,cz+6.24],[cx,cy,-342.7],[cx,33.51,-337.2],[2.24,36.62,-330.1],[-1.7,39.73,-324.31],[-8.2,40.68,-320.8],[-16,40.95,-319.6]];
 function fold(x,y,s,z){
  controls.push([x-s*1.19,y,z]);
  for(let i=0;i<=6;i++){
   const a=i*Math.PI/6;
   controls.push([x+s*2.22*Math.sin(a),y-2.22*(1-Math.cos(a)),z]);
  }
  controls.push([x-s*1.19,y-4.44,z]);
 }
 fold(-30.5,40.95,-1,-319.6);
 controls.push([-16.2,36.52,-319.5],[5,36.52,-319.2]);
 fold(22.88,36.51,1,-318.7);
 controls.push([8.1,32.11,-318.5],[-12.5,32.1,-317.1]);
 fold(-28.51,32.07,-1,-315.6);
 controls.push([-16.4,27.63,-315.24],[1,27.86,-312.9],[18.13,27.9,-305.6],[27.73,cY,cZ],[35.9,cY,cZ],[39.36,cY,cZ]);
 const path=ribbonPath(controls,6),at=k=>path[Math.max(0,Math.min(k,path.length-1))];
 const turn=path.findIndex(p=>p.x<-12);
 const widths=path.map((p,k)=>{
  const t=at(k+1).clone().sub(at(k-1)).normalize();
  const w=new I(t.z,0,-t.x).normalize();
  if(k>=turn)return new I(0,0,1).addScaledVector(t,-t.z).normalize();
  return w;
 });
 for(let i=0;i<9;i++){
  const line=path.map((p,k)=>p.clone().addScaledVector(widths[k],(i-4)*1.27));
  const curve=new Qa(jacketRings(line,.022));curve.getPointAt=curve.getPoint;curve.getTangentAt=curve.getTangent;
  sl(com,new Zr(curve,curve.points.length-1,.65,8,false),i?light:kt(0xb44a53,.07,.56),0,0,0);
 }
 // A small folded traceability flag sits on the round jacket.
 const vpath=ribbonPath([[vx,vy,vz+11],[vx,vy,-334.8],[-36.9,25.4,-326.8],[-32.8,23.1,-321.5],[-24.2,23.81,-314.81],[-8.1,24.02,-305.42],[6.9,24.26,-298.58],[14.1,24.36,-296.94],[21.94,22.65,-294.21],[28.5,vY,vZ],[36.56,vY,vZ]],8);
 const shield=new Qa(jacketRings(vpath,.019));shield.getPointAt=shield.getPoint;shield.getTangentAt=shield.getTangent;
 const jacket=new Zr(shield,shield.points.length-1,2.21,11,false);
 // The folded white tag wraps a short part of the jacket. Assign that
 // span of the actual tube a paper finish, leaving no second inner tube.
 const i0=shield.points.findIndex(p=>p.z>=-336.8)*66,i1=shield.points.findIndex(p=>p.z>=-327.4)*66;
 jacket.clearGroups();jacket.addGroup(0,i0,0);jacket.addGroup(i0,i1-i0,1);jacket.addGroup(i1,jacket.index.count-i1,0);
 sl(vga,jacket,[black,Gr],0,0,0);
 const flag=group(1,'tag'),mid=shield.points.findIndex(p=>p.z>-332.45),p=shield.points[mid],t=shield.points[mid+1].clone().sub(shield.points[mid-1]).normalize();
 flag.userData.control='lead/riser-1/vga';
 flag.position.copy(p);flag.rotation.x=Math.atan2(-t.y,t.z);
 const print=hi(14,11,12,c=>{
  c.fillStyle='#edeae1';c.fillRect(0,0,14,11);c.fillStyle='#42423b';
  c.font='1.06px monospace';c.fillText('CBL-OTHR-1062A-10',.78,2.12,12.4);
  c.font='1.23px monospace';c.fillText('VGA   10 cm',.78,4.12,12.1);
  for(let k=0;k<39;k++)c.fillRect(.85+.31*k,5.42,.078+(k*7%5)*.039,3.99);
 });
 C(flag,Gr,-9.91,.01,0,14.34,.24,11.04,.09);
 qs(flag,print,-9.96,.14,0,14.1,10.91);
 for(const d of xe)C(flag,Gr,-2.32,.43*d,0,1.43,.13,10.95).rotation.z=d*.69;
 
}

function L_(frame){
  // Rear I/O apertures stay with the chassis. The jacks belong to the removable AOM.
  const g=Xe(frame,0,0,rearIO.face),s=new Zs();
  // One pierced 1.2 mm shield. The lower opening clears the removable AIOM
  // face, its sprung top edge, guide channels, captive screw and folded grip.
  const cut=(x,y,w,h,r=.36,outer=false)=>{
    const p=outer?s:new Gs(),u=x-w/2,v=y-h/2,a=x+w/2,b=y+h/2;
    p.moveTo(u+r,v);p.lineTo(a-r,v);p.quadraticCurveTo(a,v,a,v+r);
    p.lineTo(a,b-r);p.quadraticCurveTo(a,b,a-r,b);p.lineTo(u+r,b);
    p.quadraticCurveTo(u,b,u,b-r);p.lineTo(u,v+r);p.quadraticCurveTo(u,v,u+r,v);p.closePath();
    if(!outer)s.holes.push(p);
  };
  cut(0,23.42,126.9,41,.52,true);
  cut(-18,13.62,81.84,18.42,.73);
  // The fixed nut stays on the narrow web between the guide and the PSU.
  const axis=aiomBoltX-18,pass=new Gs();
  pass.moveTo(axis+1.72,13.7);
  for(let i=1;i<24;i++)pass.lineTo(axis+1.72*Math.cos(i*Math.PI/12),13.7+1.72*Math.sin(i*Math.PI/12));
  pass.closePath();s.holes.push(pass);
  netSheet(g,Ce,axis,13.7,3.20,[[-1.84,-2.98],[1.84,-2.98],[1.84,2.98],[-1.84,2.98]],[],[[0,0,1.63]],4);
  for(let k=0;k<=16;k++){
    const x=22.37-4.97*k;
    cut(x,40.99,3.86,3.44,.69);
    if(k===0||k===8||k===16)for(const y of [31.36,36.12])cut(x,y,3.71,3.58,.76);
    if(k>0&&k<16)cut(x,24.8,3.86,2.78,.64);
  }
  for(const y of [31.36,36.12,40.99])for(const x of [-61.2,60.24])cut(x,y,1.97,3.44);
  cut(60.24,15.7,2.56,8.38,1.23);
  for(const vga of [false,true]){
    const [x,y]=vga?rearIO.vga:rearIO.com;
    s.holes.push(ioDPath(vga,.5,true,x,y));
    for(const d of cn){
      const bolt=new Gs();bolt.absarc(x+d*12.495,y,1.64,0,Math.PI*2,true);s.holes.push(bolt);
    }
  }
  for(const [x,y,side,bmc] of [[50.45,34.42,1,false],[35.96,34.42,-1,false],[31.58,15.58,-1,true]]){
    cut(x,y,11.99,15.13,.21);
  }
  for(const x of [43.76,52.33]){cut(x,15.58,7.42,15.12,.25)}
  sl(g,new vs(s,{depth:1.2,bevelEnabled:false,curveSegments:3}),Qe,0,0,0);
  for(const [label,x] of [['LAN1',54.3],['LAN2',40.1],['IPMI',29.86]])Nn(g,label,'#26313b',x,24.91,-.11,7.86,2.34,'rear');
  for(const d of cn)C(g,Be,d*63.07,23.42,3.28,.76,40.27,4.16);
  // Folded foot runs to the chassis floor, below the AIOM opening.
  C(g,Qe,0,2.36,.6,125.86,1.12,1.2);
  C(g,Be,0,2.2,3.8,125.86,.8,5.2);
}
function D_(n,lid){
  // MNL-2614 fig. 1-4 and p. 42. The folded rear edge comes off with the lid.
  // Keep the open screw slots clear as each card comes straight up.
  const apron=Xe(lid,0,-177,83);
  C(apron,Qe,0,175.61,-370.71,422.8,.87,6.38);
  C(apron,Qe,0,170.25,-373.3,422.8,9.85,1.2);
  C(apron,Be,0,165.55,-374.13,422.8,.45,.46);
  for(const x of [-202,-101,0,101,202]){
    yt(apron,Be,x,170.25,-374.09,2.43,.38,'z',18);
    yt(apron,_e,x,170.25,-374.38,1.98,.2,'z',18);
    yt(apron,ze,x,170.25,-374.525,1.13,.09,'z',12);
  }
  const rect=(l,r,b,t)=>[[l,b],[r,b],[r,t],[l,t]];
  const s6=slotsX[5]-7.6,blank=rearWindows;
  const names=[...Ia.slice(0,4),blank[0][0],s6,...blank.slice(1,3).map(v=>v[0]),...Ia.slice(4),blank[3][0]];
  // 21 physical bays. Give the OSFP spring fingers room beside the narrow S5 blank.
  const webs=Array.from({length:21},(_,j)=>j===9?s6-10.91:j===10?s6+12.08:-208.32+20.32*j);
  const pockets=webs.map((x,j)=>j===9?-31.73:j===10?-7.3:x);
  netSheet(n,Qe,0,0,-367.04,rect(-216.57,216.57,45,56.7),
    pockets.map(x=>[x,49.05,10.76,3.96]),[],2.52);
  // Pressed backs behind the row of rectangular openings.
  for(const x of pockets){
    C(n,Be,x,49.05,-365.61,11.12,4.23,.34);
    C(n,Qe,x,48.48,-366.17,10.55,2.40,.78,.14);
  }
  const numbers=hi(432,5,7,s=>{
    s.fillStyle='#b1bdc4';s.fillRect(0,0,432,5);s.fillStyle='#293239';
    s.font='bold 3.8px sans-serif';s.textAlign='center';
    names.forEach((x,i)=>s.fillText(String(i+1),216-x,3.85));
  });
  Le(n,numbers,0,53.86,-368.38,432,5,'rear');
  const sections=new Map();
  for(const [j,x] of webs.entries()){
    const w=j===9?3.5:j===10?7.2:4.76;
    if(!sections.has(w)){
      const h=netSheet(n,_e,x,0,-367.04,rect(-w/2,w/2,56.7,162.7),
        Array.from({length:19},(_,k)=>[0,61.1+k*5.39,Math.min(3.11,w-1.52),3.74]),[],2.52);
      sections.set(w,h.geometry);
    }else sl(n,sections.get(w),_e,x,0,-368.30);
    for(const d of cn)C(n,Qe,x+d*(w/2-.22),109.7,-368.47,.44,106,.34);
  }
  C(n,Qe,-213.635,109.7,-367.04,5.87,106,2.52);
  C(n,Qe,215.36,109.7,-367.04,2.42,106,2.52);
  // The lower turn-up closes the gap between each pair of split tongues.
  for(const x of Ia)C(n,Be,x,60.55,-365.52,39.5,7.7,.52);
  // Lower hems form individual open pockets. The S6 tongue reaches down
  // to the PSU shelf. GPU tongues bottom 7.15 mm higher and come out in pairs.
  function guide(x,w,base,top){
    const h=top-base,outer=w+1.48;
    C(n,Be,x,(base+top)/2,-363.19,outer,h,.22);
    for(const d of cn)C(n,Qe,x+d*(w/2+.37),(base+top)/2,-364.54,.74,h,2.48);
    if(base>45)C(n,Qe,x,base-.32,-364.43,outer,.64,2.7);
  }
  for(const x of Ia)for(const d of cn)guide(x+d*10.95,12.46,52.03,56.65);
  guide(s6,11.42,45,52.39);
  // The rail lies behind the shield. Its true through bores line up with both
  // H100 notches and with the single raised shoulder under the taller S6 ear.
  const seats=Ia.flatMap(x=>cn.map(d=>[x+10*d,-367.3,1.4]));
  seats.push([s6,-368,1.63],...blank.map(([x])=>[x,-367.3,1.4]));
  netSheet(n,Qe,0,163.275,0,rect(-216.57,216.57,-373.1,-365.62),[],seats,1.15,'y');
  netSheet(n,_e,s6,164.175,-368,rect(-7.86,7.86,-3.88,2.38),[],[[0,0,1.63]],.65,'y');
  for(const [x,z,r] of seats){
    const q=r+.58;
    netSheet(n,Be,x,161.8,z,[[-q,-1],[-1,-q],[1,-q],[q,-1],[q,1],[1,q],[-1,q],[-q,1]],[],[[0,0,r]],1.8,'y');
  }
  for(const [x] of blank)guide(x,11.42,45,55.6);
  L_(n);
}

function I_() {
  return hi(111, 58, 14, (c) => {
    c.fillStyle = "#f5f5f3";
    c.fillRect(0, 0, 111, 58);
    c.strokeStyle = "#45474d";
    c.lineWidth = .24;
    c.strokeRect(1, 1, 86, 27.5);
    c.strokeRect(1, 1, 43, 17.7);
    c.strokeRect(44, 18.7, 43, 9.8);
    function line(text, x, y, size, width, style="") {
      c.font = style+" "+size+"px Arial,sans-serif";
      c.fillText(text, x, y, width);
    }
    c.fillStyle = "#29274d";
    c.font="6.55px Georgia,serif";c.fillText("S",4,7);
    c.font="5.33px Georgia,serif";c.fillText("UPERMICR",7.6,7,28.2);
    c.font="bold 1.62px Arial";c.fillText("®",40.1,3.12);
    c.fillStyle = "#c21f38";
    c.beginPath(); c.arc(38.2, 5.2, 1.94, 0, 2*Math.PI); c.fill();
    c.fillStyle = "#202229";
    line("Model No. (型號)  PWS-2K08A-1R", 3, 10, 2.25, 39);
    line("Switching Power Supply", 9.5, 13, 2.25, 31);
    line("交換式電源供應器", 13.7, 15.6, 1.9, 25);
    line("最大總功率  如下表列", 13, 18, 1.8, 25);
    const rows = (x,y,lines) => lines.forEach((text,i)=>line(text,x,y+i*1.6,1.38,41));
    line("AC INPUT RATING  交流輸入", 44.6, 3.15, 1.83, 40, "bold");
    rows(44.6,5,["1800 W    200–220 V~    10–9.8 A    50–60 Hz","1980 W    220–230 V~    10–9.8 A    50–60 Hz","2000 W    230–240 V~    10–9.8 A    50–60 Hz"]);
    line("DC INPUT RATING", 44.6,11.5,1.8,40,"bold");
    rows(44.6,13.4,["直流輸入  230–240 V ⎓ 10–9.8 A","2000 W   (Only for China)"]);
    line("AC INPUT RATING  交流輸入", 1.55, 20.55, 1.74, 41, "bold");
    line("DC OUTPUT RATING  直流輸出", 44.6, 20.55, 1.74, 41, "bold");
    rows(1.55,22.45,["1000 W   100–127 V~   12–9 A     50–60 Hz","1800 W   200–220 V~   10–9.8 A  50–60 Hz","1980 W   220–230 V~   10–9.8 A  50–60 Hz","2000 W   230–240 V~   10–9.8 A  50–60 Hz"]);
    rows(44.6,22.45,["1000 W   +12 V ⎓ 83 A      +12 Vsb ⎓ 3.5 A","1800 W   +12 V ⎓ 150 A    +12 Vsb ⎓ 3.5 A","1980 W   +12 V ⎓ 165 A    +12 Vsb ⎓ 3.5 A","2000 W   +12 V ⎓ 166 A    +12 Vsb ⎓ 3.5 A"]);
    line("CAUTION! HAZARDOUS AREA", 1, 31.3, 2.45, 36, "bold");
    line("Achtung!", 38, 31.3, 2.45, 34, "bold");
    ["High voltage inside the enclosure.","Disconnect the supply before servicing.","No user-serviceable parts inside.","Contact a qualified service technician."].forEach((s,j)=>line(s,1,33.7+2.1*j,1.75,35));
    ["Gefährliche Spannung im Gerät.","Vor der Wartung vom Netz trennen.","Das Gehäuse geschlossen halten.","Wartung nur durch Fachpersonal."].forEach((s,j)=>line(s,38,33.7+2.1*j,1.75,36));
    line("Débrancher le cordon d’alimentation avant toute intervention sur cet appareil.", 1, 42.6, 1.75, 77);
    line("危險電壓  請勿自行拆開電源供應器", 17, 45.3, 1.9, 52);
    line("設備維護應由合格技術人員進行", 18, 47.5, 1.9, 52);
    line("警告！危險區域  非維修人員請勿任意打開上蓋，以免觸電。", 1, 51, 2.12, 85);
    line("made in Taiwan    台灣製造       製造商：肯微科技股份有限公司", 1, 54.45, 2.27, 88);
    line("3670-000902-01100F                                               FACTORY ID 7", 1, 56.75, 1.25, 88);
  });
}
function psuHead(g,x,y,z,r) {
  yt(g,Be,x,y,z,r*1.16,.22,"z",16);
  yt(g,_e,x,y,z-.24,r,.38,"z",16);
  yt(g,Qe,x,y,z-.46,r*.79,.12,"z",14);
  for (let k=0;k<2;k++) C(g,je,x,y,z-.55,r*1.24,r*.25,.1).rotation.z=.48+k*Math.PI/2;
}
function U_(n) {
  const t = Xe(n,16.7,0,0);
  C(t,We,0,0,-.33,36.4,36.4,.5,.24);
  yt(t,ps,0,0,-.64,17.5,.24,"z",36);
  for(let j=0;j<7;j++){
    const a=j*Math.PI*2/7;
    C(t,ze,10.55*Math.cos(a),10.55*Math.sin(a),-.97,11.5,5.05,.38,.18).rotation.z=a+.47;
  }
  yt(t,Be,0,0,-1.26,8.5,.5,"z",24);
  // The stamped guard has six sector openings with a solid centre.
  const plate=new Zs();
  plate.moveTo(-18.55,-19.15);plate.lineTo(18.55,-19.15);plate.lineTo(18.55,19.15);plate.lineTo(-18.55,19.15);plate.closePath();
  for (let j=0;j<6;j++){
    const cut=new Gs(), a=j*Math.PI/3-Math.PI/6, b=a+Math.PI/3;
    cut.absarc(0,0,17.15,b-.067,a+.067,true);
    cut.absarc(0,0,8.12,a+.142,b-.142,false);
    cut.closePath();plate.holes.push(cut);
  }
  sl(t,new vs(plate,{depth:.92,bevelEnabled:false,curveSegments:12}),_e,0,0,-2.47);
  for(const x of cn) for(const y of cn)psuHead(t,x*15.42,y*15.48,-2.57,2.18);
}
function N_(n) {
  const t=Xe(n,-16.3,2.8,0);
  C(t,We,0,-.48,11.57,24.91,27.02,.8,.11);
  C(t,ps,0,-.11,11.09,21.1,24.4,.28,.08);
  const rim=new Zs(), socket=new Gs();
  rim.moveTo(-12.5,-14.4);rim.lineTo(12.5,-14.4);rim.lineTo(12.5,12.7);rim.lineTo(-12.5,12.7);rim.closePath();
  socket.moveTo(-9.4,-11.65);socket.lineTo(-9.4,10.94);socket.lineTo(4.2,10.94);
  socket.lineTo(9.4,5.74);socket.lineTo(9.4,-6.45);socket.lineTo(4.2,-11.65);socket.closePath();
  rim.holes.push(socket);
  sl(t,new vs(rim,{depth:15.12,bevelEnabled:true,bevelThickness:.25,bevelSize:.29,bevelSegments:1}),ze,0,0,-4.12);
  for (const y of [-7,0,7]){
    const x=y===0?3.1:-2.9;
    // The protective earth blade reaches the plug before the line contacts.
    const tip=y===0?-1.80:.70;
    C(t,Be,x,y,(11.24+tip)/2,4.79,1.30,11.24-tip,.13);
    C(t,_e,x,y,tip-.078,4.46,.98,.24,.09);
    C(t,We,x,y,10.92,5.86,1.88,.24,.085);
  }
  yt(n,je,-32.1,11.3,-.6,2.3,1.4,"z",16);
  yt(n,0x30463a,-32.1,11.3,-1.31,1.47,.45,"z",12);
  psuHead(n,-13.8,-15.4,-.68,2.1);
  // The release button drives a narrow neck through the black guide.
  const guide=[[-35.55,-18.12],[-35.12,-18.55],[-17.42,-18.55],[-17,-18.13],
    [-17,-12.49],[-17.45,-12.04],[-35.12,-12.04],[-35.55,-12.47],
    [-35.55,-13.73],[-25.35,-13.73],[-25.35,-17.47],[-35.55,-17.47]];
  netSheet(n,We,0,0,-.595,guide,[],[],.99);
  C(n,We,-34.08,-15.6,-.865,2.94,3.74,.45);
}
// PWS-2K08A-1R. The face, inlet and edge card have independent datums.
// The tray and its folded lid span 38.2 mm, from chassis y=2.8 to 41.
function psuLid(t) {
  const lid=new Zs(),fingers=[1.25,10.15,19.05,27.95];
  lid.moveTo(-35.49,-90.32);lid.lineTo(-3.62,-90.32);lid.lineTo(-3.62,-69.53);
  lid.lineTo(34.82,-69.53);lid.lineTo(34.82,-90.32);lid.lineTo(35.49,-90.32);
  lid.lineTo(35.49,93.99);lid.lineTo(-35.49,93.99);
  lid.lineTo(-35.49,14.85);lid.lineTo(-33.54,14.85);
  lid.lineTo(-33.54,6.1);lid.lineTo(-35.49,6.1);lid.closePath();
  // One L-shaped drawn pocket carries both pieces of paper below the steel.
  const pocket=new Gs();
  pocket.moveTo(-28.35,-59.2);pocket.lineTo(-5.85,-59.2);
  pocket.quadraticCurveTo(-3.62,-59.2,-3.62,-57.1);pocket.lineTo(-3.62,-33.55);
  pocket.quadraticCurveTo(-3.62,-31.45,-1.52,-31.45);pocket.lineTo(28.35,-31.45);
  pocket.quadraticCurveTo(30.45,-31.45,30.45,-29.35);pocket.lineTo(30.45,87.95);
  pocket.quadraticCurveTo(30.45,90.05,28.35,90.05);pocket.lineTo(-28.35,90.05);
  pocket.quadraticCurveTo(-30.45,90.05,-30.45,87.95);pocket.lineTo(-30.45,-57.1);
  pocket.quadraticCurveTo(-30.45,-59.2,-28.35,-59.2);pocket.closePath();
  lid.holes.push(pocket);
  C(t,Qe,0,15.97,29.38,62,.46,122.9,.16);
  C(t,Qe,-17.1,15.97,-46.01,27.9,.46,27.88,.16);
  for(const [x,z,r] of [[7.3,-37.8,1.85],[22.8,-37.8,1.85],[-31,-86.7,2.64]]){
    const hole=new Gs();hole.absarc(x,z,r,0,2*Math.PI,false);lid.holes.push(hole);
  }
  // Each spring is a continuous bent strip returning under the punched lid.
  // The four crowns stay on the fan side of the under-board connector.
  const strip=new Zs();
  strip.moveTo(-6.6,16.21);strip.lineTo(-5.3,16.21);
  strip.bezierCurveTo(-3.6,16.21,-2.36,18.37,-.4,18.37);
  strip.bezierCurveTo(2.4,18.37,4.15,16.21,5.68,16.21);
  strip.lineTo(6.61,16.21);strip.lineTo(6.61,15.95);strip.lineTo(5.68,15.95);
  strip.bezierCurveTo(4.15,15.95,2.4,18.11,-.4,18.11);
  strip.bezierCurveTo(-2.36,18.11,-3.6,15.95,-5.3,15.95);
  strip.lineTo(-6.6,15.95);strip.closePath();
  const beam=new vs(strip,{depth:4.96,bevelEnabled:false,curveSegments:16});
  for(const x of fingers){
    const cut=new Gs(),z=-49.68;
    cut.moveTo(x-3.06,z-6.23);cut.lineTo(x+3.06,z-6.23);
    cut.lineTo(x+3.06,z+6.23);cut.lineTo(x-3.06,z+6.23);cut.closePath();
    lid.holes.push(cut);
    sl(t,beam,kt(0xd2d4d5,.82,.22),x+2.48,0,z).rotation.y=-Math.PI/2;
  }
  sl(t,new vs(lid,{depth:.51,bevelThickness:.14,bevelSize:.14,bevelSegments:1,curveSegments:6}),kt(0xb7bfc5,.6,.45),0,16.86,0).rotation.x=Math.PI/2;
  C(t,ps,14.6,15.34,-49.68,34,.24,14.2);
  for(const x of [7.3,22.8])yt(t,x>10?0x785033:ps,x,15.24,-37.8,1.98,.18);
  ds(t,-31,16.8,-86.7,2.16);
  // Slotted black fan shroud and the folded strip at its inboard edge.
  const vents=[];
  for(const x of [3.6,27.6])for(const [z,l] of [[-87.96,2.62],[-80.43,7.08],[-72.98,2.68]])
    vents.push([x,z,6.02,l]);
  C(t,ps,15.6,16.29,-80.06,38.18,.16,20.68);
  netSheet(t,ze,0,16.98,0,[[-3.45,-90.47],[34.65,-90.47],[34.65,-69.7],[-3.45,-69.7]],vents,[],1.2,'y');
  C(t,_e,15.6,17.08,-66.81,35.2,.19,5.43,.09);
  const rating=I_();
  rating.metalness=.055;rating.roughness=.73;
  Le(t,rating,0,16.32,32.8,111,58,"spine");
  const serial=hi(34,24,15,c=>{
    c.fillStyle="#f6f6f4";c.fillRect(0,0,34,24);c.fillStyle="#24272b";
    c.font="bold 3.4px Arial";c.fillText("PWS-2K08A-1R",2.2,3.9,30);
    c.font="2.55px Arial";c.fillText("672042370757",7,11.3);c.fillText("REV.  1.0",20,15.2);
    c.fillText("P2K08CJ45BB0022",3.3,19,28);
    for(const [x,y,w] of [[3.8,4.8,26],[3.8,12,12],[1.6,19.6,31]]){
      for(let i=0;i<w-.4;i+=.58)c.fillRect(x+i,y,Math.sin(i*11.53+i*i*7.32)>.14?.42:.2,3.58);
    }
  });
  serial.metalness=.055;serial.roughness=.73;
  Le(t,serial,-17.15,16.32,-41.1,34,24,"spine");
  const mark=hi(13,13,16,c=>{
    c.fillStyle=c.strokeStyle='#b9771d';c.lineWidth=1.53;
    for(const s of [0,Math.PI]){
      c.save();c.translate(6.5,6.5);c.rotate(s);
      c.beginPath();c.arc(0,0,5.16,.06,Math.PI-.24);c.stroke();
      c.beginPath();c.moveTo(-6.46,1.83);c.lineTo(-5.32,-.36);c.lineTo(-3.76,1.58);c.closePath();c.fill();c.restore();
    }
    c.font='bold italic 6.2px Arial';c.fillText('20',3.06,8.87,6.96);
  });
  mark.alphaTest=.4;
  Le(t,mark,-22.6,17.08,-66.75,13,13,'spine');
  const warning=hi(10,10,16,c=>{
    c.fillStyle="#f5f5f4";c.fillRect(0,0,10,10);c.strokeStyle="#35383b";c.lineWidth=.41;
    c.beginPath();c.moveTo(5,.95);c.lineTo(9.15,8.38);c.lineTo(.85,8.38);c.closePath();c.stroke();
    for(let x of [3.85,5,6.15]){c.beginPath();c.moveTo(x,6.9);c.bezierCurveTo(x+.95,5.6,x-.7,5.5,x,4.35);c.stroke();}
  });
  Le(t,warning,-10,17.08,-80,9.1,9.1,"spine");
}
function F_() {
  const t=new Oe();
  const sleeve=(g,mat,w,h,z,d,y=0)=>{
    const u=w/2,b=y-h/2,a=y+h/2,k=.64;
    // The bolt travels laterally through a common notch in the bezel and liner.
    const edge=[[-u+k,b],[u-k,b],[u,b+k],[u,a-k],[u-k,a],[-u+k,a],[-u,a-k],
      [-u,-13.73],[-25.35,-13.73],[-25.35,-17.47],[-u,-17.47],[-u,b+k]];
    netSheet(g,mat,0,0,z,edge,[[-16.3,1.95,25.78,27.88]],[],d);
  };
  // The C14 opening stays at the inlet datum, even in the offset inner sleeve.
  sleeve(t,We,69.5,36.55,-85.45,10.08,-2.105);
  C(t,We,-30.05,-15.6,-84.22,9.4,3.74,7.62);
  C(t,We,0,-2.55,2.43,69.54,35.41,165.68,.56);
  C(t,Qe,0,-20.79,1.84,71.3,.82,184.68,.32);
  for(const d of cn){
    const holes=d<0?[[-85,10.2,1.2],[-85,-15.1,1.2],[-61,-16.1,1.2],[-53.9,-16.1,1.2]]:
      [[-85,6.9,1.2],[-85,-7.5,1.2],[-61,-1.1,1.83],[82,1.7,1.2]];
    const wall=[[-90.5,-20.47],[94.18,-20.47],[94.18,15.42],[-90.5,15.42]];
    // Stamped split beside the fan. The shallow return ends under the screw.
    if(d<0){
      const port=[[-90.5,-13.73],[-88.03,-13.73],[-88.03,-17.47],[-90.5,-17.47]];
      netSheet(t,Qe,-35.22,0,0,[...wall,...port],[],holes,.86,'x');
    }
    else{
      const lip=[[-90.5,9.42],[-85,9.42],[-69,-1.56],[-69,-4.33],[-64.43,-4.33],[-64.43,-8.75],[-57.8,-8.75],[-57.8,-20.47]];
      netSheet(t,Qe,35.22,0,0,[...lip,...wall.slice(1)],[],holes.slice(2),.86,'x');
      netSheet(t,kt(0xbfc7c9,.49,.46),35.07,0,0,[wall[0],...lip],[],holes.slice(0,2),.77,'x');
    }
    C(t,Be,d*35.14,15.53,1.82,.89,.23,184.6);
    C(t,_e,d*35.18,15.97,1.82,.96,.65,184.6,.17);
    if(d>0){
      yt(t,_e,35.53,-1.1,-61,1.64,.39,'x',16);
      for(let j=0;j<2;j++)C(t,Be,35.76,-1.1,-61,.13,.47,2.41).rotation.x=.61+j*Math.PI/2;
    }
  }
  C(t,Be,-34.64,16.24,10.48,1.93,.34,8.8);
  C(t,_e,-34.68,16.51,9.62,1.77,.36,6.81,.12);
  const seal=hi(8,35,10,c=>{
    c.fillStyle='#edeeeb';c.fillRect(0,0,8,35);c.fillStyle='#474b51';
    c.translate(0,35);c.rotate(-Math.PI/2);c.font='italic 2.89px Arial';
    c.fillText('TO KEEP WARRANTY',1,3.28,33);c.fillText('PLS DO NOT REMOVE',1,6.78,33);
  });
  Le(t,seal,-35.74,-2.61,89.73,8,35,'left');
  psuLid(t);
  // A single stamped output screen, two rows of seven rectangular openings.
  C(t,We,0,1.9,85.6,68.5,26,.72);
  C(t,0xc9b946,-20.9,8.6,88,25.6,12.1,3.7,1.1);
  C(t,rl,-20.9,1.77,88.07,25.8,1.44,4.42,.16);
  C(t,rl,12,2.5,87.2,34,21.9,1.1);
  for(const x of [-6.7,1.6,10.2,26.9])C(t,ze,x,3,89,1.4,21.2,3.5);
  for(const j of [0,1])vh(t,j?kt(0x983432):kt(0xc6a458),.87,[[5,13-j*2,89.5],[13,8-j*2,90],[20,8.9-j*2,90],[28,13.9-j*2,89]]);
  for(const x of [16.9,19.15,21.4,26.3,28.55,30.8])for(const y of [-.62,1.86]){
    yt(t,Be,x,y,88.03,.94,.63,'z',10);yt(t,Qe,x,y,88.4,.57,.26,'z',10);
  }
  const windows=[];
  for(let j=0;j<7;j++)for(const y of [1.04,10.59])windows.push([-28.8+9.6*j,y,8.02,8.08]);
  netSheet(t,_e,0,0,93.59,[[-35,-6.3],[35,-6.3],[35,16.25],[-35,16.25]],windows,[],1.18);
  C(t,rl,0,-9.5,89.9,68.25,1.85,9.1,.3);
  for(let j=0;j<8;j++){
    const x=-15.4+4.59*j;
    yt(t,Be,x,-8.46,91,1.52,.35,"y",12);
    yt(t,_e,x,-8.18,91,1.08,.38,"y",12);
  }
  // Continuous dielectric tongue with keyed shoulders, seven signal fingers
  // and two isolated high-current lands. The black separations are mask gaps.
  C(t,0xbdb271,0,-9.5,98.18,60.3,1.84,8.42,.55);
  C(t,rl,0,-9.5,94.94,60.3,1.92,1.65,.19);
  for (const d of cn){
    const y=-9.5+d*.982;
    for(const x of supplySignals)C(t,_h,x,y,98.31,1.64,.14,6.92,.06);
    for (const x of supplyLands)C(t,_h,x,y,98.31,19.12,.14,6.92,.06);
    for(const x of [-31.15,31.15])yt(t,Qe,x,y,91.27,1.97,.35,"y",12);
  }
  const e=Xe(t,0,0,-92.4);
  sleeve(e,_e,72.6,39.2,.9,2);
  U_(e);N_(e);
  return t;
}
function O_(n, t) {
  const e = hi(4, 4, 10, (l) => {
      ((l.fillStyle = "#bfc9ce"),
        l.fillRect(0, 0, 4, 4),
        (l.fillStyle = "#edf0ef"),
        l.fillRect(0.44, 0.72, 3.1, 3.1),
        (l.fillStyle = "#172026"),
        l.fillRect(0.44, 0.36, 3.1, 3.1),
        (l.fillStyle = "#455059"),
        l.fillRect(0.7, 2.85, 2.6, 0.61));
    }),
    i = hi(1, 7, 12, (l) => {
      ((l.fillStyle = "#124535"),
        l.fillRect(0, 0, 1, 7),
        (l.fillStyle = "#e1b556"),
        l.fillRect(0.13, 0, 0.74, 6.65),
        (l.fillStyle = "#fff3bc"),
        l.fillRect(0.14, 0, 0.14, 6.65));
    });
  D_(n,t.get("cover-1"));expansionBoard(makePart(t,"daughter-1"));
  const template=new Oe();
  passiveH100(template,i);
  for (const [l,h] of Ia.entries()) {
    const u=template.clone();u.position.set(h,108,-230); t.set('gpu-'+(l+1),u);
    registerSocket(Xe(u,11.92,42,134.78),10.2,20.04,0,'wire-'+(21+l)+'/b');
  }
  buildLinks(t);
  const a = connectX7(i,e); rearAIOM(t,n);
  t.set("nic-1",a);
  // WEEE p.19 shows two separate PSU roofs flanking the central I/O bay.
  // The S5–S8 cable ends occupy this opening, even when the cutaway is off.
  // Window margins and inward return flanges follow the modelled envelope.
  const roof=cutGroup(n,"rearShelf");
  for(const d of cn){
   // Only punch holes that actually land on a PSU roof. The inner left
   // bracket foot comes away with the AOM above the I/O opening.
   const seats=daughterMounts.filter(([x])=>Math.sign(x)===d && Math.abs(x)>62);
   const outline=[[63.5,-366.5],[214,-366.5],[214,-165],[205,-165],[205,-159],[203,-157],[194,-157],[192,-159],[192,-165],[72,-165],[72,-168.5],[62,-168.5],[62,-196],[63.5,-196]];
   const lip=d>0?[[201.7,-271,20.6,67]]:[];
   netSheet(roof,Be,0,44.5,0,outline.map(([x,z])=>[d*x,z]),lip,seats.map(([x,z])=>[x,z,1.61]),1,'y');
   for(const [x,z,angle] of seats)if(angle!==undefined)daughterSeat(roof,x,z);
  }
  daughterCatch(roof);
  // Relief above the two jack blocks lets the AOM lift clear of the rear window.
  netSheet(roof,Be,0,44.5,0,[[-63.5,-366.5],[63.5,-366.5],[63.5,-350],[60,-350],[60,-363.05],[24.4,-363.05],[24.4,-350],[-63.5,-350]],[],[],1,'y');
  // The four catches extend towards -X. Form a return shoulder on each
  // left rail with a recess behind it. The two rightmost walls are plain.
  for(const x of [-64,213.5])C(n,Qe,x,23.5,-267,1,41,197);
  for(const [i,x] of [-213.5,-139,64,139].entries()){
   const h=psuCentres[i],side=x-.5,lip=h-36.45,back=Math.min(x+.5,h-36.96);
   const wall=[[-365.5,3],[-168.5,3],[-168.5,44],[-365.5,44],[-365.5,10.35],[-357.9,10.35],[-357.9,6.45],[-365.5,6.45]];
   netSheet(n,Qe,x,0,0,wall,[],[],1,'x');
   const seat=[[side,-364.95],[lip-.33,-364.95],[lip,-364.52],[lip,-363.50],[back,-363.50],[back,-357.9],[side,-357.9]];
   netSheet(n,Ce,0,8.4,0,seat,[],[],3.9,'y');
  }
  const c = F_(e);
  for (const [l, h] of psuCentres.entries()) {
    const id='psu-'+(l+1),u=new Oe();
    u.position.set(h,24,-270);t.set(id,u);
    const body=joint(u,id+'/engage',0,0,0,(g,p)=>{
     g.position.z-=13*p;joints.get(id+'/release')?.apply();
    },[0,0,-95]);
    body.add(c.clone());
    target(n,id+'/bay',h,24,-365.5);
    target(body,id+'/input',-16.3,2.8,-96.7);
    target(body,id+'/rail',0,16.32,10);
    target(body,id+'/pins',0,-8.5,100);
    const face=Xe(body,0,0,-92.4);
    Nn(face,'AC '+(l+1),'#111a21',-25,16.78,-.32,10.54,3.05,'rear');
    // The rear pull ring folds down over the fan guard. Its two pivots stay fixed.
    for(const d of cn){
      yt(face,Be,16.7+d*16.3,3.4,-4.3,2.6,2.1,'x',12);
      C(face,Qe,16.7+d*16.3,3.4,-2.3,1.8,6.1,4.8,.5);
    }
    const handle=joint(face,id+'/handle',16.7,3.4,-4.3,(g,p)=>g.rotation.x=1.25*p,[0,-19.2,-3.8]);
    vh(handle,_e,1.28,[[-16.2,0,0],[-16.4,-2.1,-3.2],[-16.4,-14.1,-3.9],[-15,-17.8,-3.9],[-12.6,-19,-3.9],[0,-19.2,-3.9],[12.6,-19,-3.9],[15,-17.8,-3.9],[16.4,-14.1,-3.9],[16.4,-2.1,-3.2],[16.2,0,0]]);
    yt(handle,Be,0,-19.2,-3.9,1.49,20.4,'x',16);
    // MNL-2614 p.49. A hand operates the red release only on extraction.
    // The concealed spring tongue can also ride over the bay's stop by itself.
    const tongue=Xe(face,-27.65,-15,-3.5);tongue.userData.joint=true; tongue.name='PSU spring latch';
    const latch=joint(face,id+'/release',-27.65,-15,-3.5,(g,p)=>{
     const travel=-body.position.z;
     const ride=Ze(travel,.24,1.69)*(1-Ze(travel,7.8,11.64));
     g.position.x+=5.5*p;
     tongue.position.x=-27.65+5.5*Math.max(p,ride);
    },[.61,0,-7.73]);
    const wine=kt(0x682838,.11,.52);
    C(latch,wine,0,0,-1.9,10.6,5.3,8.4,.7);
    const lip=new Zs();
    for(const [k,[x,y]] of [[-4.9,-1.83],[-4.02,-2.74],[4.02,-2.74],[4.9,-1.83],[4.9,1.83],[4.02,2.74],[-4.02,2.74],[-4.9,1.83]].entries())lip[k?'lineTo':'moveTo'](x,y);
    lip.closePath();
    sl(latch,new vs(lip,{depth:1.46,bevelThickness:.14,bevelSize:.12,bevelSegments:1}),wine,.6,0,-7.21);
    for(let j=-2;j<=2;j++)C(latch,wine,.6+j*1.67,0,-7.51,.44,4.24,.47,.09);
    C(tongue,Be,-4.08,-.6,2.65,.98,2.56,.70);
    C(tongue,Be,-6.3,-.6,5.3,5.5,3.1,4.6);
  }
}
