(function () {
  const STORAGE_KEY = 'class_rpg_v2';

  const RARITY_META = {
    common: { label: '일반', color: '#64748b', bg: '#f1f5f9' },
    rare: { label: '희귀', color: '#2563eb', bg: '#eff6ff' },
    epic: { label: '영웅', color: '#7c3aed', bg: '#f5f3ff' },
    legendary: { label: '전설', color: '#d97706', bg: '#fffbeb' }
  };

  function uid(prefix) {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function getLocalDateStr(d = new Date()) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function getTodayWeekday() {
    const map = ['일', '월', '화', '수', '목', '금', '토'];
    return map[new Date().getDay()];
  }

  function xpForLevel(level) {
    // Lv.1 -> 2: 50 XP, Lv.2 -> 3: 100 XP, Lv.3 -> 4: 150 XP ...
    return level * 50;
  }

  function getLevelInfo(totalXp) {
    let level = 1;
    let remaining = Math.max(0, Number(totalXp) || 0);
    while (remaining >= xpForLevel(level)) {
      remaining -= xpForLevel(level);
      level += 1;
    }
    const needed = xpForLevel(level);
    const percent = Math.min(100, Math.round((remaining / needed) * 100));
    let tier = '새싹';
    if (level >= 10) tier = '전설';
    else if (level >= 7) tier = '마스터';
    else if (level >= 5) tier = '숙련가';
    else if (level >= 3) tier = '모험가';
    return {
      level,
      currentXp: remaining,
      neededXp: needed,
      percent,
      tier,
      totalXp: Number(totalXp) || 0
    };
  }

  const DEFAULT_AVATAR = {
    bg: 'bg_sky',
    skin: 'skin_light',
    hair: 'hair_short',
    eyes: 'eyes_normal',
    outfit: 'outfit_hoodie',
    accessory: 'acc_none'
  };

  function createInitialState() {
    const today = getLocalDateStr();

    const titles = [
      { id: 'title_typing', name: '우리반 타자왕', description: '타자 연습에서 뛰어난 실력을 보여준 학생', price: 100, rarity: 'rare', icon: '⌨️', proposerName: '선생님' },
      { id: 'title_notes', name: '우리반 필기왕', description: '배움공책을 꼼꼼하고 예쁘게 정리하는 학생', price: 100, rarity: 'rare', icon: '✍️', proposerName: '선생님' },
      { id: 'title_book', name: '우리반 독서왕', description: '아침 독서 시간마다 책에 푹 빠진 학생', price: 80, rarity: 'common', icon: '📚', proposerName: '선생님' },
      { id: 'title_kind', name: '다정한 배려왕', description: '친구들을 먼저 돕고 따뜻한 말을 건네는 학생', price: 120, rarity: 'epic', icon: '💛', proposerName: '선생님' },
      { id: 'title_legend', name: '성장 마스터', description: '꾸준한 노력으로 최고 레벨에 도전하는 학생', price: 250, rarity: 'legendary', icon: '👑', proposerName: '선생님' }
    ];

    const coupons = [
      { id: 'cp_55', name: '55분 등교권', description: '아침 8시 55분까지 여유 있게 등교할 수 있는 쿠폰 (1회)', price: 150, icon: '⏰' },
      { id: 'cp_lunch', name: '급식 1등권', description: '점심시간 급식 줄 맨 앞에서 먼저 배식받는 쿠폰 (1회)', price: 120, icon: '🍱' },
      { id: 'cp_seat', name: '지정좌석권', description: '자리 바꿀 때 원하는 좌석을 우선 지정할 수 있는 쿠폰 (1회)', price: 200, icon: '💺' },
      { id: 'cp_hw', name: '숙제 1회 면제권', description: '간단한 일일 과제 1회를 면제받는 쿠폰', price: 180, icon: '📝' }
    ];

    const xpCategories = [
      { id: 'cat_speak', name: '발표왕', defaultXp: 5, icon: '🙋', isActive: true },
      { id: 'cat_clean', name: '청소 도우미', defaultXp: 10, icon: '🧹', isActive: true },
      { id: 'cat_help', name: '친구 도와주기', defaultXp: 10, icon: '🤝', isActive: true },
      { id: 'cat_perfect', name: '모둠 활동 우수', defaultXp: 15, icon: '🌟', isActive: true }
    ];

    const timetable = [
      // 월요일
      { id: 'tt_mon_1', day: '월', period: 1, subject: '국어', activity: '이야기 읽고 생각 나누기' },
      { id: 'tt_mon_2', day: '월', period: 2, subject: '수학', activity: '분수의 덧셈과 뺄셈 익히기' },
      { id: 'tt_mon_3', day: '월', period: 3, subject: '사회', activity: '우리 고장의 문화유산 조사' },
      { id: 'tt_mon_4', day: '월', period: 4, subject: '과학', activity: '강낭콩 자람 관찰 일지 쓰기' },
      { id: 'tt_mon_5', day: '월', period: 5, subject: '영어', activity: '인사 표현 짝 활동' },
      { id: 'tt_mon_6', day: '월', period: 6, subject: '창체', activity: '학급 회의 및 배움공책 정리' },
      // 화요일
      { id: 'tt_tue_1', day: '화', period: 1, subject: '수학', activity: '도형 칠교놀이 활동' },
      { id: 'tt_tue_2', day: '화', period: 2, subject: '국어', activity: '바른 글씨로 시 쓰기' },
      { id: 'tt_tue_3', day: '화', period: 3, subject: '체육', activity: '피구 규칙 익히고 연습 경기' },
      { id: 'tt_tue_4', day: '화', period: 4, subject: '음악', activity: '리코더 운지법 연습' },
      { id: 'tt_tue_5', day: '화', period: 5, subject: '미술', activity: '픽셀아트 자화상 그리기' },
      { id: 'tt_tue_6', day: '화', period: 6, subject: '실과', activity: '안전한 정리 정돈 습관' },
      // 수요일
      { id: 'tt_wed_1', day: '수', period: 1, subject: '국어', activity: '주장과 근거 찾기 토의' },
      { id: 'tt_wed_2', day: '수', period: 2, subject: '과학', activity: '자석의 성질 실험하기' },
      { id: 'tt_wed_3', day: '수', period: 3, subject: '수학', activity: '단원 핵심 문제 풀이' },
      { id: 'tt_wed_4', day: '수', period: 4, subject: '도덕', activity: '존중과 배려 역할극' },
      { id: 'tt_wed_5', day: '수', period: 5, subject: '창체', activity: '타자 연습 및 독서 퀴즈' },
      // 목요일
      { id: 'tt_thu_1', day: '목', period: 1, subject: '사회', activity: '지도 기호 읽기 게임' },
      { id: 'tt_thu_2', day: '목', period: 2, subject: '영어', activity: '좋아하는 음식 묻고 답하기' },
      { id: 'tt_thu_3', day: '목', period: 3, subject: '수학', activity: '생활 속 수학 퀴즈 만들기' },
      { id: 'tt_thu_4', day: '목', period: 4, subject: '체육', activity: '줄넘기 급수 인증제' },
      { id: 'tt_thu_5', day: '목', period: 5, subject: '국어', activity: '모둠별 독서 감상문 발표' },
      { id: 'tt_thu_6', day: '목', period: 6, subject: '미술', activity: '협동 모자이크 작품 만들기' },
      // 금요일
      { id: 'tt_fri_1', day: '금', period: 1, subject: '국어', activity: '한 주 배움공책 발표회' },
      { id: 'tt_fri_2', day: '금', period: 2, subject: '수학', activity: '보드게임으로 연산 복습' },
      { id: 'tt_fri_3', day: '금', period: 3, subject: '과학', activity: '식물의 한살이 정리하기' },
      { id: 'tt_fri_4', day: '금', period: 4, subject: '음악', activity: '모둠 합주 발표' },
      { id: 'tt_fri_5', day: '금', period: 5, subject: '창체', activity: '주간 학급 칭찬 타임 & 청소' }
    ];

    const notices = [
      {
        id: 'not_1',
        date: today,
        title: '배움공책 검사는 매일 아침 8시 50분까지!',
        content: '오늘 배운 내용 3줄 정리 후 선생님 책상 위에 올려두면 경험치 +10 XP가 올라갑니다.',
        isPinned: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'not_2',
        date: today,
        title: '준비물 안내: 실내화 & 개인 물병',
        content: '체육 시간 활동이 있으니 편한 운동화를 신고 오세요.',
        isPinned: false,
        createdAt: new Date().toISOString()
      }
    ];

    const students = [
      {
        id: 'stu_1',
        number: 1,
        name: '김민준',
        pin: '1234',
        xp: 70,
        coins: 160,
        equippedTitleId: 'title_typing',
        avatarConfig: { bg: 'bg_sky', skin: 'skin_light', hair: 'hair_spiky', eyes: 'eyes_happy', outfit: 'outfit_hoodie', accessory: 'acc_glasses' }
      },
      {
        id: 'stu_2',
        number: 2,
        name: '이서연',
        pin: '1234',
        xp: 160,
        coins: 210,
        equippedTitleId: 'title_notes',
        avatarConfig: { bg: 'bg_sunset', skin: 'skin_fair', hair: 'hair_bob', eyes: 'eyes_sparkle', outfit: 'outfit_overall', accessory: 'acc_ribbon' }
      },
      {
        id: 'stu_3',
        number: 3,
        name: '박도윤',
        pin: '1234',
        xp: 30,
        coins: 60,
        equippedTitleId: null,
        avatarConfig: { bg: 'bg_mint', skin: 'skin_warm', hair: 'hair_short', eyes: 'eyes_normal', outfit: 'outfit_tshirt', accessory: 'acc_cap' }
      },
      {
        id: 'stu_4',
        number: 4,
        name: '최지우',
        pin: '1234',
        xp: 260,
        coins: 280,
        equippedTitleId: 'title_kind',
        avatarConfig: { bg: 'bg_galaxy', skin: 'skin_light', hair: 'hair_long', eyes: 'eyes_wink', outfit: 'outfit_wizard', accessory: 'acc_crown' }
      }
    ];

    const userTitles = [
      { id: 'ut_1', studentId: 'stu_1', titleId: 'title_typing', acquiredAt: new Date().toISOString() },
      { id: 'ut_2', studentId: 'stu_2', titleId: 'title_notes', acquiredAt: new Date().toISOString() },
      { id: 'ut_3', studentId: 'stu_4', titleId: 'title_kind', acquiredAt: new Date().toISOString() }
    ];

    const userCoupons = [
      { id: 'uc_1', studentId: 'stu_1', couponId: 'cp_lunch', status: 'unused', purchasedAt: new Date().toISOString(), requestedAt: null, usedAt: null, note: '' },
      { id: 'uc_2', studentId: 'stu_2', couponId: 'cp_55', status: 'requested', purchasedAt: new Date().toISOString(), requestedAt: new Date().toISOString(), usedAt: null, note: '내일 아침에 쓰고 싶어요!' }
    ];

    const titleProposals = [
      {
        id: 'tp_1',
        studentId: 'stu_3',
        name: '우리반 청소왕',
        description: '청소 시간에 구석구석 제일 열심히 쓸고 닦는 친구에게 주고 싶어요',
        suggestedPrice: 100,
        icon: '🧹',
        status: 'pending',
        rejectReason: '',
        createdAt: new Date().toISOString()
      }
    ];

    const notebookLogs = [
      { id: 'nb_1', studentId: 'stu_2', date: today, xpAwarded: 10, createdAt: new Date().toISOString() }
    ];

    const xpLogs = [
      { id: 'xl_1', studentId: 'stu_2', categoryId: 'cat_notebook', xpAmount: 10, reason: '배움공책 일일 검사', createdAt: new Date().toISOString() }
    ];

    return {
      classroom: {
        name: '5-1',
        teacherName: '담임선생님',
        teacherPin: '0000',
        levelUpBonus: 50,
        notebookXp: 10
      },
      students,
      titles,
      userTitles,
      titleProposals,
      coupons,
      userCoupons,
      xpCategories,
      xpLogs,
      notebookLogs,
      timetable,
      notices
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const init = createInitialState();
        saveState(init);
        return init;
      }
      const parsed = JSON.parse(raw);
      return normalizeState(parsed);
    } catch (e) {
      // Keep the unreadable value intact until the teacher recovers it.
      const copy = localStorage.getItem(STORAGE_KEY + '_backup');
      if (copy && confirm('원본을 읽을 수 없습니다. 이전 백업으로 복구할까요?')) {
        const restored = normalizeState(JSON.parse(copy));
        localStorage.setItem(STORAGE_KEY + '_damaged',localStorage.getItem(STORAGE_KEY));
        saveState(restored);
        return restored;
      }
      document.getElementById('app').textContent='저장 자료를 읽을 수 없어 원본을 보존했습니다. 브라우저 데이터를 지우지 마세요.';
      throw e;
    }
  }

  function normalizeState(s) {
    const def = createInitialState();
    const classroom = { ...def.classroom, ...(s.classroom || {}) };
    if (classroom.name === '우리반 성장 교실') {
      classroom.name = '5-1';
    }
    return {
      classroom,
      students: Array.isArray(s.students) ? s.students.map((st) => ({
        ...st,
        xp: Number(st.xp) || 0,
        coins: Number(st.coins) || 0,
        avatarConfig: { ...DEFAULT_AVATAR, ...(st.avatarConfig || {}) }
      })) : def.students,
      titles: Array.isArray(s.titles) ? s.titles.map((t) => ({ ...t, proposerName: t.proposerName || '선생님' })) : def.titles,
      userTitles: Array.isArray(s.userTitles) ? s.userTitles : def.userTitles,
      titleProposals: Array.isArray(s.titleProposals) ? s.titleProposals : def.titleProposals,
      coupons: Array.isArray(s.coupons) ? s.coupons : def.coupons,
      userCoupons: Array.isArray(s.userCoupons) ? s.userCoupons : def.userCoupons,
      xpCategories: Array.isArray(s.xpCategories) ? s.xpCategories : def.xpCategories,
      xpLogs: Array.isArray(s.xpLogs) ? s.xpLogs : [],
      notebookLogs: Array.isArray(s.notebookLogs) ? s.notebookLogs : [],
      timetable: Array.isArray(s.timetable) ? s.timetable.filter((t) => t.day !== '토') : def.timetable,
      notices: Array.isArray(s.notices) ? s.notices : def.notices
    };
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function backup(state) {
    localStorage.setItem(STORAGE_KEY + '_backup', JSON.stringify(state));
  }

  function restore() {
    const raw = localStorage.getItem(STORAGE_KEY + '_backup');
    if (!raw) return null;
    const restored = normalizeState(JSON.parse(raw));
    const current = localStorage.getItem(STORAGE_KEY);
    saveState(restored);
    localStorage.setItem(STORAGE_KEY + '_backup',current);
    return restored;
  }

  function undoNotebook(state, index) {
    const log=state.notebookLogs[index];
    const student=state.students.find(s=>s.id===log.studentId);
    if (!student) return false;
    const xp=Math.max(0,student.xp-Number(log.xpAwarded ?? state.classroom.notebookXp));
    const levels=getLevelInfo(student.xp).level-getLevelInfo(xp).level;
    const cost=levels*(log.bonusRate ?? state.classroom.levelUpBonus);
    if (student.coins<cost) return false;
    student.coins-=cost;
    student.xp=xp;
    state.notebookLogs.splice(index,1);
    if (log.xpLogId) state.xpLogs=state.xpLogs.filter(x=>x.id!==log.xpLogId);
    return true;
  }

  function resetState() {
    const init = createInitialState();
    saveState(init);
    return init;
  }

  function awardXpToStudent(state, studentId, xpAmount, reason, categoryId = null, check = null) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return null;

    const amount = Number(xpAmount) || 0;
    const oldLevel = getLevelInfo(student.xp).level;
    student.xp = Math.max(0, student.xp + amount);
    const newLevel = getLevelInfo(student.xp).level;

    let bonusCoins = 0;
    if (newLevel > oldLevel) {
      const gained = newLevel - oldLevel;
      bonusCoins = gained * Number(state.classroom.levelUpBonus ?? 50);
      student.coins += bonusCoins;
    }

    state.xpLogs.unshift({
      id: uid('xl'),
      studentId,
      categoryId,
      xpAmount: amount,
      reason,
      createdAt: new Date().toISOString()
    });
    if (state.xpLogs.length > 300) state.xpLogs.length = 300;


    if (categoryId==='cat_notebook' && check?.studentId===studentId && !check.xpLogId &&
        check===state.notebookLogs.at(-1)) {
      check.bonusRate=Number(state.classroom.levelUpBonus ?? 50);
      check.xpLogId=state.xpLogs[0].id;

    }
    return {
      student,
      oldLevel,
      newLevel,
      leveledUp: newLevel > oldLevel,
      bonusCoins
    };
  }

  window.ClassStore = {
    RARITY_META,
    DEFAULT_AVATAR,
    uid,
    getLocalDateStr,
    getTodayWeekday,
    xpForLevel,
    getLevelInfo,
    loadState,
    saveState,
    backup, restore, undoNotebook,
    resetState,
    awardXpToStudent
  };
})();

