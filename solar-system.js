/* solar-system.js */
(function () {
  'use strict';

  function initSolarSystem(options = {}) {
    const canvasId = options.canvasId || 'solar-canvas';
    let canvas = document.getElementById(canvasId);

    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = canvasId;
      canvas.setAttribute('aria-hidden', 'true');
      document.body.prepend(canvas);
    }

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const J2000_JD = 2451545.0;
    const MS_PER_DAY = 86400000;

    function getDaysSinceJ2000(unixMs) {
      return (unixMs / MS_PER_DAY + 2440587.5) - J2000_JD;
    }

    const state = {
      width: window.innerWidth,
      height: window.innerHeight,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      simDays: getDaysSinceJ2000(Date.now()),
      elapsed: 0,
      lastTime: 0
    };

    const planets = [
      {
        name: 'Mercury', semiMajorAU: 0.387, eccentricity: 0.2056, periodDays: 87.97,
        L0Deg: 252.25084, perihelionDeg: 77.45645, axialTiltDeg: 0.03,
        visualOrbit: 0.145, size: 3.2, color: '#a8a29e', highlight: '#e7e5e4', moons: []
      },
      {
        name: 'Venus', semiMajorAU: 0.723, eccentricity: 0.0067, periodDays: 224.70,
        L0Deg: 181.97973, perihelionDeg: 131.53298, axialTiltDeg: 177.4,
        visualOrbit: 0.215, size: 5.2, color: '#e5c17d', highlight: '#fef3c7', moons: []
      },
      {
        name: 'Earth', semiMajorAU: 1.000, eccentricity: 0.0167, periodDays: 365.256,
        L0Deg: 100.46435, perihelionDeg: 102.94719, axialTiltDeg: 23.44,
        visualOrbit: 0.295, size: 5.8, color: '#3b82f6', highlight: '#93c5fd',
        moons: [
          { name: 'Moon', periodDays: 27.32, color: '#cbd5e1', size: 1.6, orbitFactor: 2.25, phase0: 0.8 }
        ]
      },
      {
        name: 'Mars', semiMajorAU: 1.524, eccentricity: 0.0934, periodDays: 686.98,
        L0Deg: 355.45332, perihelionDeg: 336.04084, axialTiltDeg: 25.19,
        visualOrbit: 0.38, size: 4.4, color: '#d96b43', highlight: '#fdba74',
        moons: [
          { name: 'Phobos', periodDays: 0.32, color: '#b8a99a', size: 0.95, orbitFactor: 1.9, phase0: 1.4 },
          { name: 'Deimos', periodDays: 1.26, color: '#a89f96', size: 0.85, orbitFactor: 2.6, phase0: 4.2 }
        ]
      },
      {
        name: 'Jupiter', semiMajorAU: 5.204, eccentricity: 0.0489, periodDays: 4332.59,
        L0Deg: 34.40438, perihelionDeg: 14.75385, axialTiltDeg: 3.13,
        visualOrbit: 0.545, size: 12.8, color: '#c9a67a', highlight: '#f3e2c7', hasBands: true,
        moons: [
          { name: 'Amalthea', periodDays: 0.50, color: '#d4a373', size: 0.9, orbitFactor: 1.48, phase0: 0.5 },
          { name: 'Io', periodDays: 1.77, color: '#f5d061', size: 1.65, orbitFactor: 2.05, phase0: 1.1 },
          { name: 'Europa', periodDays: 3.55, color: '#dbeafe', size: 1.5, orbitFactor: 2.45, phase0: 3.9 },
          { name: 'Ganymede', periodDays: 7.15, color: '#b5a898', size: 2.0, orbitFactor: 2.9, phase0: 5.2 },
          { name: 'Callisto', periodDays: 16.69, color: '#8f8478', size: 1.85, orbitFactor: 3.4, phase0: 2.0 }
        ]
      },
      {
        name: 'Saturn', semiMajorAU: 9.582, eccentricity: 0.0565, periodDays: 10759.22,
        L0Deg: 49.94432, perihelionDeg: 92.43194, axialTiltDeg: 26.73,
        visualOrbit: 0.695, size: 10.6, color: '#e2cc98', highlight: '#fef9c3', hasRings: true,
        moons: [
          { name: 'Enceladus', periodDays: 1.37, color: '#e0f2fe', size: 1.1, orbitFactor: 2.8, phase0: 2.1 },
          { name: 'Tethys', periodDays: 1.89, color: '#e5e7eb', size: 1.15, orbitFactor: 3.1, phase0: 4.5 },
          { name: 'Dione', periodDays: 2.74, color: '#d6d3d1', size: 1.2, orbitFactor: 3.4, phase0: 1.2 },
          { name: 'Rhea', periodDays: 4.52, color: '#cbd5e1', size: 1.3, orbitFactor: 3.7, phase0: 3.6 },
          { name: 'Titan', periodDays: 15.95, color: '#f59e0b', size: 2.1, orbitFactor: 4.18, phase0: 5.4, hasHaze: true },
          { name: 'Iapetus', periodDays: 79.32, color: '#d4c5b2', size: 1.25, orbitFactor: 4.9, phase0: 2.7 },
          { name: 'Phoebe', periodDays: 550.5, color: '#9ca3af', size: 0.95, orbitFactor: 5.45, phase0: 4.0, retrograde: true }
        ]
      },
      {
        name: 'Uranus', semiMajorAU: 19.201, eccentricity: 0.0457, periodDays: 30688.5,
        L0Deg: 313.23218, perihelionDeg: 170.96424, axialTiltDeg: 97.77,
        visualOrbit: 0.835, size: 7.4, color: '#7dd3fc', highlight: '#e0f2fe', hasFaintRing: true,
        moons: [
          { name: 'Miranda', periodDays: 1.41, color: '#cbd5e1', size: 1.0, orbitFactor: 2.25, phase0: 2.4 },
          { name: 'Ariel', periodDays: 2.52, color: '#e2e8f0', size: 1.2, orbitFactor: 2.65, phase0: 4.8 },
          { name: 'Umbriel', periodDays: 4.14, color: '#94a3b8', size: 1.15, orbitFactor: 3.05, phase0: 1.5 },
          { name: 'Titania', periodDays: 8.71, color: '#d6d3d1', size: 1.35, orbitFactor: 3.5, phase0: 3.3 },
          { name: 'Oberon', periodDays: 13.46, color: '#c4b7a6', size: 1.3, orbitFactor: 3.95, phase0: 5.7 }
        ]
      },
      {
        name: 'Neptune', semiMajorAU: 30.047, eccentricity: 0.0113, periodDays: 60195.0,
        L0Deg: 304.88003, perihelionDeg: 44.97135, axialTiltDeg: 28.32,
        visualOrbit: 0.96, size: 7.0, color: '#4f7df3', highlight: '#93c5fd',
        moons: [
          { name: 'Proteus', periodDays: 1.12, color: '#b4bcc8', size: 1.05, orbitFactor: 2.55, phase0: 5.1 },
          { name: 'Triton', periodDays: 5.88, color: '#e2e8f0', size: 1.65, orbitFactor: 3.1, phase0: 1.3, retrograde: true },
          { name: 'Nereid', periodDays: 360.1, color: '#94a3b8', size: 0.95, orbitFactor: 3.85, phase0: 4.2 }
        ]
      }
    ];

    planets.forEach((p) => {
      p.perihelionRad = (p.perihelionDeg * Math.PI) / 180;
    });

    const constellations = [
      {
        stars: [
          { x: 0.14, y: 0.24, mag: 0.50, color: '#fca5a5' },
          { x: 0.21, y: 0.25, mag: 1.64, color: '#bfdbfe' },
          { x: 0.16, y: 0.34, mag: 1.77, color: '#93c5fd' },
          { x: 0.175, y: 0.33, mag: 1.69, color: '#bfdbfe' },
          { x: 0.19, y: 0.32, mag: 2.23, color: '#93c5fd' },
          { x: 0.15, y: 0.43, mag: 2.09, color: '#bfdbfe' },
          { x: 0.22, y: 0.42, mag: 0.13, color: '#dbeafe' }
        ],
        lines: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]]
      },
      {
        stars: [
          { x: 0.72, y: 0.16, mag: 1.79, color: '#fde68a' },
          { x: 0.72, y: 0.22, mag: 2.37, color: '#f8fafc' },
          { x: 0.78, y: 0.23, mag: 2.44, color: '#f8fafc' },
          { x: 0.79, y: 0.18, mag: 3.31, color: '#f1f5f9' },
          { x: 0.84, y: 0.16, mag: 1.77, color: '#f8fafc' },
          { x: 0.88, y: 0.14, mag: 2.23, color: '#f8fafc' },
          { x: 0.93, y: 0.17, mag: 1.86, color: '#bfdbfe' }
        ],
        lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]]
      },
      {
        stars: [
          { x: 0.81, y: 0.76, mag: 2.27, color: '#fef9c3' },
          { x: 0.84, y: 0.82, mag: 2.24, color: '#fcd34d' },
          { x: 0.88, y: 0.78, mag: 2.47, color: '#bfdbfe' },
          { x: 0.91, y: 0.83, mag: 2.68, color: '#f8fafc' },
          { x: 0.95, y: 0.76, mag: 3.38, color: '#bfdbfe' }
        ],
        lines: [[0, 1], [1, 2], [2, 3], [3, 4]]
      },
      {
        stars: [
          { x: 0.10, y: 0.74, mag: 1.25, color: '#f8fafc' },
          { x: 0.15, y: 0.79, mag: 2.23, color: '#fef08a' },
          { x: 0.21, y: 0.86, mag: 3.08, color: '#fde68a' },
          { x: 0.19, y: 0.74, mag: 2.48, color: '#fcd34d' },
          { x: 0.11, y: 0.84, mag: 2.87, color: '#e0f2fe' }
        ],
        lines: [[0, 1], [1, 2], [3, 1], [1, 4]]
      }
    ];

    let bgStars = [];
    let asteroids = [];

    function resize() {
      state.width = window.innerWidth;
      state.height = window.innerHeight;
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(state.width * state.dpr);
      canvas.height = Math.floor(state.height * state.dpr);
      canvas.style.width = `${state.width}px`;
      canvas.style.height = `${state.height}px`;
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    }

    function initStarsAndBelt() {
      bgStars = [];
      for (let i = 0; i < 200; i++) {
        bgStars.push({
          x: Math.random(),
          y: Math.random(),
          size: Math.random() * 1.4 + 0.3,
          alpha: Math.random() * 0.6 + 0.2,
          twinkleSpeed: Math.random() * 1.8 + 0.5,
          phase: Math.random() * Math.PI * 2
        });
      }
      asteroids = [];
      for (let i = 0; i < 220; i++) {
        const au = 2.15 + Math.random() * 1.15;
        asteroids.push({
          au,
          angle0: Math.random() * Math.PI * 2,
          periodDays: Math.pow(au, 1.5) * 365.256,
          size: Math.random() * 1.1 + 0.35,
          alpha: Math.random() * 0.38 + 0.12
        });
      }
    }

    function solveKepler(M, e) {
      let E = M;
      for (let i = 0; i < 5; i++) {
        E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      }
      return E;
    }

    function drawBackground(cx, cy, maxDim) {
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxDim * 0.72);
      bg.addColorStop(0, '#0a1020');
      bg.addColorStop(0.55, '#050814');
      bg.addColorStop(1, '#02040a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, state.width, state.height);

      for (let i = 0; i < bgStars.length; i++) {
        const s = bgStars[i];
        const twinkle = 0.72 + 0.28 * Math.sin(state.elapsed * s.twinkleSpeed + s.phase);
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(s.x * state.width, s.y * state.height, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function drawConstellations() {
      for (let c = 0; c < constellations.length; c++) {
        const con = constellations[c];
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let l = 0; l < con.lines.length; l++) {
          const [aIdx, bIdx] = con.lines[l];
          ctx.moveTo(con.stars[aIdx].x * state.width, con.stars[aIdx].y * state.height);
          ctx.lineTo(con.stars[bIdx].x * state.width, con.stars[bIdx].y * state.height);
        }
        ctx.stroke();

        for (let i = 0; i < con.stars.length; i++) {
          const st = con.stars[i];
          const sx = st.x * state.width;
          const sy = st.y * state.height;
          const sr = Math.max(1.3, 3.0 - st.mag * 0.45);
          const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 3.2);
          glow.addColorStop(0, st.color);
          glow.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(sx, sy, sr * 3.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(sx, sy, sr * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function drawSun(cx, cy, sizeScale) {
      const sunR = Math.max(12, 19 * sizeScale);
      const pulse = 1 + 0.04 * Math.sin(state.elapsed * 2.2);
      const corona = ctx.createRadialGradient(cx, cy, sunR * 0.4, cx, cy, sunR * 3.6 * pulse);
      corona.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
      corona.addColorStop(0.28, 'rgba(245, 158, 11, 0.32)');
      corona.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = corona;
      ctx.beginPath();
      ctx.arc(cx, cy, sunR * 3.6 * pulse, 0, Math.PI * 2);
      ctx.fill();

      const body = ctx.createRadialGradient(cx - sunR * 0.25, cy - sunR * 0.25, sunR * 0.1, cx, cy, sunR);
      body.addColorStop(0, '#fef9c3');
      body.addColorStop(0.55, '#fbbf24');
      body.addColorStop(1, '#ea580c');
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(cx, cy, sunR, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawPlanet(p, cx, cy, maxOrbitRadius, sizeScale) {
      const a = p.visualOrbit * maxOrbitRadius;
      const e = p.eccentricity;
      const b = a * Math.sqrt(1 - e * e);
      const c = a * e;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-p.perihelionRad);
      ctx.beginPath();
      ctx.ellipse(-c, 0, a, b, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.restore();

      const meanAnomalyDeg = (p.L0Deg - p.perihelionDeg) + (state.simDays / p.periodDays) * 360;
      const E = solveKepler((meanAnomalyDeg * Math.PI) / 180, e);
      const lx = a * (Math.cos(E) - e);
      const ly = b * Math.sin(E);
      const cosW = Math.cos(-p.perihelionRad);
      const sinW = Math.sin(-p.perihelionRad);
      const x = cx + lx * cosW - ly * sinW;
      const y = cy + lx * sinW + ly * cosW;
      const r = Math.max(2.4, p.size * sizeScale);
      const tiltRad = (p.axialTiltDeg * Math.PI) / 180;

      const isUranus = p.name === 'Uranus';
      const mTilt = isUranus ? tiltRad : 0;
      const cosT = Math.cos(mTilt);
      const sinT = Math.sin(mTilt);
      for (let i = 0; i < p.moons.length; i++) {
        const m = p.moons[i];
        const ma = r * m.orbitFactor;
        const mb = ma * (isUranus ? 0.52 : 1);
        const dir = m.retrograde ? -1 : 1;
        const ang = m.phase0 + dir * (state.simDays / Math.max(m.periodDays, 0.45)) * Math.PI * 2;
        const mx = x + Math.cos(ang) * ma * cosT - Math.sin(ang) * mb * sinT;
        const my = y + Math.cos(ang) * ma * sinT + Math.sin(ang) * mb * cosT;
        const mr = Math.max(0.9, m.size * Math.max(0.8, sizeScale * 0.9));

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(mTilt);
        ctx.beginPath();
        ctx.ellipse(0, 0, ma, mb, 0, 0, Math.PI * 2);
        ctx.strokeStyle = m.retrograde ? 'rgba(251, 146, 60, 0.14)' : 'rgba(148, 163, 184, 0.14)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
        ctx.restore();

        if (m.hasHaze) {
          const haze = ctx.createRadialGradient(mx, my, mr * 0.3, mx, my, mr * 2.5);
          haze.addColorStop(0, 'rgba(245, 158, 11, 0.6)');
          haze.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.fillStyle = haze;
          ctx.beginPath();
          ctx.arc(mx, my, mr * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
      }

      if (p.hasRings) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-tiltRad * 0.85);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 2.3, r * 0.66, 0, Math.PI, Math.PI * 2);
        ctx.strokeStyle = 'rgba(226, 204, 152, 0.45)';
        ctx.lineWidth = Math.max(1.8, r * 0.3);
        ctx.stroke();
        ctx.restore();
      }

      const toSunX = cx - x;
      const toSunY = cy - y;
      const dist = Math.hypot(toSunX, toSunY) || 1;
      const lightX = x + (toSunX / dist) * r * 0.42;
      const lightY = y + (toSunY / dist) * r * 0.42;

      const bodyGrad = ctx.createRadialGradient(lightX, lightY, r * 0.1, x, y, r * 1.15);
      bodyGrad.addColorStop(0, p.highlight);
      bodyGrad.addColorStop(0.55, p.color);
      bodyGrad.addColorStop(1, '#090d16');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      if (p.hasRings) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-tiltRad * 0.85);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 2.3, r * 0.66, 0, 0, Math.PI);
        ctx.strokeStyle = 'rgba(226, 204, 152, 0.65)';
        ctx.lineWidth = Math.max(1.8, r * 0.3);
        ctx.stroke();
        ctx.restore();
      }
    }

    function animate(now) {
      if (!state.lastTime) state.lastTime = now;
      const dt = Math.min((now - state.lastTime) / 1000, 0.05);
      state.lastTime = now;
      state.elapsed += dt;
      state.simDays = getDaysSinceJ2000(Date.now());

      const cx = state.width / 2;
      const cy = state.height / 2;
      const minDim = Math.min(state.width, state.height);
      const maxDim = Math.max(state.width, state.height);
      const maxOrbitRadius = minDim * 0.455;
      const sizeScale = Math.max(0.56, Math.min(minDim / 780, 1.18));

      drawBackground(cx, cy, maxDim);
      drawConstellations();

      ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
      for (let i = 0; i < asteroids.length; i++) {
        const ast = asteroids[i];
        const t = (ast.au - 2.15) / 1.15;
        const r = maxOrbitRadius * (0.435 + t * 0.065);
        const ang = ast.angle0 + (state.simDays / ast.periodDays) * Math.PI * 2;
        ctx.globalAlpha = ast.alpha;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, ast.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      drawSun(cx, cy, sizeScale);

      for (let i = 0; i < planets.length; i++) {
        drawPlanet(planets[i], cx, cy, maxOrbitRadius, sizeScale);
      }

      requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    resize();
    initStarsAndBelt();
    requestAnimationFrame(animate);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initSolarSystem());
  } else {
    initSolarSystem();
  }
})();
