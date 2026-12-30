/* Shared Top-Down Road Catalog & Live OpenStreetMap Route Loader
 * Supports hierarchical (State/Province -> City -> Road) selection and free-text search
 * for both US (Google Photorealistic 3D Tiles) and Korea (V-World 3D).
 */
(function (global) {
  'use strict';

  const ROAD_CATALOG = {
    US: [
      {
        region: 'Virginia',
        cities: [
          {
            city: 'Arlington',
            roads: [
              { name: 'Fairfax Drive', query: 'Fairfax Drive, Arlington, VA', bundled: './data/fairfax_route.json', hint: 'Ballston · Virginia Square · Clarendon' },
              { name: 'Wilson Boulevard', query: 'Wilson Boulevard, Arlington, VA', hint: 'Clarendon · Courthouse · Rosslyn' },
              { name: 'Clarendon Boulevard', query: 'Clarendon Boulevard, Arlington, VA', hint: 'Clarendon · Rosslyn' },
              { name: 'North Glebe Road', query: 'North Glebe Road, Arlington, VA', hint: 'Ballston · Marymount' }
            ]
          },
          {
            city: 'Alexandria',
            roads: [
              { name: 'King Street', query: 'King Street, Alexandria, VA', hint: 'Old Town Alexandria' },
              { name: 'Duke Street', query: 'Duke Street, Alexandria, VA', hint: 'Alexandria' }
            ]
          }
        ]
      },
      {
        region: 'Washington, D.C.',
        cities: [
          {
            city: 'Washington',
            roads: [
              { name: 'Pennsylvania Avenue NW', query: 'Pennsylvania Avenue NW, Washington, DC', hint: 'White House · Capitol' },
              { name: 'Connecticut Avenue NW', query: 'Connecticut Avenue NW, Washington, DC', hint: 'Dupont Circle · Farragut' },
              { name: 'K Street NW', query: 'K Street NW, Washington, DC', hint: 'Downtown DC' }
            ]
          }
        ]
      },
      {
        region: 'New York',
        cities: [
          {
            city: 'New York City',
            roads: [
              { name: '5th Avenue', query: '5th Avenue, Manhattan, New York, NY', hint: 'Midtown · Central Park' },
              { name: 'Broadway', query: 'Broadway, Midtown Manhattan, New York, NY', hint: 'Times Square · Herald Sq' },
              { name: 'Park Avenue', query: 'Park Avenue, Manhattan, New York, NY', hint: 'Grand Central · Upper East' }
            ]
          }
        ]
      },
      {
        region: 'California',
        cities: [
          {
            city: 'San Francisco',
            roads: [
              { name: 'Market Street', query: 'Market Street, San Francisco, CA', hint: 'Ferry Building · Downtown' },
              { name: 'Van Ness Avenue', query: 'Van Ness Avenue, San Francisco, CA', hint: 'Civic Center · Nob Hill' },
              { name: 'The Embarcadero', query: 'The Embarcadero, San Francisco, CA', hint: 'Waterfront · Pier 39' }
            ]
          },
          {
            city: 'Los Angeles',
            roads: [
              { name: 'Sunset Boulevard', query: 'Sunset Boulevard, Hollywood, Los Angeles, CA', hint: 'Hollywood · Sunset Strip' },
              { name: 'Hollywood Boulevard', query: 'Hollywood Boulevard, Los Angeles, CA', hint: 'Walk of Fame' },
              { name: 'Wilshire Boulevard', query: 'Wilshire Boulevard, Los Angeles, CA', hint: 'Koreatown · Miracle Mile' }
            ]
          }
        ]
      },
      {
        region: 'Illinois',
        cities: [
          {
            city: 'Chicago',
            roads: [
              { name: 'North Michigan Avenue', query: 'North Michigan Avenue, Chicago, IL', hint: 'Magnificent Mile' },
              { name: 'South Lake Shore Drive', query: 'DuSable Lake Shore Drive, Chicago, IL', hint: 'Lakefront' }
            ]
          }
        ]
      },
      {
        region: 'Washington',
        cities: [
          {
            city: 'Seattle',
            roads: [
              { name: '4th Avenue', query: '4th Avenue, Downtown Seattle, WA', hint: 'Downtown Seattle' },
              { name: 'Alaskan Way', query: 'Alaskan Way, Seattle, WA', hint: 'Seattle Waterfront' }
            ]
          }
        ]
      }
    ],
    KR: [
      {
        region: '전북특별자치도',
        cities: [
          {
            city: '전주시',
            roads: [
              { name: '백제대로', query: '백제대로 전주시', bundled: './data/jeonju_route.json', hint: '완산구청 · 백제교 · 전북대' },
              { name: '기린대로', query: '기린대로 전주시', hint: '한옥마을 · 시청 · 덕진공원' },
              { name: '팔달로', query: '팔달로 전주시', hint: '풍남문 · 객사 · 전주시청' },
              { name: '홍산로', query: '홍산로 전주시', hint: '신시가지 · 전북도청' },
              { name: '온고을로', query: '온고을로 전주시', hint: '서신동 · 전주역 방면' }
            ]
          },
          {
            city: '군산·익산',
            roads: [
              { name: '월명로', query: '월명로 군산시', hint: '군산 구도심' },
              { name: '무왕로', query: '무왕로 익산시', hint: '익산 중심가' }
            ]
          }
        ]
      },
      {
        region: '서울특별시',
        cities: [
          {
            city: '강남·서초구',
            roads: [
              { name: '테헤란로', query: '테헤란로 강남구 서울', hint: '강남역 · 선릉 · 삼성역' },
              { name: '강남대로', query: '강남대로 강남구 서울', hint: '양재 · 강남역 · 신논현' },
              { name: '영동대로', query: '영동대로 강남구 서울', hint: '코엑스 · 봉은사' },
              { name: '도산대로', query: '도산대로 강남구 서울', hint: '압구정 · 청담' }
            ]
          },
          {
            city: '종로·중구',
            roads: [
              { name: '세종대로', query: '세종대로 종로구 서울', hint: '광화문 · 시청 · 숭례문' },
              { name: '종로', query: '종로 종로구 서울', hint: '광화문 · 종각 · 동대문' },
              { name: '을지로', query: '을지로 중구 서울', hint: '을지로입구 · DDP' }
            ]
          },
          {
            city: '영등포·마포구',
            roads: [
              { name: '여의대로', query: '여의대로 영등포구 서울', hint: '여의도 IFC · 더현대' },
              { name: '양화로', query: '양화로 마포구 서울', hint: '합정 · 홍대입구' }
            ]
          }
        ]
      },
      {
        region: '부산광역시',
        cities: [
          {
            city: '해운대·수영구',
            roads: [
              { name: '해운대해변로', query: '해운대해변로 부산', hint: '해운대 해수욕장' },
              { name: '센텀남대로', query: '센텀남대로 부산', hint: '센텀시티 · 영화의전당' },
              { name: '광안해변로', query: '광안해변로 부산', hint: '광안리 해수욕장' }
            ]
          },
          {
            city: '부산진구',
            roads: [
              { name: '중앙대로', query: '중앙대로 부산진구 부산', hint: '서면 · 시청' }
            ]
          }
        ]
      },
      {
        region: '대전광역시',
        cities: [
          {
            city: '서구·유성구',
            roads: [
              { name: '둔산대로', query: '둔산대로 대전', hint: '둔산동 · 한밭수목원' },
              { name: '한밭대로', query: '한밭대로 대전', hint: '정부청사 · 유성' }
            ]
          }
        ]
      },
      {
        region: '대구광역시',
        cities: [
          {
            city: '중구·수성구',
            roads: [
              { name: '달구벌대로', query: '달구벌대로 대구', hint: '반월당 · 범어' },
              { name: '동대구로', query: '동대구로 대구', hint: '동대구역 · 수성구' }
            ]
          }
        ]
      },
      {
        region: '광주광역시',
        cities: [
          {
            city: '서구·동구',
            roads: [
              { name: '상무대로', query: '상무대로 광주', hint: '상무지구 · 시청' },
              { name: '금남로', query: '금남로 광주', hint: '국립아시아문화전당' }
            ]
          }
        ]
      },
      {
        region: '인천광역시',
        cities: [
          {
            city: '연수구(송도)',
            roads: [
              { name: '컨벤시아대로', query: '컨벤시아대로 인천', hint: '송도 센트럴파크' },
              { name: '인천타워대로', query: '인천타워대로 인천', hint: '송도 국제업무지구' }
            ]
          }
        ]
      }
    ]
  };

  function toLocalXY(lat, lon, lat0, lon0) {
    const R = 6371000.0;
    const rad = Math.PI / 180;
    const x = (lon - lon0) * rad * R * Math.cos(lat0 * rad);
    const y = (lat - lat0) * rad * R;
    return [x, y];
  }

  // Approximate EGM96 geoid undulation (meters) so ellipsoidal height starts close to Google 3D Tiles
  function approxGeoidN(lat, lon) {
    if (lon > 120 && lon < 135 && lat > 32 && lat < 40) return 23.5; // Korea
    if (lon > -82 && lon < -68 && lat > 35 && lat < 44) return -32.2; // US East Coast (DC/VA/NYC)
    if (lon > -92 && lon < -82 && lat > 38 && lat < 45) return -34.0; // Chicago/Midwest
    if (lon > -125 && lon < -114 && lat > 32 && lat < 40) return -32.5; // California
    if (lon > -125 && lon < -118 && lat > 44 && lat < 49) return -22.5; // Seattle/PNW
    return -28.0;
  }

  function projectToPoly(px, py, poly) {
    let bestD2 = 1e18, bestS = 0;
    for (let i = 0; i < poly.length - 1; i++) {
      const ax = poly[i].x, ay = poly[i].y, as_ = poly[i].s;
      const bx = poly[i + 1].x, by = poly[i + 1].y, bs_ = poly[i + 1].s;
      const dx = bx - ax, dy = by - ay;
      const seg2 = dx * dx + dy * dy;
      if (seg2 < 1e-4) continue;
      const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / seg2));
      const cx = ax + t * dx, cy = ay + t * dy;
      const d2 = (px - cx) * (px - cx) + (py - cy) * (py - cy);
      if (d2 < bestD2) {
        bestD2 = d2;
        bestS = as_ + t * (bs_ - as_);
      }
    }
    return [bestS, Math.sqrt(bestD2)];
  }

  async function queryOverpass(queryStr) {
    const endpoints = [
      'https://overpass-api.de/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter'
    ];
    let lastErr = null;
    for (const ep of endpoints) {
      try {
        const resp = await fetch(ep, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: 'data=' + encodeURIComponent(queryStr)
        });
        if (!resp.ok) throw new Error('Overpass HTTP ' + resp.status);
        return await resp.json();
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error('Overpass API 요청 실패');
  }

  function stitchWays(ways, lat0, lon0) {
    // Determine dominant axis via PCA-like endpoint vector sum
    let vx = 0, vy = 0;
    for (const w of ways) {
      const g = w.geometry;
      if (!g || g.length < 2) continue;
      const a = toLocalXY(g[0].lat, g[0].lon, lat0, lon0);
      const b = toLocalXY(g[g.length - 1].lat, g[g.length - 1].lon, lat0, lon0);
      let dx = b[0] - a[0], dy = b[1] - a[1];
      if (dx * vx + dy * vy < 0 && (vx !== 0 || vy !== 0)) { dx = -dx; dy = -dy; }
      vx += dx; vy += dy;
    }
    const vlen = Math.hypot(vx, vy) || 1;
    const dir = [vx / vlen, vy / vlen];

    // Orient each way forward along dir, skipping opposing oneway carriageways
    const segs = [];
    for (const w of ways) {
      const g = w.geometry;
      if (!g || g.length < 2) continue;
      const a = toLocalXY(g[0].lat, g[0].lon, lat0, lon0);
      const b = toLocalXY(g[g.length - 1].lat, g[g.length - 1].lon, lat0, lon0);
      const dot = (b[0] - a[0]) * dir[0] + (b[1] - a[1]) * dir[1];
      const oneway = w.tags && w.tags.oneway === 'yes';
      let pts = g.map((p, idx) => ({ lat: p.lat, lon: p.lon, nid: w.nodes ? w.nodes[idx] : null }));
      if (oneway && dot < 0) continue; // skip opposite carriageway
      if (!oneway && dot < 0) pts.reverse();
      const s0 = toLocalXY(pts[0].lat, pts[0].lon, lat0, lon0);
      const s1 = toLocalXY(pts[pts.length - 1].lat, pts[pts.length - 1].lon, lat0, lon0);
      let len = 0;
      for (let i = 1; i < pts.length; i++) {
        const p0 = toLocalXY(pts[i - 1].lat, pts[i - 1].lon, lat0, lon0);
        const p1 = toLocalXY(pts[i].lat, pts[i].lon, lat0, lon0);
        len += Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      }
      segs.push({
        id: w.id,
        pts,
        startXY: s0,
        endXY: s1,
        projStart: s0[0] * dir[0] + s0[1] * dir[1],
        len,
        bridge: !!(w.tags && (w.tags.bridge === 'yes' || w.tags.bridge === 'viaduct')),
        bridgeName: (w.tags && (w.tags['bridge:name'] || w.tags.name)) || ''
      });
    }
    if (!segs.length) return { poly: [], bridges: [] };

    // Sort by start projection and find longest smooth forward chain via DP
    segs.sort((a, b) => a.projStart - b.projStart);
    const n = segs.length;
    const dpLen = new Array(n).fill(0);
    const dpPrev = new Array(n).fill(-1);
    for (let i = 0; i < n; i++) {
      dpLen[i] = segs[i].len;
      for (let j = 0; j < i; j++) {
        const gap = Math.hypot(segs[i].startXY[0] - segs[j].endXY[0], segs[i].startXY[1] - segs[j].endXY[1]);
        const fwd = (segs[i].startXY[0] - segs[j].endXY[0]) * dir[0] + (segs[i].startXY[1] - segs[j].endXY[1]) * dir[1];
        // Also avoid jumping sideways onto parallel frontage road (> 38m lateral jump)
        const latJump = Math.abs((segs[i].startXY[0] - segs[j].endXY[0]) * dir[1] - (segs[i].startXY[1] - segs[j].endXY[1]) * dir[0]);
        if (gap < 240 && fwd > -18 && latJump < 38) {
          if (dpLen[j] + segs[i].len > dpLen[i]) {
            dpLen[i] = dpLen[j] + segs[i].len;
            dpPrev[i] = j;
          }
        }
      }
    }

    let bestIdx = 0;
    for (let i = 1; i < n; i++) if (dpLen[i] > dpLen[bestIdx]) bestIdx = i;
    const chain = [];
    for (let cur = bestIdx; cur !== -1; cur = dpPrev[cur]) chain.push(segs[cur]);
    chain.reverse();

    // Flatten into cumulative-distance polyline (cap around ~4200m for snappy load)
    const raw = [];
    const bridges = [];
    let cumS = 0;
    for (const seg of chain) {
      const bStart = cumS;
      for (const p of seg.pts) {
        const [x, y] = toLocalXY(p.lat, p.lon, lat0, lon0);
        if (raw.length > 0) {
          const step = Math.hypot(x - raw[raw.length - 1].x, y - raw[raw.length - 1].y);
          if (step < 1.0) continue;
          cumS += step;
        }
        raw.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, s: Math.round(cumS * 10) / 10, lat: p.lat, lon: p.lon });
      }
      if (seg.bridge && cumS - bStart > 12) {
        bridges.push({ s1: Math.round(bStart), s2: Math.round(cumS), name: seg.bridgeName || '교량' });
      }
      if (cumS >= 4200) break;
    }

    // Resample to at most 82 points so elevation API fits in 1 fast call
    const targetStep = Math.max(18, cumS / 78);
    const poly = [raw[0]];
    for (let i = 1; i < raw.length - 1; i++) {
      if (raw[i].s - poly[poly.length - 1].s >= targetStep) poly.push(raw[i]);
    }
    if (raw.length > 1) poly.push(raw[raw.length - 1]);
    return { poly, bridges };
  }

  async function fetchLiveRoad(query, opts) {
    const country = (opts && opts.country) || 'US';
    const altMode = (opts && opts.altMode) || 'ellipsoid'; // 'ellipsoid' for Google 3D, 'msl' for V-World
    const onStatus = (opts && opts.onStatus) || function () {};
    const cacheKey = 'plr_route_v1_' + country + '_' + altMode + '_' + query.toLowerCase();

    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch (_) {}

    onStatus('1/3 도로 위치 검색 중 (OpenStreetMap)...');
    const cc = country === 'KR' ? '&countrycodes=kr' : (country === 'US' ? '&countrycodes=us' : '');
    const nomUrl = 'https://nominatim.openstreetmap.org/search?format=json&limit=6&addressdetails=1' + cc + '&q=' + encodeURIComponent(query);
    const nomResp = await fetch(nomUrl, { headers: { 'Accept-Language': country === 'KR' ? 'ko,en' : 'en' } });
    if (!nomResp.ok) throw new Error('도로 검색 실패 (Nominatim HTTP ' + nomResp.status + ')');
    const nomList = await nomResp.json();
    if (!nomList || !nomList.length) throw new Error('"' + query + '" 도로를 찾지 못했습니다. 시/구 이름과 함께 검색해 보세요.');

    // Prefer highway matches
    const pick = nomList.find(x => x.class === 'highway') || nomList[0];
    const lat0 = parseFloat(pick.lat);
    const lon0 = parseFloat(pick.lon);
    const exactRoadName = (pick.name || (pick.display_name || '').split(',')[0] || query).trim();
    const roadTitle = exactRoadName || query;
    const cityLabel = (pick.address && (pick.address.city || pick.address.town || pick.address.county || pick.address.borough || pick.address.state)) || '';

    onStatus('2/3 실제 도로·교차로·랜드마크 불러오는 중...');
    // Query ~1.8km bbox around found road center
    const dLat = 0.017;
    const dLon = 0.017 / Math.max(0.3, Math.cos(lat0 * Math.PI / 180));
    const sLat = (lat0 - dLat).toFixed(5), nLat = (lat0 + dLat).toFixed(5);
    const wLon = (lon0 - dLon).toFixed(5), eLon = (lon0 + dLon).toFixed(5);
    const bbox = `${sLat},${wLon},${nLat},${eLon}`;

    // Escape regex special chars for Overpass
    const escaped = exactRoadName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const ovQuery = `
[out:json][timeout:20];
(
  way["highway"~"^(trunk|primary|secondary|tertiary|unclassified|residential)$"]["name"~"${escaped}",i](${bbox});
)->.main;
.main out geom;
(
  way(around.main:22)["highway"~"^(trunk|primary|secondary|tertiary|residential|unclassified)$"]["name"];
);
out geom;
(
  node(around.main:30)["highway"="traffic_signals"];
  node(around.main:140)["railway"="station"]["name"];
  node(around.main:140)["station"="subway"]["name"];
  node(around.main:130)["amenity"~"^(university|hospital|library|townhall|school)$"]["name"];
  node(around.main:130)["shop"~"^(department_store|mall)$"]["name"];
  node(around.main:130)["leisure"="park"]["name"];
);
out body;
`;
    const ovData = await queryOverpass(ovQuery);
    const elements = ovData.elements || [];

    const mainWays = [];
    const crossWays = [];
    const signalNodes = [];
    const poiNodes = [];
    const lowName = exactRoadName.toLowerCase();

    for (const el of elements) {
      if (el.type === 'way' && el.geometry && el.geometry.length >= 2) {
        const nm = (el.tags && el.tags.name) || '';
        if (nm.toLowerCase() === lowName || nm.toLowerCase().includes(lowName)) {
          mainWays.push(el);
        } else if (nm) {
          crossWays.push(el);
        }
      } else if (el.type === 'node') {
        if (el.tags && el.tags.highway === 'traffic_signals') signalNodes.push(el);
        else if (el.tags && el.tags.name) poiNodes.push(el);
      }
    }

    if (!mainWays.length) throw new Error('"' + exactRoadName + '" 구간 데이터를 찾지 못했습니다. 다른 도로명을 시도해 보세요.');

    const { poly, bridges } = stitchWays(mainWays, lat0, lon0);
    if (poly.length < 3 || poly[poly.length - 1].s < 200) {
      throw new Error('도로 구간이 너무 짧습니다 (' + Math.round(poly[poly.length - 1]?.s || 0) + 'm). 더 큰 대로를 선택해 보세요.');
    }
    const totalLen = poly[poly.length - 1].s;

    // Signals
    const sigS = [];
    for (const nd of signalNodes) {
      const [x, y] = toLocalXY(nd.lat, nd.lon, lat0, lon0);
      const [s, d] = projectToPoly(x, y, poly);
      if (d < 34 && s > 20 && s < totalLen - 20) sigS.push(s);
    }

    // Intersections
    const rawInter = [];
    for (const w of crossWays) {
      const hw = w.tags.highway;
      const nm = w.tags.name;
      let bestHit = null;
      for (const p of w.geometry) {
        const [x, y] = toLocalXY(p.lat, p.lon, lat0, lon0);
        const [s, d] = projectToPoly(x, y, poly);
        if (d < 28 && s > 35 && s < totalLen - 35) {
          if (!bestHit || d < bestHit[1]) bestHit = [s, d, x, y];
        }
      }
      if (bestHit) {
        const [s, , x, y] = bestHit;
        const major = hw === 'trunk' || hw === 'primary' || hw === 'secondary' || hw === 'tertiary';
        const hasSig = sigS.some(ss => Math.abs(ss - s) < 42);
        rawInter.push({ s: Math.round(s * 10) / 10, name: nm, major, sig: hasSig, x: Math.round(x), y: Math.round(y) });
      }
    }
    rawInter.sort((a, b) => a.s - b.s || (b.major ? 1 : 0) - (a.major ? 1 : 0));
    const intersections = [];
    for (const r of rawInter) {
      const dup = intersections.find(ex => Math.abs(r.s - ex.s) < 60 || (r.name === ex.name && Math.abs(r.s - ex.s) < 130));
      if (dup) {
        if (r.major && !dup.major) { dup.name = r.name; dup.major = true; }
        dup.sig = dup.sig || r.sig;
      } else {
        intersections.push(r);
      }
    }

    // POIs
    const rawPois = [];
    const seenPoi = new Set();
    for (const nd of poiNodes) {
      const nm = nd.tags.name;
      if (!nm || seenPoi.has(nm)) continue;
      const [x, y] = toLocalXY(nd.lat, nd.lon, lat0, lon0);
      const [s, d] = projectToPoly(x, y, poly);
      if (d < 160 && s > 15 && s < totalLen - 15) {
        seenPoi.add(nm);
        const isMetro = nd.tags.railway === 'station' || nd.tags.station === 'subway';
        const kind = isMetro ? 'metro' : (nd.tags.leisure === 'park' ? 'park' : 'landmark');
        rawPois.push({ s: Math.round(s), name: nm, kind, x: Math.round(x), y: Math.round(y), prio: isMetro ? 10 : 5 });
      }
    }
    rawPois.sort((a, b) => b.prio - a.prio || a.s - b.s);
    const pois = [];
    for (const p of rawPois) {
      if (pois.every(q => Math.abs(q.s - p.s) > 120)) pois.push(p);
    }
    pois.sort((a, b) => a.s - b.s);

    // Elevation profile via Open-Meteo
    onStatus('3/3 실제 지형 고도 불러오는 중...');
    let elevs = poly.map(() => 35);
    try {
      const lats = poly.map(p => p.lat.toFixed(5)).join(',');
      const lons = poly.map(p => p.lon.toFixed(5)).join(',');
      const eResp = await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${lats}&longitude=${lons}`);
      if (eResp.ok) {
        const eJson = await eResp.json();
        if (Array.isArray(eJson.elevation) && eJson.elevation.length === poly.length) {
          elevs = eJson.elevation;
        }
      }
    } catch (_) {}

    const geoidAdj = altMode === 'ellipsoid' ? approxGeoidN(lat0, lon0) : 0;
    const smoothElev = elevs.map((_, i) => {
      const lo = Math.max(0, i - 1), hi = Math.min(elevs.length - 1, i + 1);
      let sum = 0;
      for (let k = lo; k <= hi; k++) sum += elevs[k];
      return Math.round(((sum / (hi - lo + 1)) + geoidAdj) * 100) / 100;
    });

    const routeObj = {
      id: 'custom_' + Date.now(),
      title: cityLabel ? `${roadTitle} · ${cityLabel}` : roadTitle,
      subtitle: `${(totalLen / 1000).toFixed(2)} km · 교차로 ${intersections.length}곳`,
      country,
      totalLen: Math.round(totalLen * 10) / 10,
      roadWidth: country === 'KR' ? 17.0 : 15.0,
      path: poly.map((p, i) => [p.x, p.y, p.s, p.lat, p.lon, smoothElev[i]]),
      intersections: intersections.map(it => [it.s, it.name, it.major ? 1 : 0, it.sig ? 1 : 0, it.x, it.y]),
      bridges,
      pois: pois.map(p => [p.s, p.name, p.kind, p.x, p.y])
    };

    try { sessionStorage.setItem(cacheKey, JSON.stringify(routeObj)); } catch (_) {}
    return routeObj;
  }

  async function loadBundledOrLive(roadEntry, opts) {
    if (roadEntry && roadEntry.bundled) {
      const resp = await fetch(roadEntry.bundled);
      if (resp.ok) return await resp.json();
    }
    return fetchLiveRoad(roadEntry.query || roadEntry.name, opts);
  }

  global.PowerlineRouteLoader = {
    CATALOG: ROAD_CATALOG,
    loadBundledOrLive,
    fetchLiveRoad
  };
})(window);
