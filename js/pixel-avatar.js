(function () {
  const AVATAR_CATALOG = {
    dye: [
      ['auto','기본색'],['pearl','진주빛','#e5d8cb','#a48380','#fff9f5','#ffffff'],
      ['ink','흑단','#302934','#151122','#544b60','#948ca4'],
      ['ash','애쉬 블루','#536586','#222742','#849bc9','#e5edff'],
      ['honey','허니 골드','#e9ae57','#8e4e29','#ffdf8c','#fffce3'],
      ['rose','로즈 핑크','#da769b','#863456','#ffbcd4','#fff3f9'],
      ['lilac','라일락','#9489cb','#483566','#d3cbff','#ffffff']
    ].map(([id,name,base,shade,hi,shine])=>({id,name,base,shade,hi,shine,unlockLevel:1})),
    backdrop: [{id:'plain',name:'없음',unlockLevel:1},{id:'wings',name:'천사 날개',unlockLevel:6},
      {id:'cape',name:'별빛 망토',unlockLevel:2}],
    eyewear: [{id:'bare',name:'없음',unlockLevel:1},{id:'round',name:'둥근 안경',unlockLevel:2},
      {id:'patch',name:'반창고',unlockLevel:1}],

    bg: [
      {id:'bg_studio',name:'화이트 스튜디오',unlockLevel:1,top:'#ffffff',bottom:'#ffffff',floor:'#ffffff'},
      {id:'bg_breeze',name:'아침 산들바람',unlockLevel:1,top:'#d3f6fa',bottom:'#f5fdff',floor:'#c6e7cb'},
      { id: 'bg_sky', name: '맑은 하늘', unlockLevel: 1, top: '#dbeafe', bottom: '#eff6ff', floor: '#93c5fd', clouds: true },
      { id: 'bg_mint', name: '민트 초원', unlockLevel: 1, top: '#d1fae5', bottom: '#ecfdf5', floor: '#6ee7b7' },
      { id: 'bg_cherry', name: '벚꽃 핑크', unlockLevel: 1, top: '#fce7f3', bottom: '#fdf2f8', floor: '#f9a8d4', petals: true },
      { id: 'bg_lavender', name: '라벤더 꿈빛', unlockLevel: 2, top: '#ede9fe', bottom: '#f5f3ff', floor: '#c4b5fd' },
      { id: 'bg_sunset', name: '노을빛', unlockLevel: 2, top: '#fed7aa', bottom: '#fff7ed', floor: '#fdba74' },
      { id: 'bg_ocean', name: '푸른 바다', unlockLevel: 2, top: '#bae6fd', bottom: '#e0f2fe', floor: '#38bdf8', clouds: true },
      { id: 'bg_forest', name: '에메랄드 숲', unlockLevel: 3, top: '#bbf7d0', bottom: '#dcfce7', floor: '#34d399' },
      { id: 'bg_winter', name: '눈 내리는 겨울', unlockLevel: 3, top: '#cbd5e1', bottom: '#f1f5f9', floor: '#94a3b8', snow: true },
      { id: 'bg_galaxy', name: '밤하늘 우주', unlockLevel: 4, top: '#1e1b4b', bottom: '#312e81', floor: '#4338ca', stars: true },
      { id: 'bg_arcade', name: '레트로 아케이드', unlockLevel: 4, top: '#3b0764', bottom: '#581c87', floor: '#a855f7', grid: true },
      { id: 'bg_rainbow', name: '무지개 파스텔', unlockLevel: 5, top: '#fef08a', bottom: '#fce7f3', floor: '#93c5fd', stars: true },
      { id: 'bg_gold', name: '황금빛 오라', unlockLevel: 6, top: '#fef08a', bottom: '#fffbeb', floor: '#fcd34d', stars: true }
    ],
    skin: [
      { id: 'skin_fair', name: '밝은 톤', unlockLevel: 1, base: '#ffe9dc', shade: '#f3c8b2', deep: '#dfa48a', blush: '#fda4af' },
      { id: 'skin_light', name: '기본 톤', unlockLevel: 1, base: '#ffdbc5', shade: '#ebb596', deep: '#d18e6b', blush: '#fb7185' },
      { id: 'skin_warm', name: '따뜻한 톤', unlockLevel: 1, base: '#f7c59e', shade: '#d99c70', deep: '#b87649', blush: '#f43f5e' },
      { id: 'skin_tan', name: '건강한 톤', unlockLevel: 1, base: '#dda070', shade: '#b8794b', deep: '#915830', blush: '#e11d48' }
    ],
    hair: [
      { id: 'hair_short', name: '단정한 숏컷', unlockLevel: 1, base: '#2c252b', shade: '#181317', hi: '#4e424c', shine: '#7a6977' },
      { id: 'hair_bob', name: '귀여운 단발', unlockLevel: 1, base: '#54382c', shade: '#362119', hi: '#785242', shine: '#a67a67' },
      { id: 'hair_spiky', name: '뾰족 스포츠', unlockLevel: 2, base: '#1e293b', shade: '#0f172a', hi: '#475569', shine: '#94a3b8' },
      { id: 'hair_long', name: '실버 웨이브', unlockLevel: 2, base: '#dfd6ce', shade: '#b3a79e', hi: '#f5efe9', shine: '#ffffff' },
      { id: 'hair_twin', name: '양갈래 머리', unlockLevel: 3, base: '#78350f', shade: '#451a03', hi: '#b45309', shine: '#f59e0b' },
      {id:'hair_rosebun',name:'로즈 올림머리',unlockLevel:1,base:'#d65e72',shade:'#8e354d',hi:'#ffad9d',shine:'#fff1c8'},
      { id: 'hair_pink', name: '핑크 스타', unlockLevel: 5, base: '#ec4899', shade: '#be185d', hi: '#f472b6', shine: '#fbcfe8' }
    ],
    eyes: [
      { id: 'eyes_normal', name: '초롱한 눈', unlockLevel: 1, iris: '#6b4226', irisDark: '#3b2110' },
      { id: 'eyes_happy', name: '반달 웃음', unlockLevel: 1, iris: '#6b4226', irisDark: '#3b2110' },
      { id: 'eyes_gentle', name: '순둥한 눈', unlockLevel: 1, iris: '#475569', irisDark: '#1e293b' },
      { id: 'eyes_wink', name: '상큼 윙크', unlockLevel: 2, iris: '#2563eb', irisDark: '#1e3a8a' },
      { id: 'eyes_cat', name: '고양이 눈매', unlockLevel: 2, iris: '#059669', irisDark: '#064e3b' },
      { id: 'eyes_sleepy', name: '나른한 졸림', unlockLevel: 2, iris: '#6366f1', irisDark: '#312e81' },
      { id: 'eyes_shock', name: '깜짝 동그란눈', unlockLevel: 3, iris: '#1e293b', irisDark: '#0f172a' },
      { id: 'eyes_sparkle', name: '별빛 눈동자', unlockLevel: 3, iris: '#7c3aed', irisDark: '#4c1d95' },
      { id: 'eyes_smug', name: '자신만만 씩', unlockLevel: 3, iris: '#b45309', irisDark: '#78350f' },
      { id: 'eyes_heart', name: '하트 뿅뿅', unlockLevel: 4, iris: '#e11d48', irisDark: '#9f1239' },
      { id: 'eyes_cool', name: '시크 선글라스', unlockLevel: 4, iris: '#0f172a', irisDark: '#020617' },
      {id:'eyes_violet',name:'보랏빛 유리알',unlockLevel:1,iris:'#7343d3',irisDark:'#2b135d'},
      { id: 'eyes_ruby', name: '루비 글로시', unlockLevel: 5, iris: '#dc2626', irisDark: '#7f1d1d' }
    ],
    outfit: [
      { id: 'outfit_tshirt', name: '스포티 유니폼', unlockLevel: 1, top: '#ffffff', topShade: '#cbd5e1', bottom: '#334155', accent: '#2563eb', accent2: '#ef4444' },
      { id: 'outfit_hoodie', name: '스카이 후드티', unlockLevel: 1, top: '#3b82f6', topShade: '#1d4ed8', bottom: '#1e293b', accent: '#93c5fd', accent2: '#ffffff' },
      { id: 'outfit_cardigan', name: '파스텔 가디건', unlockLevel: 1, top: '#fbcfe8', topShade: '#f472b6', bottom: '#475569', accent: '#ffffff', accent2: '#be185d' },
      { id: 'outfit_check', name: '체크 셔츠', unlockLevel: 2, top: '#ef4444', topShade: '#b91c1c', bottom: '#1e3a8a', accent: '#1e293b', accent2: '#ffffff' },
      { id: 'outfit_overall', name: '데님 멜빵바지', unlockLevel: 2, top: '#fef08a', topShade: '#eab308', bottom: '#2563eb', accent: '#fbbf24', accent2: '#ffffff' },
      { id: 'outfit_vest', name: '스쿨 조끼 교복', unlockLevel: 2, top: '#1e293b', topShade: '#0f172a', bottom: '#334155', accent: '#ffffff', accent2: '#e11d48' },
      { id: 'outfit_track', name: '레드 체육복', unlockLevel: 3, top: '#ef4444', topShade: '#b91c1c', bottom: '#991b1b', accent: '#ffffff', accent2: '#fde047' },
      { id: 'outfit_chef', name: '꼬마 셰프복', unlockLevel: 3, top: '#ffffff', topShade: '#e2e8f0', bottom: '#1e293b', accent: '#f97316', accent2: '#94a3b8' },
      { id: 'outfit_wizard', name: '마법사 로브', unlockLevel: 4, top: '#6d28d9', topShade: '#4c1d95', bottom: '#3b0764', accent: '#fde047', accent2: '#c4b5fd' },
      { id: 'outfit_ninja', name: '밤의 닌자 도복', unlockLevel: 4, top: '#1e293b', topShade: '#0f172a', bottom: '#0f172a', accent: '#dc2626', accent2: '#94a3b8' },
      { id: 'outfit_astro', name: '우주비행사 슈트', unlockLevel: 5, top: '#f8fafc', topShade: '#cbd5e1', bottom: '#e2e8f0', accent: '#f97316', accent2: '#38bdf8' },
      { id: 'outfit_santa', name: '산타 망토 코트', unlockLevel: 5, top: '#dc2626', topShade: '#991b1b', bottom: '#991b1b', accent: '#ffffff', accent2: '#fbbf24' },
      {id:'outfit_chick',name:'병아리 앞치마',unlockLevel:1,top:'#385177',topShade:'#19223b',bottom:'#3a4565',accent:'#ffd557',accent2:'#fffaf0'},
      { id: 'outfit_royal', name: '기사단 갑옷', unlockLevel: 6, top: '#94a3b8', topShade: '#475569', bottom: '#334155', accent: '#f59e0b', accent2: '#e2e8f0' }
    ],
    accessory: [
      { id: 'acc_none', name: '착용 안 함', unlockLevel: 1 },
      { id: 'acc_bandaid', name: '볼 반창고', unlockLevel: 1 },
      { id: 'acc_glasses', name: '둥근 안경', unlockLevel: 2 },
      { id: 'acc_cap', name: '야구 모자', unlockLevel: 2 },
      { id: 'acc_cat_ears', name: '고양이 귀 머리띠', unlockLevel: 2 },
      { id: 'acc_ribbon', name: '벨벳 헤어밴드', unlockLevel: 3 },
      { id: 'acc_bunny_ears', name: '토끼 귀 머리띠', unlockLevel: 3 },
      { id: 'acc_beret', name: '화가 베레모', unlockLevel: 3 },
      { id: 'acc_flower', name: '봄꽃 화관', unlockLevel: 4 },
      { id: 'acc_headphones', name: '게이밍 헤드셋', unlockLevel: 4 },
      { id: 'acc_wizard_hat', name: '별빛 마법 모자', unlockLevel: 4 },
      { id: 'acc_santa_hat', name: '산타 모자', unlockLevel: 5 },
      { id: 'acc_crown', name: '황금 왕관', unlockLevel: 5 },
      { id: 'acc_wings', name: '천사 날개', unlockLevel: 6 }
    ]
  };

  // Keep legacy accessory IDs readable, but offer each item in just one slot.
  const legacy = {acc_glasses:['eyewear','round'],acc_bandaid:['eyewear','patch'],acc_wings:['backdrop','wings']};
  AVATAR_CATALOG.accessory = AVATAR_CATALOG.accessory.filter(item=>!legacy[item.id]);
  function splitSlots(config) {
    const slot = legacy[config.accessory];
    return slot ? {...config,accessory:'acc_none',[slot[0]]:slot[1]} : config;
  }
  const CATEGORY_LABELS = {
    dye:'머리색', eyewear:'얼굴 장식', backdrop:'등 장식',
    bg: '배경',
    skin: '피부',
    hair: '헤어',
    eyes: '표정',
    outfit: '의상',
    accessory: '액세서리'
  };

  const OL = '#1b1524';

  function findItem(cat, id) {
    const list = AVATAR_CATALOG[cat] || [];
    return list.find((item) => item.id === id) || list[0];
  }

  function px(x, y, w, h, fill) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  }

  function drawRows(rows, offsetX, offsetY, palette) {
    let out = '';
    for (let r = 0; r < rows.length; r++) {
      const line = rows[r];
      let c = 0;
      while (c < line.length) {
        const ch = line[c];
        if (ch === '.' || !palette[ch]) {
          c++;
          continue;
        }
        let len = 1;
        while (c + len < line.length && line[c + len] === ch) {
          len++;
        }
        out += `<rect x="${offsetX + c}" y="${offsetY + r}" width="${len}" height="1" fill="${palette[ch]}"/>`;
        c += len;
      }
    }
    return out;
  }

  let spriteId = 0;
  function renderPixelAvatar(config = {}, size = 96, extraClass = '') {
    config=splitSlots(config);
    const bg = findItem('bg', config.bg);
    const skin = findItem('skin', config.skin);
    const style = findItem('hair',config.hair);
    const dye = findItem('dye',config.dye);
    const hair = dye.base ? {...dye,id:style.id} : style;
    const eyes = findItem('eyes', config.eyes);
    const outfit = findItem('outfit', config.outfit);
    const acc = findItem('accessory', config.accessory);

    let svg = '';

    // 1. Background (48x54)
    if (bg.id==='bg_breeze') {
      const id='breeze'+(spriteId+1);
      svg+='<defs><linearGradient id="'+id+'" x2="0%" y2="100%"><stop stop-color="'+bg.top+'"/><stop offset="1" stop-color="'+bg.bottom+'"/></linearGradient></defs>';
      svg+=px(0,0,48,44,'url(#'+id+')')+px(0,44,48,10,bg.floor);
    } else {
      svg+=px(0,0,48,31,bg.top)+px(0,31,48,23,bg.bottom);
      svg+=px(15,48,18,1,bg.floor);
    }
    if (bg.clouds) {
      svg += px(5, 8, 8, 3, '#ffffff');
      svg += px(7, 7, 4, 1, '#ffffff');
      svg += px(35, 12, 9, 3, '#ffffff');
      svg += px(37, 11, 5, 1, '#ffffff');
    }
    if (bg.petals) {
      svg += px(6, 9, 2, 1, '#f472b6');
      svg += px(39, 13, 2, 1, '#f472b6');
      svg += px(10, 22, 1, 2, '#f9a8d4');
      svg += px(37, 27, 2, 1, '#f472b6');
    }
    if (bg.snow) {
      svg += px(6, 8, 2, 2, '#ffffff');
      svg += px(38, 10, 2, 2, '#ffffff');
      svg += px(9, 21, 1, 1, '#ffffff');
      svg += px(36, 25, 2, 2, '#ffffff');
      svg += px(41, 18, 1, 1, '#ffffff');
    }
    if (bg.grid) {
      for (let gx = 4; gx < 48; gx += 8) svg += px(gx, 30, 1, 24, 'rgba(232,121,249,0.22)');
      for (let gy = 34; gy < 54; gy += 5) svg += px(0, gy, 48, 1, 'rgba(232,121,249,0.22)');
    }
    if (bg.stars) {
      svg += px(6, 7, 1, 1, '#fef08a');
      svg += px(40, 9, 1, 1, '#fef08a');
      svg += px(8, 20, 1, 1, '#ffffff');
      svg += px(39, 24, 1, 1, '#ffffff');
      svg += px(11, 11, 1, 1, '#fde047');
    }

    // Back accessory: Angel Wings
    if (acc.id === 'acc_wings' || config.backdrop === 'wings') {
      const wingsRows = [
        'OOOO........................OOOO',
        'OwwwOO....................OOwwwO',
        'OwwwwwOO................OOwwwwwO',
        'OwwwwwwwO..............OwwwwwwwO',
        '.OwwsswwO..............OwwsswwO.',
        '..OwwsswO..............OwsswwO..',
        '...OOOOO................OOOOO...'
      ];
      svg += drawRows(wingsRows, 8, 28, { O: OL, w: '#ffffff', s: '#cbd5e1' });
    }

    // Shared coordinates keep existing hats and outfit details aligned.
    const key = 'sprite' + (++spriteId);
    const path = (d, fill, stroke = 'none', width = 1) =>
      '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width + '" stroke-linejoin="round"/>';
    const oval = (x,y,rx,ry,fill) =>
      '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';
    function gradient(name, colors) {
      const id = key + name;
      svg += '<defs><linearGradient id="'+id+'" x2="0%" y2="100%">' +
        colors.map((c,i) => '<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('') +
        '</linearGradient></defs>';
      return 'url(#'+id+')';
    }
    function pair(draw) {
      for (const flip of [false,true]) {
        if (flip) svg += '<g transform="translate(48 0) scale(-1 1)">';
        draw(flip);
        if (flip) svg += '</g>';
      }
    }
    const h = hair.id.slice(5);
    const e = eyes.id.slice(5);
    const white = '#fff';
    const locks = gradient('locks',[hair.base,hair.hi,hair.base,hair.shade]);
    const fringe = gradient('fringe',[hair.shade,hair.base,hair.hi,hair.hi,hair.base,hair.shade]);
    const cloth = gradient('cloth',[outfit.topShade,outfit.top,outfit.top,outfit.topShade]);
    const iris = gradient('iris',[OL,eyes.irisDark,eyes.iris,'#ffd8ac']);
    const face = gradient('face',[skin.deep,skin.shade,skin.base,skin.base,skin.shade]);
    svg += oval(24,49.6,9,1.2,'#29244926');
    if (config.backdrop === 'cape') {
      svg += path('M17 30Q12 40 5 44L15 48L24 44L35 47L42 44L31 30Z','#342963',OL);
      svg += path('M16 34L9 44L15 46L11 44ZM32 33L39 44L34 45L37 43Z','#ffc960');
    }
    if (h === 'long' || h === 'pink') {
      svg += path('M10 16C7 23 16 29 8 34S4 45 11 47Q9 45 10 43Q11 50 22 48L31 45Q40 43 37 35Q42 33 38 24L36 15Z',locks,OL,.7);
      svg += path('M10 21Q16 29 9 34T8 46Q6 41 14 36L14 39Q10 44 14 47L19 41L32 40Q40 38 35 26L30 23Z',hair.hi);
      svg += path('M10 19Q16 27 11 32C8 35 3 34 2 40Q3 37 8 36Q18 31 14 23ZM15 32Q12 37 8 38Q4 40 7 44Q6 40 12 38L18 34Z',hair.hi,hair.shade,.45);
      svg += path('M12 32C9 36 1 36 6 43Q5 38 11 36L16 30M11 46Q10 42 15 40ZM34 30Q39 36 34 41Q37 36 34 30',hair.shine);
    }
    if (h === 'rosebun') {
      const {base,shade,hi,shine}=hair;
      svg += path('M15 23L35 13Q40 17 37 21L39 24L38 27L35 29L33 33L32 31L29 34L27 32L18 33L14 28Z',shade,OL,.8);
      svg += path('M35 17L39 21L39 25L37 28L36 25L37 23L34 20Z',base);
      svg += path('M36 20L39 22L38 25L38 23Z',hi);
      svg += path('M34 26Q38 29 35 32L35 30L33 34M37 21Q42 22 39 26','none',base,.6);
      svg += path('M23 9L21 5H23L25 6L28 3H31L29 5H33L36 7L38 8L40 11V15L38 18L36 19Z',base,OL,.7);
      svg += path('M25 8L28 5L29 5L28 7L33 6L37 9L33 8L35 10L38 12L39 11L39 16L36 18L30 11Z',shade);
      svg += path('M22 5L24 6L23 6ZM25 7L28 3L30 3L28 5L27 7ZM30 6L32 5L36 7L33 7L33 8ZM36 8L39 11L39 13L38 11Z',hi);
      svg += path('M29 5Q32 1 36 6M35 7Q41 7 41 13M23 7L20 6','none',base,.45);
    }
    pair(() => {
      if (h === 'long' || h === 'pink') {
        svg += path('M11 22Q8 27 12 30L10 33L14 30Z',locks,hair.shade,.5);
      } else if (h === 'twin') {
        svg += path('M13 12Q3 8 5 23Q7 32 3 35Q8 35 9 31L9 36Q16 30 12 21Z',locks,OL);
        svg += path('M6 20Q6 12 10 14Q7 16 8 23Z',hair.shine);
        svg += path('M9 12L13 11L14 16L9 17Z','#ef476f',OL);
      } else if (h === 'bob') {
        svg += path('M12 12Q7 18 9 30L8 32Q14 34 21 30V14Z',locks,OL);
        svg += path('M11 19L10 31L13 28Z',hair.hi);
      }
    });
    if (outfit.id === 'outfit_chick') {
      const denim=gradient('denim',['#172039','#49628d','#202440']);
      const linen=gradient('linen',['#d6c7ba','#fffefa','#fff9ed','#c6b8b2']);
      pair(right=>{
        svg+=path('M19 40H24L23 47H19Z',denim,OL,.75);
        svg+=path('M19 44H23V46H19Z','#c4d8f2');
        if (right) svg+='<g transform="translate(42 0) scale(-1 1)">';
        svg+=path('M18 45H22L23 47V50H15V48L18 47Z','#887bc7','#231b37',.8);
        svg+=path('M16 48L19 46H21L19 48ZM15 49H23V50H15Z','#fcf9ff');
        svg+=px(19,46,3,.6,'#d1c7ff')+px(18,47,3,.6,'#584877');
        svg+=px(19,45.5,2,.5,'#faf7ff')+px(16,48,6,.5,'#b8a6ee');
        if (right) svg+='</g>';
        svg+=path('M18 34L15 36L14 39L15 39L15 42L17 44H20L21 40Z',skin.shade,OL,.8);
        svg+=path('M16 37L15 40L16 42L18 43L19 39L17 37Z',skin.base);
        svg+=path('M16 34L19 31H22L20 38L15 37Z',denim,OL,.8);
        svg+=path('M16 35L20 36V37L16 36Z','#afc9e2');
        svg+=px(16,39,1,2,'#ffffff88');
      });
      svg+=path('M19 30H29L30 40H18Z',denim,OL,.8);
      svg+=path('M18 31L20 31L21 38H19ZM27 31H29L28 38H26Z',linen,OL,.45);
      svg+=path('M21 31L24 33L27 31L26 34L24 36L22 34Z','#8a1425',OL,.5);
      svg+=px(23,32,2,1,'#fc553b');
      svg+=path('M19 36H28L29 39V43L27 44H19L17 43L18 39Z',linen,OL,.75);
      svg+=path('M19 37H28L27 38H20ZM19 42L22 43H19Z','#fff');
      svg+=path('M21 40L22 38H24L25 39V41L24 42H21Z','#ffda5c');
      svg+=px(18.5,39,.5,3,'#ded3bd')+px(27.5,38,.5,4,'#d6cbbc');
      svg+=path('M19 42L20 41L21 43ZM27 41L26 43H27Z','#ddcbaf');
      svg+=px(21,39,1,1,OL)+px(20,40,2,.7,'#ec8838')+px(24,40,2,1,'#f2ae31');
    } else {
    pair(() => {
      // Socks, shorts and high-top sneakers.
      svg += path('M18 39H24L23 47H18Z','#f7f6ff',OL);
      svg += px(18,43,5,1,outfit.accent);
      svg += path('M18 45H23V49H15Q14 46 18 45Z','#302c42',OL);
      svg += path('M15 48H23V49H15ZM17 46H20V47H17Z',white);
      svg += path('M17 37H24V42L18 43Z',outfit.bottom,OL);
      svg += path('M18 39L22 40L19 41Z','#ffffff55');
      svg += path('M18 33Q14 33 13 39Q12 43 16 42Q18 42 18 39L20 35Z',skin.shade,OL);
      svg += oval(15.5,40,1.7,1.6,skin.base);
      svg += path('M20 31Q15 31 14 36L18 38L21 34Z',cloth,OL);
      svg += path('M15 35L18 36L18 37L14 36Z',outfit.accent);
    });
    svg += path('M19 30H29L30 38Q23 40 17 38Z',cloth,OL);
    svg += path('M19 32L22 35L24 33L26 35L29 32Z',outfit.accent);
    svg += path('M16 47L20 45L21 46L18 47ZM25 46L28 45L30 46L27 47Z','#a3a5b4');
    svg += px(18,47,1,1,white)+px(26,47,1,1,white);

    if (outfit.id === 'outfit_tshirt') {
      svg += path('M18 36L20 31H27L29 36L25 38H19Z',white);
      svg += path('M17 34L20 31H23L19 33L18 35ZM26 31L30 32L31 35L29 33Z','#c42a35');
      svg += path('M23 33H26V35L24.5 36L23 35Z','#426aa8','#19355e',.4);
      svg += path('M23 34L25 35L24 33',white);
      svg += path('M17 39H30V42L25 43L24 41L22 43L18 42Z','#302d35',OL,.7);
      svg += px(18,39,11,.7,'#63616b')+px(19,43,4,2,OL)+px(25,43,4,2,OL);
    } else if (outfit.id === 'outfit_hoodie') {
      svg += px(22, 33, 1, 4, outfit.accent2);
      svg += px(25, 33, 1, 4, outfit.accent2);
      svg += px(20, 36, 8, 2, outfit.topShade);
    } else if (outfit.id === 'outfit_cardigan') {
      svg += px(21, 33, 6, 4, '#ffffff');
      svg += px(23, 33, 2, 2, outfit.accent2);
      svg += px(20, 33, 1, 4, outfit.topShade);
      svg += px(27, 33, 1, 4, outfit.topShade);
    } else if (outfit.id === 'outfit_check') {
      svg += px(20, 33, 1, 4, outfit.accent);
      svg += px(24, 33, 1, 4, outfit.accent);
      svg += px(28, 33, 1, 4, outfit.accent);
      svg += px(17, 35, 14, 1, outfit.accent);
    } else if (outfit.id === 'outfit_overall') {
      svg += px(19, 33, 2, 5, outfit.bottom);
      svg += px(27, 33, 2, 5, outfit.bottom);
      svg += px(19, 35, 1, 1, outfit.accent);
      svg += px(28, 35, 1, 1, outfit.accent);
    } else if (outfit.id === 'outfit_vest') {
      svg += px(22, 33, 4, 2, outfit.accent);
      svg += px(23, 34, 2, 3, outfit.accent2);
    } else if (outfit.id === 'outfit_track') {
      svg += px(23, 33, 2, 5, outfit.accent);
    } else if (outfit.id === 'outfit_chef') {
      svg += px(22, 33, 4, 1, outfit.accent);
      svg += px(20, 34, 1, 1, outfit.accent2);
      svg += px(27, 34, 1, 1, outfit.accent2);
      svg += px(20, 36, 1, 1, outfit.accent2);
      svg += px(27, 36, 1, 1, outfit.accent2);
    } else if (outfit.id === 'outfit_wizard') {
      svg += px(17, 33, 14, 8, outfit.top);
      svg += px(21, 33, 6, 8, outfit.topShade);
      svg += px(23, 35, 2, 2, outfit.accent);
    } else if (outfit.id === 'outfit_ninja') {
      svg += px(18, 33, 12, 1, outfit.accent);
      svg += px(17, 36, 14, 1, outfit.accent);
      svg += px(23, 36, 2, 2, outfit.accent2);
    } else if (outfit.id === 'outfit_astro') {
      svg += px(20, 34, 8, 3, outfit.accent);
      svg += px(22, 35, 4, 1, outfit.accent2);
    } else if (outfit.id === 'outfit_santa') {
      svg += px(17, 33, 14, 1, outfit.accent);
      svg += px(23, 33, 2, 6, outfit.accent);
      svg += px(17, 37, 14, 1, '#1e293b');
      svg += px(23, 37, 2, 1, outfit.accent2);
    } else if (outfit.id === 'outfit_royal') {
      svg += px(23, 33, 2, 5, outfit.accent);
      svg += px(19, 34, 2, 2, outfit.accent2);
      svg += px(27, 34, 2, 2, outfit.accent2);
    }
    // Narrow cuffs and reflected light on the shoes.
    svg += path('M14 37L17 38L16 39L14 38ZM31 37L34 36L34 37L31 39Z','#70485544');
    svg += path('M16 47L17 46H19L17 47ZM25 47L26 46H28L26 47Z','#e0dfed');
    svg += path('M19 38L23 37L21 38ZM28 35L30 38H27Z','#21203427');
    }
    // Face and ears
    svg += '<g transform="translate(-.8 -.7)">';
    svg += path('M11 20C11 5 37 5 37 20L36 23C41 19 41 28 35 27Q33 32 24 32Q15 32 13 27C7 28 7 20 12 23Z',face,OL);
    svg += oval(24,26,10,5,skin.base);
    svg += '<g transform="translate(0 1.1) scale(.935 .96)">';
    pair(right => {
      svg += oval(11,24,1,1.4,skin.deep);
      svg += oval(15.5,27,2.8,1.3,skin.blush+'70');
      svg += px(14,26.5,1,.6,white);
      svg += path('M15 20Q18 18 21 20Q18 19 15 21',hair.shade);
      if (e === 'happy' || (right && e === 'wink')) {
        svg += path('M14 25Q17 18 21 25Q17 22 14 25',OL);
      } else if (e === 'heart') {
        svg += path('M18 27C9 21 16 19 18 22C21 18 26 22 18 27',iris);
        svg += px(15.5,22,1,1,white);
      } else if (e === 'cool') {
        svg += path('M12 21H24V22H22Q22 28 16 26Q14 26 13 22H12Z',OL);
        svg += path('M15 22H19L16 25Z','#8498b8');
      } else if (e === 'violet') {
        // Half-unit pixels preserve individual lashes and iris reflections.
        svg+='<g transform="translate('+(right?14:13)+' 20.5) scale(.48)">';
        svg+=drawRows([
          '.....dddddd.......',
          '...dkkkkkkkdd.....',
          '.dkkkkkkkkkkkd....',
          'kkkdkpppppppkkd...',
          '.kkdpppwwdpppkkd..',
          '..kdpppwwdpppvkw..',
          '..ddpppppppvvvww..',
          '..wdvppppppvvvww..',
          '..wwvvpdpvvvvlww..',
          '..wwlvvvvvvllwww..',
          '...wwllwwllwlww...',
          '....wwllllllww....',
          '......wwwwww......'
        ],0,0,{k:'#110e20',d:'#422239',p:'#291553',v:'#7046cd',l:'#bcafff',w:white});
        svg+='</g>';
      } else {
        const lid = {sleepy:23,smug:22,gentle:21.5,shock:19.5}[e] || 20.5;
        svg += '<g transform="translate(0 '+lid+') scale(1 '+((27-lid)/7)+')">';
        svg += oval(18,3.6,3.6,3.3,white);
        svg += oval(18,3.5,e === 'shock' ? 1.8 : 2.9,3.4,iris);
        svg += oval(18,3,e === 'cat' ? .6 : 1.5,2.2,OL);
        svg += path('M16 4L17 5L16.5 6ZM18 5L19 5L18 6.6ZM20 3L20 5L19.5 5Z','#fff1c994');
        svg += path('M15 4Q17 8 20 5L19 6L17 6.5Z','#ffdfb5');
        svg += path('M14 1Q18 -2 22 1L20 1Q17 0 15 3L13 2Z','#281d29');
        svg += path(e === 'smug' ? 'M13 -1L22 1V2L15 1Z' :
          'M12.5 0L15 .4Q19 -1.4 22 1.6Q18 .4 15 3L13 2L14 2Z',OL);
        if (e === 'cat') svg += path('M12 -1L16 1L15 3Z',OL);
        svg += oval(right ? 19 : 17,2.1,1.05,1.15,white);
        svg += px(right ? 16 : 19,4.7,1,1,white);
        if (e === 'sparkle') svg += path('M18 1L18.6 3L21 4L18.6 4.4L18 6L17 4L15 4L17 3Z','#fff598');
        svg += '</g>';
      }
    });
    svg += '</g><g transform="translate(-1.6 0)">';
    if (e==='violet') svg+=px(22.5,29,1.6,.55,'#cf7e85');
    else if (e === 'shock') svg += oval(24,29,1.2,1.5,'#943e48');
    else if (e === 'cat') svg += path('M21 28Q23 30 24 28Q25 30 27 28','none','#813b48',.7);
    else if (['cool','smug','sleepy','gentle'].includes(e))
      svg += path('M22 28Q24 29 26 27.7Q25 30 22 28','#873848');
    else {
      svg += path('M21.5 28H26.5Q24 33 21.5 28','#ac4156');
      svg += oval(24,29.5,1.4,.65,'#ff9093');
    }

    svg += '</g>';
    if (h === 'rosebun') {
      const {base,shade,hi,shine} = hair;
      // Sweep the fringe to the left, leaving the opposite ear visible.
      svg += path('M10 23L10 17L11 17L11 14L13 12L14 10L18 8L21 7H27L31 8L35 11L37 14V19L35 22L33 23L33 25L31 22L30 19L27 16L27 19L25 16L23 20L24 16L22 18L19 20L16 20L19 17L13 21L11 25Z',base,OL,.65);
      svg += path('M11 18L12 15L18 9L22 8L25 9L29 11L34 12L36 16L32 13L34 17L30 15L34 20L31 19L27 15L26 12L24 15L23 14L19 19L17 19L13 21L11 24Z',hi);
      svg += path('M12 15L16 11L18 11L20 9H23L21 11L24 10L20 15L17 17L18 14L16 16L15 15L12 18ZM21 17L24 12L23 16L20 19L18 20ZM26 13L29 16L29 18L26 16Z',shine);
      svg += path('M13 15L17 11L16 14L14 16ZM18 13L20 11L21 13L19 16L17 16ZM26 14L27 16L26 18L25 16Z','#fffdf5c9');
      svg += path('M22 7L28 8L34 11L37 15L37 18L34 14L30 12L32 12L27 10L28 12L23 9ZM34 17L36 19L33 23L32 21L34 22ZM14 20L18 17L16 20L12 23Z',shade);
      svg += path('M10 20Q7 24 11 28L14 30L12 32Q10 35 14 37L13 34L15 31Q16 30 13 28Q9 25 14 21L16 18L13 20Z',base,OL,.55);
      svg += path('M10 21Q7 26 14 29L12 28L10 25L12 22L16 19M13 31Q10 34 14 37L12 34Z',hi);
      svg += path('M13 15L9 14L8 13M12 16L8 17M34 20Q40 17 40 23M36 27L37 31L36 35M17 31Q14 33 16 36','none',base,.45);
      svg += path('M34 23Q37 20 38 23L37 25L34 27Z',skin.base,OL,.6);
      svg += path('M35 24L37 22L37 24L36 23L35 25',skin.deep);
      svg += px(34,26,1,1,'#ffdf71');
      svg += path('M11 20L13 15L12 19L16 16L14 19ZM16 15L19 10L18 14L17 13ZM26 10L29 12L27 10L32 13L29 13Z',hi);
      svg += path('M13 17L15 14L14 17ZM19 14L21 11L20 14L18 16ZM24 12L22 16L23 13Z',shine);
      svg += path('M30 15L33 17L32 17L34 20ZM24 8L28 8L33 11L29 10Z',shade+'aa');
      svg += path('M11 21L9 24L12 27M14 30L12 33L13 35M37 18L39 16L40 13','none',hi,.4);
      for(const [x,y] of [[13,16],[15,12],[18,10],[20,10],[17,15],[22,14],[29,15],[31,15],[12,23]]) svg+=px(x,y,.65,.65,shine);
    } else {
    // Silhouette and individually cut bangs
    const bangs = {
      long:'L30 19L29 16L29 19H26L25 16L24.5 19H20L19 16L18.5 19H15L15 17L13 20',
      bob:'Q29 19 26 14L27 19Q21 18 20 13Q18 18 14 20',
      short:'L29 17L30 20Q24 19 21 14L22 19L18 17L14 21',
      spiky:'L30 16L30 20L24 15L25 20L19 16L14 20',
      pink:'Q28 19 24 12Q22 18 14 20',
      twin:'L29 19L25 14L26 19L21 17L19 20L17 17L14 20'
    };
    const crown = h === 'spiky'
      ? 'M10 22L7 16L10 15L7 10L14 11L12 5L20 8L25 3L26 7L35 5L33 9L40 10L37 15L40 17L38 22'
      : 'M10 22C5 -1 42 -3 38 22';
    svg += path(crown+'L36 21L34 26L33 19'+bangs[h]+'L14 25L11 21Z',fringe,h==='long'?hair.shade:OL,.75);
    svg += path('M11 17Q14 7 23 7Q17 9 15 15L16 10ZM25 7Q32 8 35 16L31 12L32 15Z',hair.hi);
    svg += path('M13 13Q16 8 23 8L20 9L19 11L18 10L17 12L16 11ZM26 8L30 9L32 12L29 11Z',hair.shine);
    svg += path('M12 17L14 14L12 21ZM34 14L37 18L35 21ZM20 12L19 17L18 16Z',hair.shade+'99');
    svg += px(15,11,1.5,1,white);
    svg += px(22,9,1,1,white);
    if (h === 'long' || h === 'pink') {
      svg += path('M13 12Q22 3 30 11L32 16L29 12L29 17L26 12L25 16L23 13L22 17L20 14L17 17L18 13L14 17Z',hair.hi);
      svg += path('M12 16Q7 21 12 27Q7 25 9 19L6 23Q6 18 13 12M33 14L34 25L31 27L32 21Z',fringe,hair.shade,.5);
      svg += path('M12 17Q9 22 12 26Q7 23 12 17M15 12L21 8L28 10L22 10L17 14Z',hair.shine);
    }

    // 7. Accessories
    // Split highlights into fine strands along the curve of the fringe.
    if (h === 'long' || h === 'pink') {
      svg += path('M11 17Q13 10 19 9L16 12L15 15L15 12ZM18 15Q19 10 22 10L20 12ZM26 10L29 13L30 17L28 14ZM31 12Q34 16 33 21L32 17Z',hair.shine);
      svg += path('M14 18L16 14L15 18ZM21 18L22 14L22 18ZM26 18L27 16L27 18ZM31 15L32 19L31 21Z',hair.shade+'66');
      svg += path('M10 16Q6 23 12 28Q6 26 8 20L6 22Z',hair.hi,hair.shade,.35);
    }
    }
    const gold = '#ffcb54';
    const jewel = (x,y,color) => {
      svg += oval(x,y,2,2,OL) + oval(x,y,1.5,1.5,color) + px(x-.8,y-.8,.8,.8,white);
    };
    const glasses = {round:'acc_glasses',patch:'acc_bandaid'}[config.eyewear];
    for (const part of [acc.id,glasses]) switch (part) {
      case 'acc_bandaid':
        svg += path('M12 27L17 26L18 28L13 29Z','#ffe6a5','#ab714f',.5);
        svg += px(14,27,2,1,'#df9b6e');
        break;
      case 'acc_glasses':
        if (e !== 'cool') {
          svg += '<g transform="translate(-1.6 0)">';
          pair(() => {
            svg += path('M10 22H11Q15 19 20 21Q21 28 16 28Q11 28 11 22','#ffffff18','#353048',.8);
            svg += path('M14 23L16 21H17L14 24Z','#ffffffaa');
          });
          svg += px(20,22,8,1,OL);
          svg += '</g>';
        }
        break;
      case 'acc_cap':
        svg += path('M9 15Q11 3 24 3Q37 4 38 16L25 13Z','#d73151',OL);
        svg += path('M15 13Q17 5 23 4Q27 6 28 13Z',white);
        svg += path('M10 13Q20 10 31 14Q18 13 5 17Q4 15 10 13Z','#90243e',OL);
        jewel(22,9,'#ff5875');
        break;
      case 'acc_cat_ears':
      case 'acc_bunny_ears':
        pair(() => {
          if (acc.id === 'acc_cat_ears') {
            svg += path('M9 14L8 2Q15 3 19 8Z','#423448',OL);
            svg += path('M11 11L10 5L16 8Z','#ffacc6');
          } else {
            svg += path('M14 11Q4 2 10 1Q16 0 19 9Z',white,OL);
            svg += path('M15 9Q8 2 11 3Q13 3 17 9Z','#ffa2bc');
          }
          jewel(13,11,'#ff729c');
        });
        break;
      case 'acc_ribbon':
        svg += path('M10 16Q20 -4 37 14Q23 0 10 16','#a71d54',OL,.6);
        svg += path('M29 7Q19 -2 21 10L29 8Q40 16 37 4Z','#d62468',OL);
        svg += path('M22 5L28 7L22 6ZM31 8L36 6V8Z','#ff91b3');
        jewel(29,7,gold);
        break;
      case 'acc_beret':
        svg += path('M9 14Q4 9 13 5Q30 -2 37 7L36 10Q23 8 9 14Z','#a71d43',OL);
        svg += path('M10 11Q12 4 27 4L18 6Z','#f65971');
        jewel(31,7,gold);
        break;
      case 'acc_flower':
        for (const [x,y] of [[30,8],[35,12],[25,6]]) {
          svg += path('M'+x+' '+y+'l4 -4l-1 4Z','#70cb83',OL,.5);
          for(let i=0;i<5;i++) svg += oval(x+2*Math.cos(i*1.257),y+2*Math.sin(i*1.257),1.5,1.5,i%2?white:'#ffafcf');
          svg += oval(x,y,1,1,gold);
        }
        break;
      case 'acc_headphones':
        svg += path('M12 11C20 0 37 4 36 22','none','#281f23',2.2);
        svg += path('M13 9Q23 0 33 10L29 8L28 6L26 7L21 5Z','#fff6d8');
        svg += path('M32 11L35 15L36 20L34 18Z','#997b63');
        svg += path('M36 23Q35 28 26 28','none',OL,1.1);
        svg += oval(36.6,22.5,3.4,3.5,OL)+oval(36.6,22.5,2.6,2.7,'#fffaf5');
        svg += path('M35 24Q34 20 38 21L38 22L36 22Z',OL);
        svg += path('M25 27H28V29H25Z','#ffddae',OL,.65);
        break;
      case 'acc_wizard_hat':
        svg += path('M11 12L22 1L34 4L28 6L36 12Q48 16 38 17Q24 13 9 17Q0 16 11 12Z','#4a2b92',OL);
        svg += path('M12 12Q22 8 35 12L33 10Q22 6 14 10Z',gold);
        svg += path('M15 8L22 2L29 4H23Z','#9e75ec');
        jewel(26,10,'#68f9ff');
        break;
      case 'acc_santa_hat':
        svg += path('M10 11Q22 -6 38 9L40 15L31 10Z','#d42144',OL);
        svg += path('M9 11Q21 4 35 9L36 13Q22 9 9 15Z',white,OL);
        svg += oval(39,15,3,3,OL)+oval(39,15,2.5,2.5,white);
        break;
      case 'acc_crown':
        svg += path('M15 2L20 6L24 1L28 6L33 2L31 11H17Z',gold,OL);
        svg += px(17,9,14,1,'#ae5320');
        jewel(24,7,'#e52c54');
        break;
    }
    svg += '</g>';
    return `<svg class="pixel-avatar ${extraClass}" width="${size}" height="${Math.round(size * 1.125)}" viewBox="0 0 48 54" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">${svg}</svg>`;
  }

  window.PixelAvatar = {
    AVATAR_CATALOG,
    CATEGORY_LABELS, splitSlots,
    renderPixelAvatar
  };
})();




