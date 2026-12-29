function airport() {
  const T = THREE,
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 700);
  const canvas = document.querySelector("#view"),
    gl = canvas.getContext("webgl2", { antialias: true });
  const renderer = gl
    ? new T.WebGLRenderer({ canvas, context: gl, antialias: true })
    : null;
  const sky = 0xb6e0fa,
    grass = 0x8dbd60,
    road = 0x536273,
    white = 0xf9fcff,
    navy = 0x123469,
    blue = 0x1262d8,
    lime = 0xcefc36,
    glass = 0x377794,
    gold = 0xffbd25;
  scene.background = new T.Color(sky);
  scene.fog = new T.Fog(sky, 225, 350);
  scene.add(new T.HemisphereLight(0xfffaff, 0xb0cbff, 1.88));
  const sun = new T.DirectionalLight(0xffefd7, 2.1);
  sun.position.set(-45, 85, 40);
  scene.add(sun);
  if (gl) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, {
      left: -68,
      right: 68,
      top: 60,
      bottom: -60,
      far: 220,
    });
    sun.shadow.normalBias = 0.056;
  }
  const cube = new T.BoxGeometry(),
    mats = {},
    geos = {},
    fixed = new T.Group();
  scene.add(fixed);
  function group(p, x, y, z) {
    let a = new T.Group();
    p.add(a);
    a.position.set(x, y, z);
    return a;
  }
  function obj(p, c, x, y, z, w, h, d, g = cube) {
    let m = (mats[c] ??= new T.MeshStandardMaterial({
      color: c,
      roughness: 0.83,
      flatShading: true,
    }));
    let a = new T.Mesh(g, m);
    a.scale.set(w, h, d);
    a.position.set(x, y, z);
    a.castShadow = h > 0.16;
    a.receiveShadow = true;
    p.add(a);
    return a;
  }
  const box = obj;
  function cyl(p, c, x, y, z, w, h, d, t = 1, n = 12) {
    let k = t + "_" + n;
    return obj(
      p,
      c,
      x,
      y,
      z,
      w,
      h,
      d,
      (geos[k] ??= new T.CylinderGeometry(0.5 * t, 0.5, 1, n)),
    );
  }
  function label(p, s, x, y, z, w, h, ang = 0, bg = "#102b4b", fg = "white") {
    let a = document.createElement("canvas");
    a.width = 512;
    a.height = 128;
    let q = a.getContext("2d");
    q.fillStyle = bg;
    q.fillRect(0, 0, 512, 128);
    q.fillStyle = fg;
    q.textAlign = "center";
    q.font = "900 100px Arial";
    q.fillText(s, 256, 100, 480);
    let m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(a),
        side: T.DoubleSide,
      }),
    );
    p.add(m);
    m.position.set(x, y, z);
    m.rotation.y = ang;
    return m;
  }
  let seed = 123,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let B = (...a) => box(fixed, ...a);
  B(grass, 0, -0.55, 0, 500, 1, 500);
  for (let i = 0; i < 130; i++) {
    let x = rand() * 340 - 170,
      z = rand() * -85 - 60,
      h = rand() ** 3 * 25 + 2;
    B([0xbecfda, 0xe6edf2, 0x6a9aba][i % 3], x, h / 2, z, 5, h, 6);
    for (let y = 2; y < h; y += 2) B(0x5586a5, x, y, z, 5.1, 0.7, 6.1);
  }
  B(0x57b8d1, 0, 0, -54, 400, 0.06, 11);
  for (let i = 0; i < 520; i++) {
    let x = rand() * 260 - 130,
      z = i < 370 ? -46 - rand() * 2 : rand() * 32 - 5;
    if (i >= 370) x = (i % 2 ? 1 : -1) * (51 + rand() * 12);
    let h = 1 + rand() * 2.5;
    cyl(
      fixed,
      [0x347756, 0x57943d, 0x256b50][i % 3],
      x,
      h / 2,
      z,
      h * 0.7,
      h,
      h * 0.7,
      0.15,
      6,
    );
  }
  for (let z of [-35, -20, 34]) {
    let w = z == -35 ? 12 : 7;
    B(road, 0, 0.01, z, 360, 0.1, w);
    for (let s of [-1, 1])
      B(white, 0, 0.08, z + s * (w / 2 - 0.45), 360, 0.03, 0.13);
    if (z != -35) B(gold, 0, 0.09, z, 350, 0.035, 0.15);
    else for (let x = -130; x < 130; x += 6) B(white, x, 0.09, z, 3, 0.04, 0.3);
  }
  for (let x of [-45, 12, 43]) {
    B(road, x, 0.018, -24, 7, 0.1, 19);
    B(gold, x, 0.09, -24, 0.14, 0.035, 18);
  }
  for (let i = 0; i < 10; i++) B(white, -28, 0.1, -39.5 + i, 6, 0.03, 0.55);
  label(fixed, "  2 7  ", -20, 0.14, -35, 7, 3, 0, "#536273").rotation.x =
    -Math.PI / 2;
  B(0xb7babe, -6, 0.025, 11, 78, 0.1, 46);
  for (let i = -40; i < 33; i += 5) B(0x999fa7, i, 0.08, 11, 0.036, 0.01, 46);
  for (let z = -10; z < 33; z += 5) B(0x999fa7, -6, 0.08, z, 78, 0.01, 0.036);
  for (let x of [11, 23, -25]) {
    B(road, x, 0.09, 11, 4, 0.02, 45);
    for (let s of [-1, 1]) B(white, x + s * 1.9, 0.12, 11, 0.1, 0.02, 45);
    for (let z = -11; z < 34; z += 2) B(white, x, 0.12, z, 0.1, 0.02, 1);
  }
  B(gold, 4, 0.13, 10, 0.16, 0.03, 48);
  for (let z of [-9, 9, 27]) {
    B(gold, -6, 0.13, z, 20, 0.03, 0.15);
    for (let s of [-1, 1]) {
      B(white, -11, 0.14, z + 8.3 * s, 19, 0.025, 0.13);
      B(0xe34937, -11, 0.14, z + 8 * s, 19, 0.025, 0.13);
    }
  }
  // pier
  B(glass, -32, 3.55, 12, 11, 7, 48);
  for (let i = 0; i < 4; i++)
    B(0x243f55, -32, 1 + i * 1.65, 12, 11.3, 0.24, 48.2);
  for (let i = 0; i < 33; i++)
    B(0x9ab4c3, -26.4, 3.7, -12 + i * 1.5, 0.24, 7, 0.13);
  for (let i = 0; i < 8; i++) {
    let z = -9 + 6 * i;
    B(white, -32, 7.3, z, 13, 0.55, 5.9);
    B(0x9aaab6, -34, 7.7, z, 3, 0.6, 3);
    for (let j = 0; j < 4; j++)
      B(0x436274, -34, 8.03, z - 1 + j * 0.65, 2.7, 0.1, 0.28);
    B(0x63849a, -29, 7.66, z, 3, 0.2, 4.6);
  }
  for (let i = 0; i < 3; i++) {
    let z = -9 + 18 * i;
    B(white, -22, 2.7, z + 3, 9, 1.55, 1.7);
    B(glass, -22, 2.7, z + 3, 9.1, 0.8, 1.8);
    B(road, -19, 1, z + 3, 0.6, 2, 0.6);
    B(white, -17.5, 2.7, z + 2, 1.6, 1.65, 3);
    label(
      fixed,
      "A0" + (i + 1),
      -26.1,
      5.1,
      z,
      4,
      1.6,
      Math.PI / 2,
      "#192535",
      "#ffdb36",
    );
  }
  function tower(x, z) {
    let p = group(fixed, x, 0, z);
    cyl(p, white, 0, 8, 0, 4, 16, 4, 0.64);
    cyl(p, road, 0, 15, 0, 4, 2, 4, 1.75);
    for (let [y, w, h, c, t] of [
      [16.1, 7.6, 0.5, white, 1],
      [17.6, 6, 2.6, 0x144665, 1.25],
      [19, 8, 0.55, white, 1],
      [19.6, 5, 0.75, road, 1],
      [20.6, 2, 1.5, white, 1],
      [23, 0.2, 4, road, 1],
      [25, 0.4, 0.5, 0xff4821, 1],
    ])
      cyl(p, c, 0, y, 0, w, h, w, t);
    for (let i = 0; i < 12; i++) {
      let a = (i * Math.PI) / 6;
      box(
        p,
        white,
        3.43 * Math.sin(a),
        17.6,
        3.43 * Math.cos(a),
        0.12,
        2.7,
        0.12,
      );
    }
  }
  tower(-39, -9);
  for (let i = 0; i < 5; i++) {
    let x = 36 + i * 12;
    B(0xe2e8eb, x, 3, 12, 11.7, 6, 23);
    B(0x7d95aa, x, 3, 23.6, 10, 5, 0.2);
    B(0x537488, x, 6.1, 12, 12, 0.3, 24);
  }
  for (let z of [-5, 15, 30]) {
    B(road, 17, 5, z, 0.21, 10, 0.21);
    B(road, 17, 10, z, 2.7, 0.8, 0.55);
    B(white, 17, 10, z + 0.3, 2.5, 0.56, 0.1);
  }
  function plane(x, z, a, c = blue, p = fixed) {
    let g = group(p, x, 0, z);
    g.rotation.y = a;
    let body = group(g, 0, 0, 0);
    const tube = (x, r1, r2, l, col) => {
      let o = cyl(body, col, x, 2.05, 0, r1, l, r1, r2 / r1, 20);
      o.rotation.z = -Math.PI / 2;
    };
    tube(0, 1.82, 1.82, 11, white);
    tube(6, 1.82, 1.36, 1, white);
    tube(6.88, 1.36, 0.62, 0.76, white);
    tube(7.36, 0.62, 0.1, 0.2, white);
    tube(-6.7, 0.45, 1.82, 2.4, c);
    function fin(points, col) {
      let geo = new T.BufferGeometry();
      let v = [];
      for (let i of [0, 1, 2, 0, 2, 3]) v.push(...points[i]);
      geo.setAttribute("position", new T.Float32BufferAttribute(v, 3));
      geo.computeVertexNormals();
      let o = obj(body, col, 0, 0, 0, 1, 1, 1, geo);
      o.material.side = T.DoubleSide;
    }
    fin(
      [
        [-7.6, 2, 0],
        [-7.9, 5.15, 0],
        [-6.65, 5.15, 0],
        [-4.3, 2.4, 0],
      ],
      c,
    );
    fin(
      [
        [-7.65, 3.3, -0.02],
        [-7.68, 3.75, -0.02],
        [-6, 4.53, -0.02],
        [-5.74, 4.17, -0.02],
      ],
      lime,
    );
    for (let s of [-1, 1]) {
      fin(
        [
          [1.7, 1.65, 0],
          [-2.2, 1.72, s * 7.7],
          [-3.1, 1.72, s * 7.7],
          [-2, 1.65, 0],
        ],
        0xd7e3ed,
      );
      fin(
        [
          [-2.2, 1.72, s * 7.7],
          [-2.58, 2.65, s * 8],
          [-3, 2.65, s * 8],
          [-3.1, 1.72, s * 7.7],
        ],
        c,
      );
      fin(
        [
          [-5.3, 2.25, 0],
          [-7, 2.46, 3 * s],
          [-7.85, 2.46, 3 * s],
          [-7.6, 2.25, 0],
        ],
        white,
      );
      for (let i = 0; i < 22; i++)
        box(body, navy, -4.7 + i * 0.44, 2.26, 0.889 * s, 0.234, 0.23, 0.05);
      box(body, c, 0, 1.92, 0.91 * s, 11, 0.18, 0.04);
      let wind = box(body, navy, 6.32, 2.36, 0.57 * s, 1.07, 0.35, 0.21);
      wind.rotation.y = 0.33 * s;
      for (let [k, d, r] of [
        [0.06, c, 1.13],
        [1, white, 1.14],
        [1.09, 0x183048, 0.91],
      ])
        cyl(
          body,
          d,
          k,
          1.13,
          s * 2.85,
          r,
          k == 0.06 ? 1.82 : 0.14,
          r,
        ).rotation.z = Math.PI / 2;
      for (let k of [-1.1, 4.8]) {
        let zz = k > 0 ? 0 : 1.04 * s;
        box(g, road, k, 0.85, zz, 0.13, 1.3, 0.16);
        cyl(g, 0x18202d, k, 0.41, zz, 0.64, 0.34, 0.64).rotation.x =
          Math.PI / 2;
      }
    }
    return g;
  }
  plane(-12, -9, Math.PI);
  plane(-12, 9, Math.PI);
  plane(-12, 27, Math.PI, 0xf35c31);
  const flying = plane(0, -35, 0, blue, scene),
    taxi = plane(0, -20, Math.PI, 0x00a796, scene),
    cars = [];
  for (let i = 0; i < 12; i++) {
    let p = group(scene, i % 2 ? 10 : 24, 0, 0),
      c = [gold, white, 0xef5026, white][i % 4];
    box(p, c, 0, 0.68, 0, 1.35, 0.8, 2.85);
    box(p, glass, 0, 1.27, 0.5, 1.28, 0.6, 1.24);
    box(p, white, 0, 1.6, 0.5, 1.35, 0.12, 1.3);
    for (let s of [-1, 1])
      for (let t of [-1, 1])
        box(p, road, s * 0.63, 0.36, t * 0.91, 0.22, 0.52, 0.52);
    if (i % 3 == 0)
      for (let k of [1, 2]) {
        box(p, road, 0, 0.4, -k * 2.3, 1, 0.34, 1.7);
        box(p, 0xb48b62, 0, 0.89, -k * 2.3, 0.9, 0.7, 1.5);
      }
    cars.push(p);
  }
  // Batch static geometry
  if (gl) {
    let batches = new Map(),
      tmp = new T.Matrix4();
    fixed.updateMatrixWorld();
    fixed.traverse((m) => {
      if (!m.isMesh || m.material.map) return;
      let k = m.geometry.uuid + m.material.uuid;
      if (!batches.has(k)) batches.set(k, []);
      batches.get(k).push(m);
    });
    for (let ms of batches.values()) {
      if (ms.length < 2) continue;
      let a = new T.InstancedMesh(ms[0].geometry, ms[0].material, ms.length);
      ms.forEach((m, i) => {
        a.setMatrixAt(i, m.matrixWorld);
        m.removeFromParent();
      });
      a.castShadow = ms.some((m) => m.castShadow);
      a.receiveShadow = true;
      fixed.add(a);
    }
  }
  let angle = 0.61,
    zoom = 1,
    center = new T.Vector3(-7, 5, -5),
    retro = false,
    dirty = true,
    grab;
  function resize() {
    let w = innerWidth,
      h = innerHeight,
      r = Math.max(27, Math.min(49, (34 * w) / h)) / zoom;
    camera.left = -r;
    camera.right = r;
    camera.top = (r * h) / w;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    let ratio = retro ? 0.45 : Math.min(devicePixelRatio, 1.65);
    if (gl) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
    } else {
      canvas.width = w * ratio;
      canvas.height = h * ratio;
    }
    canvas.style.imageRendering = retro ? "pixelated" : "auto";
    dirty = true;
  }
  window.onresize = resize;
  resize();
  window.cam = (act) => {
    if (act == "retro") {
      retro = !retro;
      document.body.classList.toggle("retro", retro);
    } else if (act == "home") {
      angle = 0.61;
      zoom = 1;
      center.set(-7, 5, -5);
    } else if (act == "rotate") angle += Math.PI / 2;
    else zoom = Math.min(2.5, Math.max(0.58, zoom * act));
    resize();
  };
  canvas.onwheel = (e) => cam(e.deltaY < 0 ? 1.1 : 1 / 1.1);
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    grab = [e.clientX, e.clientY];
  };
  canvas.onpointerup = canvas.onpointercancel = () => (grab = null);
  canvas.onpointermove = (e) => {
    if (!grab) return;
    let dx = ((grab[0] - e.clientX) * 2 * camera.right) / innerWidth,
      dz = ((grab[1] - e.clientY) * 3.5 * camera.right) / innerWidth;
    center.x += dx * Math.cos(angle) + dz * Math.sin(angle);
    center.z += dz * Math.cos(angle) - dx * Math.sin(angle);
    center.clampScalar(-36, 36);
    grab = [e.clientX, e.clientY];
    dirty = true;
  };
  let fallback = !gl && software(canvas, camera, fixed, scene);
  let last = 0;
  function frame(ms) {
    requestAnimationFrame(frame);
    if (!dirty && ms - last < (gl ? 32 : 75)) return;
    last = ms;
    let t = ms / 1000;
    camera.position
      .set(160 * Math.sin(angle), retro ? 132 : 107, 160 * Math.cos(angle))
      .add(center);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    let u = t % 28,
      land = t % 56 > 28;
    let v = land ? 28 - u : u;
    flying.position.x = -90 + v * 3 + v * v * 0.28;
    flying.position.y = Math.max(0, (v - 13) ** 3 * 0.022);
    flying.rotation.y = land ? Math.PI : 0;
    flying.rotation.z = Math.min(0.21, Math.max(0, (v - 12) * 0.06));
    taxi.position.x = 92 - ((t * 3.1) % 184);
    cars.forEach((p, i) => {
      p.position.z =
        (((t * (i % 2 ? 3 : 4) + i * 5.3) % 46) - 23 + 10 * (i % 2 ? 1 : -1)) *
        (i % 2 ? 1 : -1);
      p.rotation.y = i % 2 ? 0 : Math.PI;
    });
    if (gl) renderer.render(scene, camera);
    else fallback(dirty);
    dirty = false;
  }
  requestAnimationFrame(frame);
}
// Orthographic fallback using the same Three scene
function software(canvas, cam, fixed, scene) {
  let q = canvas.getContext("2d"),
    T = THREE,
    depth,
    baseZ,
    img,
    pixels,
    base,
    w,
    h,
    vp;
  function triangle(a, b, c, col, shadow) {
    let x1 = b.x - a.x,
      x2 = c.x - a.x,
      y1 = b.y - a.y,
      y2 = c.y - a.y,
      det = x1 * y2 - x2 * y1;
    if (Math.abs(det) < 0.001) return;
    let minY = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y))),
      maxY = Math.min(h - 1, Math.floor(Math.max(a.y, b.y, c.y)));
    let minX = Math.max(0, Math.ceil(Math.min(a.x, b.x, c.x))),
      maxX = Math.min(w - 1, Math.floor(Math.max(a.x, b.x, c.x)));
    let dx = y2 / det,
      dy = -y1 / det;
    for (let y = minY; y <= maxY; y++) {
      let u = ((minX - a.x) * y2 - (y - a.y) * x2) / det,
        v = ((y - a.y) * x1 - (minX - a.x) * y1) / det;
      for (let x = minX, i = y * w + x; x <= maxX; x++, i++, u += dx, v += dy) {
        if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue;
        let z = a.z + u * (b.z - a.z) + v * (c.z - a.z);
        if (z >= depth[i] - 0.0000001) continue;
        if (shadow) {
          if (depth[i] - z < 0.0008)
            pixels[i] =
              (((pixels[i] >>> 1) & 0x7f7f7f) +
                ((pixels[i] >>> 2) & 0x3f3f3f)) |
              0xff000000;
          depth[i] = z;
        } else {
          depth[i] = z;
          pixels[i] = col;
        }
      }
    }
  }
  function draw(group, shadow) {
    let projection = shadow
      ? vp
          .clone()
          .multiply(
            new T.Matrix4().set(
              1,
              0.52,
              0,
              0,
              0,
              0,
              0,
              0.19,
              0,
              -0.47,
              1,
              0,
              0,
              0,
              0,
              1,
            ),
          )
      : vp;
    group.updateMatrixWorld(true);
    group.traverse((o) => {
      if (!o.isMesh || o.material.map || (shadow && !o.castShadow)) return;
      let mat = new T.Matrix4().multiplyMatrices(projection, o.matrixWorld),
        g = o.geometry,
        idx = g.index?.array,
        arr = g.attributes.position;
      let pts = Array.from({ length: arr.count }, (_, i) => {
        let p = new T.Vector3().fromBufferAttribute(arr, i).applyMatrix4(mat);
        p.x = ((p.x + 1) * w) / 2;
        p.y = ((1 - p.y) * h) / 2;
        return p;
      });
      for (let i = 0; i < (idx?.length || arr.count); i += 3) {
        let a = pts[idx ? idx[i] : i],
          b = pts[idx ? idx[i + 1] : i + 1],
          c = pts[idx ? idx[i + 2] : i + 2];
        if (
          (b.x - a.x) * (c.y - a.y) > (b.y - a.y) * (c.x - a.x) &&
          o.material.side != 2
        )
          continue;
        let col = 0;
        if (!shadow) {
          let n = new T.Vector3()
            .fromBufferAttribute(g.attributes.normal, idx ? idx[i] : i)
            .transformDirection(o.matrixWorld);
          let rgb = o.material.color
            .clone()
            .multiplyScalar(
              0.56 + Math.max(0, n.y * 0.54 - n.x * 0.31 + n.z * 0.22),
            )
            .getHex();
          col = 0xff000000 | ((rgb & 255) << 16) | (rgb & 65280) | (rgb >>> 16);
        }
        triangle(a, b, c, col, shadow);
      }
    });
  }
  return (dirty) => {
    if (dirty) {
      w = canvas.width;
      h = canvas.height;
      vp = new T.Matrix4().multiplyMatrices(
        cam.projectionMatrix,
        cam.matrixWorldInverse,
      );
      img = q.createImageData(w, h);
      pixels = new Uint32Array(img.data.buffer);
      pixels.fill(0xffefd7ac);
      depth = new Float32Array(w * h).fill(2);
      draw(fixed, false);
      draw(fixed, true);
      base = pixels.slice();
      baseZ = depth.slice();
    }
    pixels.set(base);
    depth.set(baseZ);
    for (let o of scene.children)
      if (o !== fixed && o.isGroup) {
        draw(o, true);
        draw(o, false);
      }
    q.putImageData(img, 0, 0);
  };
}
