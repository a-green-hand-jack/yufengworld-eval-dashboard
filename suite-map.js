const swatches = ["#2755ff","#d45917","#008379","#8b44bf","#1885ab","#c04478","#727311","#7259de"];

function corners(box) {
  const [n0,n1] = box.north, [e0,e1] = box.east;
  return [[n0,e0],[n1,e0],[n1,e1],[n0,e1]];
}

function gateCorners(gate) {
  const [n,e,h] = gate.position, a = gate.heading_deg*Math.PI/180;
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[
    n-i*gate.width_m*Math.sin(a)/2, e+i*gate.width_m*Math.cos(a)/2, h+j*gate.height_m/2
  ]);
}

export function suiteMap(scene) {
  if (!scene) return "";
  const paths = Object.values(scene.ref_trajectories || {}).filter(p=>p.length>2);
  const moving = Object.values(scene.goal_tracks || {});
  const targets = Object.values(scene.goals || {}).map(g=>g.point);
  const gates = (scene.gates || []).map(gateCorners);
  const course = [...paths.flatMap(p=>p.map(q=>q.slice(1))),...moving.flat(),...gates.flat(),
    ...Object.values(scene.starts || {}),...targets];
  if (!course.length) return "";
  const boxes = scene.boxes || [];
  const project = ([n,e,h=0]) => [.88*n+.475*e,.68*(.88*e-.475*n)-.733*h];
  const field = boxes.flatMap(b=>corners(b).flatMap(([n,e])=>[[n,e,b.bottom],[n,e,b.top]]));
  const bounds = points => {
    const xy = points.map(project);
    const x = xy.map(p=>p[0]), y = xy.map(p=>p[1]);
    return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
  };
  const [x0,y0,x1,y1] = bounds(course);
  const [a,b,c,d] = bounds([...course,...field]);
  const fit = (w,h) => Math.min(416/Math.max(1,w),223/Math.max(1,h));
  const scale = Math.max(fit(c-a,d-b),fit(x1-x0,y1-y0)*.71);
  const center = (lo,hi,start,end,limit) =>
    Math.min(start+limit/scale,Math.max(end-limit/scale,(lo+hi)/2));
  const cx = center(a,c,x0,x1,218), cy = center(b,d,y0,y1,123);
  const xy = p => {
    const [x,y] = project(p);
    return [(240+(x-cx)*scale).toFixed(1),(135+(y-cy)*scale).toFixed(1)];
  };
  const shape = pts => pts.map(p=>xy(p).join(",")).join(" ");
  const face = (pts,shade) => `<polygon class="map-${shade}" points="${shape(pts)}"/>`;
  const north = course.map(p=>p[0]), east = course.map(p=>p[1]);
  const lo = Math.min(...north), hi = Math.max(...north), right = Math.max(...east);
  const depth = box => project(corners(box)[3])[1];
  const solids = [...boxes].sort((l,r)=>depth(l)-depth(r)).map(box=>{
    const base = corners(box);
    const low = base.map(pt=>[...pt,box.bottom]), high = base.map(pt=>[...pt,box.top]);
    const spans = box.north[0] <= lo && box.north[1] >= hi;
    const alpha = spans && box.bottom > 0 ? .08 :
      (spans && box.east[0] >= right || box.north[1] <= lo) ? .32 : 1;
    return '<g opacity="'+alpha+'">'+face([low[0],low[3],high[3],high[0]],"side")+
      face([low[2],low[3],high[3],high[2]],"front")+face(high,"roof")+"</g>";
  });
  const pin = ([x,y],r,fill,stroke) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2.6"/>`;
  const trails = paths.map((path,i)=>{
    const color = swatches[i%swatches.length], pts = path.map(q=>q.slice(1));
    const line = "M"+shape(pts);
    return `<path d="${line}" stroke="var(--map-halo)" stroke-width="6"/>
      <path d="${line}" stroke="${color}" stroke-width="3.3"/>
      ${pin(xy(pts[0]),5.6,"white",color)}
      <circle r="5.8" fill="${color}" stroke="white" stroke-width="2.2" class="map-pilot">
        <animateMotion path="${line}" dur="8s" repeatCount="indefinite"/>
      </circle>`;
  });
  return `<svg class="suite-map" viewBox="0 0 480 270" aria-hidden="true">
    <g stroke="var(--map-seam)" stroke-width="1" stroke-linejoin="round">${solids.join("")}</g>
    <g fill="none" stroke-linejoin="round" stroke-linecap="round">
      ${moving.map(track=>`<polyline points="${shape(track)}" stroke="#0a9781" stroke-dasharray="4 6" stroke-width="3"/>`).join("")}
      ${gates.map(pts=>`<polygon points="${shape(pts)}" stroke="#d67b21" stroke-width="3.8"/>`).join("")}
      ${trails.join("")}
    </g>
    ${targets.map(pt=>pin(xy(pt),7,"#0b9481","white")).join("")}
  </svg>`;
}
