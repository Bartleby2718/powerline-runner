/* Shared Articulated 3D-Projected Stickman (졸라맨) Renderer + Free-Look Camera + Tap/Drag Controls
 * Projects exact 3D skeletal joints through Cesium's ViewProjection onto the 2D HUD canvas
 * so the stickman has zero Z-fighting, zero 3D-tile tree/building occlusion, and razor-sharp proportions.
 */
(function (global) {
  'use strict';

  const isLikelyMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') || (typeof window !== 'undefined' && window.innerWidth < 768);

  /**
   * Draws an articulated 3D Stickman (졸라맨) onto the 2D HUD canvas using exact 3D joint projection.
   * Always 100% visible on top of 3D tiles with crisp white halo + classic black stick figure silhouette.
   */
  function drawStickmanHUD(opts) {
    const {
      ctx, width, height, project, toCartesian,
      s, poleOff, y, vy, onGround, runPhase, flipAngle,
      scarfHist, dropY, safeDrop
    } = opts;

    // Hero scale in real meters (2.25m tall so proportions read clearly at 12-15m camera distance)
    const S = 1.28;
    const hipU = 0.94 * S;
    const strideBounce = onGround ? Math.abs(Math.sin(runPhase)) * 0.11 * S : 0;

    const cosF = flipAngle > 0 ? Math.cos(flipAngle) : 1;
    const sinF = flipAngle > 0 ? Math.sin(flipAngle) : 0;

    function joint3D(df, dr, du) {
      let f = df * S;
      let r = dr * S;
      let u = du * S;
      if (flipAngle > 0) {
        const nf = f * cosF + u * sinF;
        const nu = -f * sinF + u * cosF;
        f = nf;
        u = nu;
      }
      return toCartesian(s + f, poleOff + r, y + hipU + strideBounce + u);
    }

    function proj(cart) {
      const p = project(cart);
      if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return null;
      return p;
    }

    // 1. Draw subtle landing guide ring directly on the wire/bus/ground below the runner
    if (typeof dropY === 'number') {
      const ringCenter = proj(toCartesian(s, poleOff, dropY));
      const ringEdge = proj(toCartesian(s + 0.65, poleOff, dropY));
      if (ringCenter && ringEdge && ringCenter.x > -40 && ringCenter.x < width + 40 && ringCenter.y > -40 && ringCenter.y < height + 40) {
        const rx = Math.max(8, Math.min(26, Math.hypot(ringEdge.x - ringCenter.x, ringEdge.y - ringCenter.y) * 1.1));
        const ry = rx * 0.42;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(ringCenter.x, ringCenter.y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = safeDrop ? 'rgba(56, 189, 248, 0.28)' : 'rgba(248, 113, 113, 0.34)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = safeDrop ? 'rgba(125, 211, 252, 0.9)' : 'rgba(252, 165, 165, 0.95)';
        ctx.stroke();
        ctx.restore();
      }
    }

    // 2. Compute natural 2-bone Stickman (졸라맨) pose
    const fallingHard = !onGround && vy < -7.5;
    const lean = onGround ? 0.24 : (vy > 0 ? 0.14 : (fallingHard ? -0.10 : 0.22));

    let lHipA, rHipA, lKneeB, rKneeB, lArmA, rArmA, lElbB, rElbB;
    if (onGround) {
      const ph = runPhase;
      lHipA = Math.sin(ph) * 0.92;
      rHipA = Math.sin(ph + Math.PI) * 0.92;
      lKneeB = Math.max(0.10, -Math.cos(ph) * 1.05 + 0.48);
      rKneeB = Math.max(0.10, -Math.cos(ph + Math.PI) * 1.05 + 0.48);
      lArmA = Math.sin(ph + Math.PI) * 0.95;
      rArmA = Math.sin(ph) * 0.95;
      lElbB = 0.95 + Math.sin(ph + Math.PI) * 0.28;
      rElbB = 0.95 + Math.sin(ph) * 0.28;
    } else if (vy > 0) {
      // Energetic upward leap pose!
      lHipA = 0.95; lKneeB = 1.35;
      rHipA = -0.45; rKneeB = 0.65;
      lArmA = 1.25; lElbB = 0.45;
      rArmA = -0.85; rElbB = 0.55;
    } else if (fallingHard) {
      // Arms raised / flailing when dropping fast!
      const flail = Math.sin(runPhase * 2.4) * 0.4;
      lHipA = 0.35 + flail * 0.3; lKneeB = 0.4;
      rHipA = -0.35 - flail * 0.3; rKneeB = 0.4;
      lArmA = 2.3 + flail; lElbB = 0.3;
      rArmA = 2.1 - flail; rElbB = 0.3;
    } else {
      // Controlled air descent preparing to land on wire
      lHipA = 0.55; lKneeB = 0.48;
      rHipA = -0.30; rKneeB = 0.62;
      lArmA = 0.85; lElbB = 0.35;
      rArmA = -0.75; rElbB = 0.40;
    }

    const thighL = 0.48, shinL = 0.46;
    const upperArmL = 0.35, foreArmL = 0.34;
    const torsoH = 0.56;

    function buildLeg(side, hipA, kneeB) {
      const dr = side * 0.09;
      const kf = Math.sin(hipA) * thighL;
      const ku = -Math.cos(hipA) * thighL;
      const shinA = hipA - kneeB;
      const ff = kf + Math.sin(shinA) * shinL;
      const fu = ku - Math.cos(shinA) * shinL;
      return [proj(joint3D(0, dr, 0)), proj(joint3D(kf, dr, ku)), proj(joint3D(ff, dr, fu))];
    }

    function buildArm(side, armA, elbB) {
      const dr = side * 0.13;
      const ef = lean + Math.sin(armA) * upperArmL;
      const eu = torsoH - Math.cos(armA) * upperArmL;
      const foreA = armA + elbB;
      const hf = ef + Math.sin(foreA) * foreArmL;
      const hu = eu - Math.cos(foreA) * foreArmL;
      return [proj(joint3D(lean, dr, torsoH)), proj(joint3D(ef, dr, eu)), proj(joint3D(hf, dr, hu))];
    }

    const pHip = proj(joint3D(0, 0, 0));
    const pMid = proj(joint3D(lean * 0.52, 0, torsoH * 0.52));
    const pNeck = proj(joint3D(lean, 0, torsoH));
    const pHead = proj(joint3D(lean + 0.06, 0, torsoH + 0.23));

    if (!pHip || !pNeck || !pHead) return;
    // Skip only if completely off-screen (e.g., user intentionally dragged Free-Look 100° away)
    if (pHip.x < -80 || pHip.x > width + 80 || pHip.y < -80 || pHip.y > height + 80) return;

    const legL = buildLeg(-1, lHipA, lKneeB);
    const legR = buildLeg(1, rHipA, rKneeB);
    const armL = buildArm(-1, lArmA, lElbB);
    const armR = buildArm(1, rArmA, rElbB);

    // Measure projected height so line thickness & head circle scale cleanly with perspective
    const torsoPx = Math.hypot(pHead.x - pHip.x, pHead.y - pHip.y);
    const bodyPx = Math.max(36, Math.min(110, torsoPx * 2.15));
    const limbW = Math.max(3.2, Math.min(6.4, bodyPx * 0.068));
    const armW = limbW * 0.85;
    const headR = Math.max(6.2, Math.min(13.5, bodyPx * 0.135));

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 3. Fluttering red/coral scarf behind neck
    if (scarfHist && scarfHist.length >= 2) {
      const sPts = [];
      for (const c3 of scarfHist) {
        const sp = proj(c3);
        if (sp) sPts.push(sp);
      }
      if (sPts.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(pNeck.x, pNeck.y);
        for (let i = 0; i < sPts.length; i++) ctx.lineTo(sPts[i].x, sPts[i].y);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.lineWidth = limbW * 1.45;
        ctx.stroke();
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = limbW * 0.95;
        ctx.stroke();
      }
    }

    function strokeChain(pts, w) {
      if (!pts || pts.some(p => !p)) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.lineWidth = w;
      ctx.stroke();
    }

    const spine = [pHip, pMid || pNeck, pNeck];

    // 4. Pass 1: Crisp white outer rim around ENTIRE stickman (drawn first -> ZERO Z-fighting!)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
    strokeChain(armL, armW + 3.4);
    strokeChain(legL, limbW + 3.6);
    strokeChain(spine, limbW + 3.8);
    strokeChain(legR, limbW + 3.6);
    strokeChain(armR, armW + 3.4);

    // 5. Pass 2: Bold classic black 졸라맨 limbs (back limbs slightly slate for crisp depth!)
    ctx.strokeStyle = '#1e293b';
    strokeChain(armL, armW);
    strokeChain(legL, limbW);

    ctx.strokeStyle = '#090d16';
    strokeChain(spine, limbW * 1.06);
    strokeChain(legR, limbW);
    strokeChain(armR, armW);

    // 6. Classic round black 졸라맨 Head with clean white rim + red headband tie!
    ctx.beginPath();
    ctx.arc(pHead.x, pHead.y, headR, 0, Math.PI * 2);
    ctx.fillStyle = '#090d16';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.stroke();

    // Subtle red headband stripe across forehead for extra charm
    ctx.beginPath();
    ctx.moveTo(pHead.x - headR * 0.82, pHead.y - headR * 0.18);
    ctx.lineTo(pHead.x + headR * 0.82, pHead.y - headR * 0.18);
    ctx.lineWidth = Math.max(1.8, headR * 0.22);
    ctx.strokeStyle = '#f43f5e';
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Applies free-look yaw (left/right) and pitch (up/down) offsets to a Cesium camera direction vector.
   */
  function applyFreeLook(eye, target, yawRad, pitchRad) {
    const up = Cesium.Cartesian3.normalize(eye, new Cesium.Cartesian3());
    let dir = Cesium.Cartesian3.normalize(
      Cesium.Cartesian3.subtract(target, eye, new Cesium.Cartesian3()),
      new Cesium.Cartesian3()
    );

    if (Math.abs(yawRad) > 1e-4) {
      const qYaw = Cesium.Quaternion.fromAxisAngle(up, -yawRad);
      const mYaw = Cesium.Matrix3.fromQuaternion(qYaw);
      dir = Cesium.Matrix3.multiplyByVector(mYaw, dir, new Cesium.Cartesian3());
      Cesium.Cartesian3.normalize(dir, dir);
    }

    if (Math.abs(pitchRad) > 1e-4) {
      const right = Cesium.Cartesian3.normalize(
        Cesium.Cartesian3.cross(dir, up, new Cesium.Cartesian3()),
        new Cesium.Cartesian3()
      );
      const qPitch = Cesium.Quaternion.fromAxisAngle(right, pitchRad);
      const mPitch = Cesium.Matrix3.fromQuaternion(qPitch);
      dir = Cesium.Matrix3.multiplyByVector(mPitch, dir, new Cesium.Cartesian3());
      Cesium.Cartesian3.normalize(dir, dir);
    }

    return { direction: dir, up };
  }

  /**
   * Attaches unified Tap-to-Jump + Drag-to-Look-Around pointer handling to a container element.
   */
  function attachTapAndLook(el, callbacks) {
    let activeId = null;
    let startX = 0, startY = 0;
    let lastX = 0, lastY = 0;
    let isDraggingLook = false;

    el.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      if (callbacks.canInteract && !callbacks.canInteract()) return;
      activeId = e.pointerId;
      startX = lastX = e.clientX;
      startY = lastY = e.clientY;
      isDraggingLook = false;
      if (callbacks.onDragStart) callbacks.onDragStart();
    });

    window.addEventListener('pointermove', (e) => {
      if (activeId === null || e.pointerId !== activeId) return;
      const totalDist = Math.hypot(e.clientX - startX, e.clientY - startY);
      if (!isDraggingLook && totalDist >= 10) {
        isDraggingLook = true;
      }
      if (isDraggingLook && callbacks.onLookDelta) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        callbacks.onLookDelta(dx, dy);
      }
      lastX = e.clientX;
      lastY = e.clientY;
    });

    function endPointer(e) {
      if (activeId === null || e.pointerId !== activeId) return;
      const wasDrag = isDraggingLook;
      activeId = null;
      isDraggingLook = false;
      if (callbacks.onDragEnd) callbacks.onDragEnd(wasDrag);
      if (!wasDrag && callbacks.onTap) {
        callbacks.onTap();
      }
    }
    window.addEventListener('pointerup', endPointer);
    window.addEventListener('pointercancel', endPointer);
  }

  global.PowerlineKit = {
    isLikelyMobile,
    drawStickmanHUD,
    applyFreeLook,
    attachTapAndLook
  };
})(window);
