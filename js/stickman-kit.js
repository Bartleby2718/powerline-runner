/* Shared 3D Stickman (졸라맨) Kinematics + Free-Look Camera Math + Road Picker Controller */
(function (global) {
  'use strict';

  const isLikelyMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') || (typeof window !== 'undefined' && window.innerWidth < 768);

  /**
   * Draws an articulated 3D Stickman (졸라맨) into a Cesium PolylineCollection
   * and updates the head sphere entity position.
   *
   * @param {Object} opts
   * @param {Cesium.PolylineCollection} opts.lines
   * @param {Cesium.Entity} opts.headEntity
   * @param {Function} opts.toCartesian (s, rightMeters, upMeters) => Cesium.Cartesian3
   * @param {number} opts.s runner s position along road
   * @param {number} opts.poleOff lateral offset of powerline
   * @param {number} opts.y runner foot height above road (meters)
   * @param {number} opts.vy vertical velocity
   * @param {boolean} opts.onGround
   * @param {number} opts.runPhase radians
   * @param {number} opts.flipAngle radians (0 when not flipping, 0..2PI during double jump!)
   * @param {Array<Cesium.Cartesian3>} opts.scarfHist
   */
  function drawStickman3D(opts) {
    const { lines, headEntity, toCartesian, s, poleOff, y, vy, onGround, runPhase, flipAngle, scarfHist } = opts;

    // Local body coordinates relative to hip center (df = forward meters, dr = right meters, du = up meters)
    // Standing height ~1.78m: hip at +0.92m above feet
    const hipU = 0.92;
    const bounce = onGround ? Math.abs(Math.sin(runPhase)) * 0.09 : 0;

    const cosF = flipAngle > 0 ? Math.cos(flipAngle) : 1;
    const sinF = flipAngle > 0 ? Math.sin(flipAngle) : 0;

    // Transform body-local point (df, dr, du relative to hip) with optional front-flip rotation!
    function pt(df, dr, du) {
      let f = df, u = du;
      if (flipAngle > 0) {
        // Front flip rotates forward (+df) down (-du)
        f = df * cosF + du * sinF;
        u = -df * sinF + du * cosF;
      }
      return toCartesian(s + f, poleOff + dr, y + hipU + bounce + u);
    }

    // Forward sprint lean
    const lean = onGround ? 0.22 : (vy > 0 ? 0.10 : 0.28);
    const hip = pt(0, 0, 0);
    const shoulder = pt(lean, 0, 0.56);
    const headPos = pt(lean + 0.08, 0, 0.80);

    // Update Head Sphere Entity (classic 졸라맨 round black head with crisp white rim!)
    if (headEntity) headEntity.position = headPos;

    // Leg & Arm kinematics (2-bone articulation!)
    let lHipA, rHipA, lKneeBend, rKneeBend, lArmA, rArmA, lElbowBend, rElbowBend;
    if (onGround) {
      const ph = runPhase;
      lHipA = Math.sin(ph) * 0.88;
      rHipA = Math.sin(ph + Math.PI) * 0.88;
      // Knee bends strongly on recovery swing (when thigh swings back/forward)
      lKneeBend = Math.max(0.12, -Math.cos(ph) * 0.95 + 0.42);
      rKneeBend = Math.max(0.12, -Math.cos(ph + Math.PI) * 0.95 + 0.42);
      lArmA = Math.sin(ph + Math.PI) * 0.85;
      rArmA = Math.sin(ph) * 0.85;
      lElbowBend = 0.85 + Math.sin(ph + Math.PI) * 0.25;
      rElbowBend = 0.85 + Math.sin(ph) * 0.25;
    } else if (vy > 0) {
      // Dynamic ascending jump pose (one knee tucked high, arms swept up!)
      lHipA = 0.95; lKneeBend = 1.25;
      rHipA = -0.35; rKneeBend = 0.55;
      lArmA = 1.15; lElbowBend = 0.5;
      rArmA = -0.65; rElbowBend = 0.6;
    } else {
      // Descending / preparing to land
      lHipA = 0.55; lKneeBend = 0.45;
      rHipA = -0.25; rKneeBend = 0.65;
      lArmA = 0.75; lElbowBend = 0.35;
      rArmA = -0.85; rElbowBend = 0.35;
    }

    const thighL = 0.48, shinL = 0.46;
    const upperArmL = 0.36, foreArmL = 0.34;

    function limbLeg(sideSign, hipAng, kneeBend) {
      const dr = sideSign * 0.11;
      const kf = Math.sin(hipAng) * thighL;
      const ku = -Math.cos(hipAng) * thighL;
      const shinAng = hipAng - kneeBend;
      const ff = kf + Math.sin(shinAng) * shinL;
      const fu = ku - Math.cos(shinAng) * shinL;
      return [pt(0, dr, 0), pt(kf, dr, ku), pt(ff, dr, fu)];
    }

    function limbArm(sideSign, armAng, elbowBend) {
      const dr = sideSign * 0.16;
      const ef = lean + Math.sin(armAng) * upperArmL;
      const eu = 0.56 - Math.cos(armAng) * upperArmL;
      const foreAng = armAng + elbowBend;
      const hf = ef + Math.sin(foreAng) * foreArmL;
      const hu = eu - Math.cos(foreAng) * foreArmL;
      return [pt(lean, dr, 0.56), pt(ef, dr, eu), pt(hf, dr, hu)];
    }

    const spinePts = [hip, shoulder, headPos];
    const legLPts = limbLeg(-1, lHipA, lKneeBend);
    const legRPts = limbLeg(1, rHipA, rKneeBend);
    const armLPts = limbArm(-1, lArmA, lElbowBend);
    const armRPts = limbArm(1, rArmA, rElbowBend);

    // Dual-stroke (crisp white outer outline + bold black inner stick) so 졸라맨 is razor-sharp on ANY background!
    const outlineMat = Cesium.Material.fromType('Color', { color: Cesium.Color.WHITE.withAlpha(0.9) });
    const stickMat = Cesium.Material.fromType('Color', { color: Cesium.Color.fromCssColorString('#090d16') });

    const parts = [
      { pts: spinePts, wOut: 9.0, wIn: 5.5 },
      { pts: legLPts, wOut: 8.0, wIn: 4.8 },
      { pts: legRPts, wOut: 8.0, wIn: 4.8 },
      { pts: armLPts, wOut: 7.0, wIn: 4.0 },
      { pts: armRPts, wOut: 7.0, wIn: 4.0 }
    ];

    for (const part of parts) {
      lines.add({ positions: part.pts, width: part.wOut, material: outlineMat });
      lines.add({ positions: part.pts, width: part.wIn, material: stickMat });
    }

    // Fluttering red-coral scarf from neck!
    if (scarfHist && scarfHist.length >= 2) {
      lines.add({
        positions: scarfHist,
        width: 6.0,
        material: Cesium.Material.fromType('Color', { color: Cesium.Color.fromCssColorString('#fb7185') })
      });
    }

    return shoulder;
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
    drawStickman3D,
    applyFreeLook,
    attachTapAndLook
  };
})(window);
