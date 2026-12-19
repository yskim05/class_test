(function () {
  const SESSION_KEY = 'class_rpg_session_v2';
  const appEl = document.getElementById('app');
  const modalRoot = document.getElementById('modal-root');
  const toastRoot = document.getElementById('toast-root');

  let state = window.ClassStore.loadState();
  let session = loadSession();
  let currentTab = session ? (session.role === 'teacher' ? 'teacher_xp' : 'dashboard') : 'login';
  let loginRole = 'student';
  let selectedLoginStudentId = state.students[0] ? state.students[0].id : null;
  let avatarDraft = null;
  let avatarCat = 'hair';
  let timetableDay = getInitialDay();
  let classmatesSort = 'number';
  let excelPreview = null;
  let excelImportMode = 'merge';

  function getInitialDay() {
    const wd = window.ClassStore.getTodayWeekday();
    return ['월', '화', '수', '목', '금'].includes(wd) ? wd : '월';
  }

  function loadSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveSession(s) {
    session = s;
    if (s) sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else sessionStorage.removeItem(SESSION_KEY);
  }

  function persist() {
    window.ClassStore.saveState(state);
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(msg, type = 'info') {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    toastRoot.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  }

  function openModal(title, bodyHtml) {
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-box" role="dialog" aria-modal="true">
          <div class="modal-header">
            <h3>${esc(title)}</h3>
            <button class="btn btn-sm" id="modal-close-btn">✕</button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
        </div>
      </div>
    `;
    document.getElementById('modal-close-btn').onclick = closeModal;
    document.getElementById('modal-backdrop').onclick = (e) => {
      if (e.target.id === 'modal-backdrop') closeModal();
    };
  }

  function closeModal() {
    modalRoot.innerHTML = '';
  }

  function getCurrentStudent() {
    if (!session || session.role !== 'student') return null;
    return state.students.find((s) => s.id === session.studentId) || null;
  }

  function getEquippedTitle(student) {
    if (!student || !student.equippedTitleId) return null;
    return state.titles.find((t) => t.id === student.equippedTitleId) || null;
  }

  function notifyLevelUp(res) {
    if (res && res.leveledUp) {
      toast(`🎉 레벨 업! Lv.${res.oldLevel} → Lv.${res.newLevel} (+${res.bonusCoins} 코인 지급!)`, 'success');
    }
  }

  // ======================== RENDER ========================
  function menuIcon(id) {
    const icons = {
      dashboard:'M3 10 12 3l9 7v10H15v-7H9v7H3Z',
      avatar:'M8 3 2 7l3 5 2-1v10h10V11l2 1 3-5-6-4a4 4 0 0 1-8 0Z',
      titles:'M3 6l5 5 4-8 4 8 5-5-2 11H5ZM6 21h12',
      coupons:'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4ZM15 8v2m0 4v2',
      inventory:'M4 8h16l1 13H3ZM8 10V7a4 4 0 1 1 8 0v3',
      classmates:'M11 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM1 20a6 6 0 0 1 12 0M15 4a4 4 0 0 1 0 8m1 3q6 0 6 5',
      teacher_xp:'M4 4h16v17H4ZM8 12l3 3 5-6',
      teacher_schedule:'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18',
      teacher_shop:'M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM5 13v8h14v-8',
      teacher_students:'M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 20a6 6 0 0 1 12 0M15 11h7m-3.5-3.5v7',
      logo:'M3 6q5-2 9 1 4-3 9-1v13q-5-2-9 1-4-3-9-1ZM12 7v13'
    };
    return `<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[id]}"/></svg>`;
  }

  function render() {
    if (!session) {
      renderLogin();
      return;
    }
    if (session.role === 'student' && !getCurrentStudent()) {
      saveSession(null);
      renderLogin();
      return;
    }

    const isTeacher = session.role === 'teacher';
    const student = getCurrentStudent();
    const pendingProposals = state.titleProposals.filter((p) => p.status === 'pending').length;
    const requestedCoupons = state.userCoupons.filter((c) => c.status === 'requested').length;

    const pending = pendingProposals + requestedCoupons;
    const navItems = isTeacher ? [
      ['teacher_xp','공책과 경험치','경험치'], ['teacher_schedule','시간표와 공지','시간표'],
      ['teacher_shop','상점과 승인','상점'], ['teacher_students','학생 관리','학생'],
      ['classmates','우리 반 친구들','친구'], ['dashboard','학생 화면 보기','미리보기']
    ] : [
      ['dashboard','홈','홈'], ['avatar','캐릭터 꾸미기','꾸미기'],
      ['titles','칭호 상점','칭호'], ['coupons','쿠폰 상점','쿠폰'],
      ['inventory','내 보관함','보관함'], ['classmates','우리 반 친구들','친구']
    ];
    appEl.innerHTML = `
      <header class="topbar">
        <div class="class-brand"><span>${menuIcon('logo')}</span>${esc(state.classroom.name)}</div>
        <div class="account">
          <strong>${isTeacher ? esc(state.classroom.teacherName)+' · 교사' : student.number+'번 '+esc(student.name)}</strong>
          ${isTeacher ? '' : `<span class="balance">${student.coins} 코인</span>`}
          <button class="btn btn-sm" id="logout-btn">로그아웃</button>
        </div>
      </header>
      <div class="workspace">
        <nav class="topnav" aria-label="주 메뉴">
          ${navItems.map(([id,label,short])=>`
            <button class="nav-item ${currentTab===id?'active':''}" data-tab="${id}"
              ${currentTab===id?'aria-current="page"':''} aria-label="${label}${id==='teacher_shop'&&pending?' 대기 '+pending+'건':''}">
              ${menuIcon(id)}<span class="full-label">${label}</span><span class="short-label">${short}</span>
              ${id==='teacher_shop'&&pending?`<b class="count-pill">${pending}</b>`:''}
            </button>`).join('')}
        </nav>
        <main class="main-content" id="main-content"></main>
      </div>`;

    document.getElementById('logout-btn').onclick = () => {
      saveSession(null); excelPreview=null; excelImportMode="merge"; avatarDraft=null;
      render();
    };

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.onclick = () => {
        currentTab = btn.dataset.tab;
        window.scrollTo(0,0);
        if (currentTab === 'avatar' && student) {
          avatarDraft = {...window.PixelAvatar.splitSlots(student.avatarConfig)};
        }
        render();
      };
    });

    const mainEl = document.getElementById('main-content');
    if (currentTab === 'dashboard') renderDashboard(mainEl);
    else if (currentTab === 'avatar') renderAvatarEditor(mainEl);
    else if (currentTab === 'titles') renderTitleShop(mainEl);
    else if (currentTab === 'coupons') renderCouponShop(mainEl);
    else if (currentTab === 'inventory') renderInventory(mainEl);
    else if (currentTab === 'classmates') renderClassmates(mainEl);
    else if (currentTab === 'teacher_xp') renderTeacherXp(mainEl);
    else if (currentTab === 'teacher_schedule') renderTeacherSchedule(mainEl);
    else if (currentTab === 'teacher_shop') renderTeacherShop(mainEl);
    else if (currentTab === 'teacher_students') renderTeacherStudents(mainEl);
  }

  // ======================== LOGIN ========================
  function renderLogin() {
    const sortedStudents = [...state.students].sort((a, b) => a.number - b.number);
    if (!selectedLoginStudentId && sortedStudents[0]) {
      selectedLoginStudentId = sortedStudents[0].id;
    }

    appEl.innerHTML = `
      <div class="login-wrap">
        <div class="login-card">
          <div class="login-brand">
            <div class="logo">${menuIcon('logo')}</div>
            <h1 style="margin:6px 0 4px;">${esc(state.classroom.name)}</h1>
            <p>내 계정을 선택하고 PIN 4자리를 입력하세요.</p>
          </div>

          <div class="tab-pills" style="justify-content:center;">
            <button class="tab-pill ${loginRole === 'student' ? 'active' : ''}" id="tab-login-student">🎒 학생 로그인</button>
            <button class="tab-pill ${loginRole === 'teacher' ? 'active' : ''}" id="tab-login-teacher">👩‍🏫 교사 로그인</button>
          </div>

          ${
            loginRole === 'student'
              ? `
            <form id="student-login-form">
              <div class="form-group">
                <label for="student-name-select">1. 내 이름 선택</label>
                <select id="student-name-select" required>
                  ${sortedStudents
                    .map(
                      (s) =>
                        `<option value="${s.id}" ${selectedLoginStudentId === s.id ? 'selected' : ''}>${s.number}번 ${esc(s.name)}</option>`
                    )
                    .join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="student-pin-input">2. 4자리 PIN 입력 </label>
                <input type="password" id="student-pin-input" maxlength="4" inputmode="numeric" placeholder="4자리 숫자 입력" required />
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;">입장하기</button>
            </form>
          `
              : `
            <form id="teacher-login-form">
              <div class="form-group">
                <label>교사 4자리 PIN 입력 </label>
                <input type="password" id="teacher-pin-input" maxlength="4" inputmode="numeric" placeholder="교사 PIN 4자리" required />
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;">교사 모드로 입장</button>
            </form>
          `
          }
        </div>
      </div>
    `;

    document.getElementById('tab-login-student').onclick = () => {
      loginRole = 'student';
      renderLogin();
    };
    document.getElementById('tab-login-teacher').onclick = () => {
      loginRole = 'teacher';
      renderLogin();
    };

    if (loginRole === 'student') {
      const selectEl = document.getElementById('student-name-select');
      if (selectEl) {
        selectEl.onchange = () => {
          selectedLoginStudentId = selectEl.value;
          const pinInput = document.getElementById('student-pin-input');
          if (pinInput) pinInput.focus();
        };
      }
      document.getElementById('student-login-form').onsubmit = (e) => {
        e.preventDefault();
        const pin = document.getElementById('student-pin-input').value.trim();
        const target = state.students.find((s) => s.id === selectedLoginStudentId);
        if (!target) {
          toast('학생을 선택해 주세요.', 'error');
          return;
        }
        if (String(target.pin) !== pin) {
          toast('PIN 번호가 일치하지 않습니다.', 'error');
          return;
        }
        saveSession({ role: 'student', studentId: target.id });
        currentTab = 'dashboard';
        render();
      };
    } else {
      document.getElementById('teacher-login-form').onsubmit = (e) => {
        e.preventDefault();
        const pin = document.getElementById('teacher-pin-input').value.trim();
        if (String(state.classroom.teacherPin) !== pin) {
          toast('교사 PIN이 일치하지 않습니다.', 'error');
          return;
        }
        saveSession({ role: 'teacher' });
        currentTab = 'teacher_xp';
        render();
      };
    }
  }

  // ======================== DASHBOARD ========================
  function renderDashboard(el) {
    const student = getCurrentStudent() || state.students[0];
    const today = window.ClassStore.getLocalDateStr();

    const daySchedule = state.timetable
      .filter((t) => t.day === timetableDay)
      .sort((a, b) => a.period - b.period);

    const todayNotices = [...state.notices].sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));

    let profileHtml = '';
    if (student) {
      const lv = window.ClassStore.getLevelInfo(student.xp);
      const equippedTitle = getEquippedTitle(student);
      const checkedToday = state.notebookLogs.some((n) => n.studentId === student.id && n.date === today);

      profileHtml = `
        <div class="profile-hero">
          <div class="profile-hero-top">
            <span class="portrait">${window.PixelAvatar.renderPixelAvatar(student.avatarConfig,100)}</span>
            <div>
              <div class="profile-title-badge">
                ${equippedTitle ? `${equippedTitle.icon} ${esc(equippedTitle.name)}` : '🏷️ 칭호 미장착'}
              </div>
              <h2 style="margin:0; font-size:1.35rem;">${student.number}번 ${esc(student.name)}</h2>
              <div style="font-size:0.88rem; opacity:0.9; margin-top:2px;">Lv.${lv.level} · ${lv.tier}</div>
            </div>
          </div>

          <div class="xp-wrap">
            <div class="xp-label-row">
              <span>경험치</span>
              <span>${lv.currentXp} / ${lv.neededXp} XP (${lv.percent}%)</span>
            </div>
            <div class="xp-track">
              <div class="xp-fill" style="width:${lv.percent}%"></div>
            </div>
          </div>

          <div class="profile-stats-row">
            <div class="profile-stat-box">
              <div class="label">보유 코인</div>
              <div class="val">🪙 ${student.coins}</div>
            </div>
            <div class="profile-stat-box">
              <div class="label">오늘 배움공책</div>
              <div class="val">${checkedToday ? '✅ 완료 (+10 XP)' : '⏳ 검사 대기'}</div>
            </div>
          </div>

          ${
            session.role === 'student'
              ? `
            <div style="display:flex; gap:8px; margin-top:14px;">
              <button class="btn btn-sm" style="flex:1" id="go-avatar-btn">캐릭터 꾸미기</button>
              <button class="btn btn-sm" style="flex:1" id="go-shop-btn">칭호 상점</button>
            </div>
          `
              : ''
          }
        </div>
      `;
    }

    const classmates = state.students.filter(s=>s.id!==session.studentId).sort((a,b)=>a.number-b.number);
    el.innerHTML = `
      ${classmates.length?`<section class="class-strip" aria-label="우리 반 친구들">
        <div class="strip-heading"><strong>우리 반 친구들</strong><button id="all-friends">모두 보기</button></div>
        <div class="story-row">${classmates.map((s,i)=>`<button data-profile="${i}" aria-label="${s.number}번 ${esc(s.name)} 프로필">
          <span class="portrait">${window.PixelAvatar.renderPixelAvatar(s.avatarConfig,70)}</span>
          <span>${esc(s.name)}</span></button>`).join('')}</div>
      </section>`:''}
      <div class="dashboard-grid">
        <div>
          ${profileHtml}
          <div class="card" style="margin-top:16px;">
            <h3 style="margin-top:0;">안내 사항</h3>
            ${
              todayNotices.length === 0
                ? '<p class="muted">등록된 안내사항이 없습니다.</p>'
                : todayNotices
                    .map(
                      (n) => `
                  <div class="notice-card ${n.isPinned ? 'pinned' : ''}">
                    <div style="font-weight:700; font-size:0.94rem;">
                      ${n.isPinned ? '📌 ' : ''}${esc(n.title)}
                    </div>
                    <div class="muted" style="margin-top:4px;">${esc(n.content)}</div>
                  </div>
                `
                    )
                    .join('')
            }
          </div>
        </div>

        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
            <div>
              <h3 style="margin:0;">시간표와 활동</h3>
            </div>
            <div class="tab-pills" style="margin-bottom:0;">
              ${['월', '화', '수', '목', '금']
                .map(
                  (d) => `<button class="tab-pill ${timetableDay === d ? 'active' : ''}" data-tt-day="${d}">${d}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="timetable-list">
            ${
              daySchedule.length === 0
                ? '<p class="muted">해당 요일에 등록된 시간표가 없습니다.</p>'
                : daySchedule
                    .map(
                      (item) => `
                  <div class="timetable-item">
                    <span class="period-badge">${item.period}교시</span>
                    <div>
                      <div class="subject-name">${esc(item.subject)}</div>
                      <div class="activity-text">${item.activity ? esc(item.activity) : '등록된 활동 내용이 없습니다.'}</div>
                    </div>
                  </div>
                `
                    )
                    .join('')
            }
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll('[data-profile]').forEach(btn=>{
      btn.onclick=()=>showProfile(classmates[btn.dataset.profile]);
    });
    const allFriends=el.querySelector('#all-friends');
    if(allFriends) allFriends.onclick=()=>document.querySelector('[data-tab="classmates"]').click();

    document.querySelectorAll('[data-tt-day]').forEach((btn) => {
      btn.onclick = () => {
        timetableDay = btn.dataset.ttDay;
        renderDashboard(el);
      };
    });

    const goAvatar = document.getElementById('go-avatar-btn');
    if (goAvatar) {
      goAvatar.onclick = () => {
        currentTab = 'avatar';
        avatarDraft = {...window.PixelAvatar.splitSlots(student.avatarConfig)};
        render();
      };
    }
    const goShop = document.getElementById('go-shop-btn');
    if (goShop) {
      goShop.onclick = () => {
        currentTab = 'titles';
        render();
      };
    }
  }

  // ======================== AVATAR EDITOR ========================
  function renderAvatarEditor(el) {
    const student = getCurrentStudent();
    if (!avatarDraft) avatarDraft = {...window.PixelAvatar.splitSlots(student.avatarConfig)};
    const lv = window.ClassStore.getLevelInfo(student.xp);
    const catalog = window.PixelAvatar.AVATAR_CATALOG;
    const labels = window.PixelAvatar.CATEGORY_LABELS;
    const items = catalog[avatarCat] || [];

    const studio = {bg:'bg_studio',skin:'skin_fair',hair:'hair_long',dye:'pearl',
      eyes:'eyes_normal',outfit:'outfit_tshirt',accessory:'acc_headphones',eyewear:'bare',backdrop:'plain'};
    const roseLook = {bg:'bg_breeze',skin:'skin_fair',hair:'hair_rosebun',dye:'auto',
      eyes:'eyes_violet',outfit:'outfit_chick',accessory:'acc_none',eyewear:'bare',backdrop:'plain'};
    const required = Math.max(1,...Object.keys(labels).map(k=>{
      if (avatarDraft[k]===window.PixelAvatar.splitSlots(student.avatarConfig)[k]) return 1;
      return catalog[k].find(item=>item.id===avatarDraft[k])?.unlockLevel || 1;
    }));
    el.innerHTML = `
      <div class="avatar-editor-grid">
        <div class="card" style="text-align:center;">
          <h3 style="margin-top:0;">내 픽셀 캐릭터</h3>
          <div class="look">
            ${window.PixelAvatar.renderPixelAvatar(avatarDraft,244)}
            <b>Lv. ${lv.level}</b>
          </div>
          <div class="studio-tools">
            <button class="btn btn-sm" id="rose-look">로즈 병아리 룩</button>
            <button class="btn btn-sm" id="studio">은빛 헤드셋 룩</button>
            <button class="btn btn-sm" id="reset-look">되돌리기</button>
          </div>
          <p class="muted">${required>lv.level?'미리보기 중 · Lv. '+required+'부터 저장 가능':'저장을 누르면 내 캐릭터에 적용돼요.'}</p>
          <button class="btn btn-primary" style="width:100%" id="save-avatar-btn" ${required>lv.level?'disabled':''}>캐릭터 저장하기</button>
        </div>

        <div class="card">
          <h3 style="margin-top:0;">파츠 선택</h3>
          <div class="tab-pills">
            ${Object.keys(labels)
              .map(
                (cat) => `
              <button class="tab-pill ${avatarCat === cat ? 'active' : ''}" data-acat="${cat}">${labels[cat]}</button>
            `
              )
              .join('')}
          </div>

          <div class="part-grid">
            ${items
              .map((item) => {
                const locked = lv.level < item.unlockLevel;
                const selected = (avatarDraft[avatarCat] ?? catalog[avatarCat][0].id) === item.id;
                const previewCfg = { ...avatarDraft, [avatarCat]: item.id };
                return `
                <button type="button" class="part-card ${selected?'selected':''}" data-part-id="${item.id}">
                  <div style="display:flex; justify-content:center; margin-bottom:6px;">
                    ${window.PixelAvatar.renderPixelAvatar(previewCfg,74)}
                  </div>
                  <div style="font-weight:700; font-size:0.84rem;">${esc(item.name)}</div>
                  <div class="muted" style="font-size:0.75rem;">
                    ${locked ? `🔒 Lv.${item.unlockLevel} 해금` : selected ? '✅ 선택됨' : `Lv.${item.unlockLevel}+`}
                  </div>
                </button>
              `;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;
    el.querySelector('#rose-look').onclick=()=>{avatarDraft={...roseLook};renderAvatarEditor(el);};
    el.querySelector('#studio').onclick=()=>{avatarDraft={...studio};renderAvatarEditor(el);};
    el.querySelector('#reset-look').onclick=()=>{avatarDraft={...window.PixelAvatar.splitSlots(student.avatarConfig)};renderAvatarEditor(el);};

    document.querySelectorAll('[data-acat]').forEach((btn) => {
      btn.onclick = () => {
        avatarCat = btn.dataset.acat;
        renderAvatarEditor(el);
      };
    });

    document.querySelectorAll('[data-part-id]').forEach((btn) => {
      btn.onclick = () => {
        avatarDraft[avatarCat] = btn.dataset.partId;
        renderAvatarEditor(el);
      };
    });

    document.getElementById('save-avatar-btn').onclick = () => {
      if (required>lv.level) return;
      student.avatarConfig = { ...avatarDraft };
      persist();
      toast('픽셀아트 캐릭터가 저장되었습니다!', 'success');
      render();
    };
  }

  // ======================== TITLE SHOP ========================
  function renderTitleShop(el) {
    const student = getCurrentStudent();
    const ownedIds = new Set(state.userTitles.filter((ut) => ut.studentId === student.id).map((ut) => ut.titleId));

    el.innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <h2 style="margin:0;">🏷️ 칭호샵</h2>
            <p class="muted" style="margin:4px 0 0;">레벨업으로 모은 코인으로 멋진 칭호를 구매하거나 새 칭호를 제안해 보세요!</p>
          </div>
          <button class="btn btn-primary" id="open-propose-btn">💡 새 칭호 제안하기</button>
        </div>
      </div>

      <div class="grid-3">
        ${state.titles
          .map((t) => {
            const owned = ownedIds.has(t.id);
            const equipped = student.equippedTitleId === t.id;
            const meta = window.ClassStore.RARITY_META[t.rarity] || window.ClassStore.RARITY_META.common;
            return `
            <div class="card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-size:1.7rem;">${t.icon}</span>
                <span class="badge" style="background:${meta.bg}; color:${meta.color};">${meta.label}</span>
              </div>
              <div style="display:flex; align-items:baseline; justify-content:space-between; gap:8px; flex-wrap:wrap; margin:8px 0 4px;">
                <h3 style="margin:0;">${esc(t.name)}</h3>
                <span class="muted" style="font-size:0.78rem;">제안자: ${esc(t.proposerName || '선생님')}</span>
              </div>
              <p class="muted" style="min-height:38px; margin:0 0 12px;">${esc(t.description)}</p>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong>🪙 ${t.price} 코인</strong>
                ${
                  equipped
                    ? `<span class="badge" style="background:var(--emerald-soft); color:var(--emerald);">장착중</span>`
                    : owned
                    ? `<button class="btn btn-sm btn-primary" data-equip-title="${t.id}">장착하기</button>`
                    : `<button class="btn btn-sm btn-primary" data-buy-title="${t.id}">구매하기</button>`
                }
              </div>
            </div>
          `;
          })
          .join('')}
      </div>
    `;

    document.querySelectorAll('[data-buy-title]').forEach((btn) => {
      btn.onclick = () => {
        const t = state.titles.find((x) => x.id === btn.dataset.buyTitle);
        if (!t) return;
        if (student.coins < t.price) {
          toast('코인이 부족합니다! 배움공책과 활동으로 레벨업을 해보세요.', 'error');
          return;
        }
        student.coins -= t.price;
        state.userTitles.push({ id: window.ClassStore.uid('ut'), studentId: student.id, titleId: t.id, acquiredAt: new Date().toISOString() });
        student.equippedTitleId = t.id;
        persist();
        toast(`'${t.name}' 칭호를 구매하고 장착했습니다!`, 'success');
        render();
      };
    });

    document.querySelectorAll('[data-equip-title]').forEach((btn) => {
      btn.onclick = () => {
        student.equippedTitleId = btn.dataset.equipTitle;
        persist();
        toast('대표 칭호를 변경했습니다.', 'success');
        render();
      };
    });

    document.getElementById('open-propose-btn').onclick = () => {
      openModal(
        '💡 새 칭호 제안하기',
        `
        <form id="propose-title-form">
          <div class="form-group">
            <label>희망 칭호명</label>
            <input type="text" id="prop-name" placeholder="예: 우리반 줄넘기왕" required />
          </div>
          <div class="form-group">
            <label>칭호 설명 (어떤 친구가 받으면 좋을까요?)</label>
            <textarea id="prop-desc" rows="3" placeholder="예: 쉬는 시간마다 줄넘기 연습을 열심히 하는 친구" required></textarea>
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label>아이콘 (이모지)</label>
              <input type="text" id="prop-icon" value="🌟" maxlength="4" />
            </div>
            <div class="form-group">
              <label>희망 가격 (코인)</label>
              <input type="number" id="prop-price" value="100" min="10" step="10" />
            </div>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">선생님께 제안 보내기</button>
        </form>
      `
      );
      document.getElementById('propose-title-form').onsubmit = (e) => {
        e.preventDefault();
        state.titleProposals.unshift({
          id: window.ClassStore.uid('tp'),
          studentId: student.id,
          name: document.getElementById('prop-name').value.trim(),
          description: document.getElementById('prop-desc').value.trim(),
          icon: document.getElementById('prop-icon').value.trim() || '🏷️',
          suggestedPrice: Number(document.getElementById('prop-price').value) || 100,
          status: 'pending',
          rejectReason: '',
          createdAt: new Date().toISOString()
        });
        persist();
        closeModal();
        toast('선생님께 칭호 제안을 보냈습니다!', 'success');
        render();
      };
    };
  }

  // ======================== COUPON SHOP ========================
  function renderCouponShop(el) {
    const student = getCurrentStudent();
    el.innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <h2 style="margin:0;">🎟️ 쿠폰샵</h2>
        <p class="muted" style="margin:4px 0 0;">55분 등교권, 급식 1등권, 지정좌석권 등 특별한 학급 쿠폰을 구매할 수 있어요.</p>
      </div>
      <div class="grid-3">
        ${state.coupons
          .map(
            (cp) => `
          <div class="card">
            <div style="font-size:1.8rem;">${cp.icon}</div>
            <h3 style="margin:8px 0 4px;">${esc(cp.name)}</h3>
            <p class="muted" style="min-height:40px; margin:0 0 12px;">${esc(cp.description)}</p>
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong>🪙 ${cp.price} 코인</strong>
              <button class="btn btn-sm btn-primary" data-buy-coupon="${cp.id}">구매하기</button>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    document.querySelectorAll('[data-buy-coupon]').forEach((btn) => {
      btn.onclick = () => {
        const cp = state.coupons.find((c) => c.id === btn.dataset.buyCoupon);
        if (!cp) return;
        if (student.coins < cp.price) {
          toast('코인이 부족합니다!', 'error');
          return;
        }
        student.coins -= cp.price;
        state.userCoupons.unshift({
          id: window.ClassStore.uid('uc'),
          studentId: student.id,
          couponId: cp.id,
          status: 'unused',
          purchasedAt: new Date().toISOString(),
          requestedAt: null,
          usedAt: null,
          note: ''
        });
        persist();
        toast(`'${cp.name}'을(를) 구매했습니다! 내 보관함에서 사용할 수 있어요.`, 'success');
        render();
      };
    });
  }

  // ======================== INVENTORY ========================
  function renderInventory(el) {
    const student = getCurrentStudent();
    const myTitles = state.userTitles
      .filter((ut) => ut.studentId === student.id)
      .map((ut) => state.titles.find((t) => t.id === ut.titleId))
      .filter(Boolean);

    const myCoupons = state.userCoupons
      .filter((uc) => uc.studentId === student.id)
      .map((uc) => ({ ...uc, coupon: state.coupons.find((c) => c.id === uc.couponId) }))
      .filter((uc) => uc.coupon);

    el.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <h3 style="margin-top:0;">🏷️ 내 칭호</h3>
          ${
            myTitles.length === 0
              ? '<p class="muted">보유한 칭호가 없습니다.</p>'
              : myTitles
                  .map((t) => {
                    const equipped = student.equippedTitleId === t.id;
                    return `
                    <div class="notice-card" style="display:flex; justify-content:space-between; align-items:center;">
                      <div>
                        <strong>${t.icon} ${esc(t.name)}</strong>
                        <div class="muted">${esc(t.description)}</div>
                      </div>
                      ${
                        equipped
                          ? `<button class="btn btn-sm" data-unequip="1">해제</button>`
                          : `<button class="btn btn-sm btn-primary" data-equip="${t.id}">장착</button>`
                      }
                    </div>
                  `;
                  })
                  .join('')
          }
        </div>

        <div class="card">
          <h3 style="margin-top:0;">🎟️ 내 쿠폰</h3>
          ${
            myCoupons.length === 0
              ? '<p class="muted">보유한 쿠폰이 없습니다.</p>'
              : myCoupons
                  .map((uc) => {
                    const statusTxt =
                      uc.status === 'unused' ? '미사용' : uc.status === 'requested' ? '⏳ 사용 요청됨' : '✅ 사용 완료';
                    return `
                    <div class="notice-card" style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
                      <div>
                        <strong>${uc.coupon.icon} ${esc(uc.coupon.name)}</strong>
                        <div class="muted">${statusTxt}${uc.note ? ` · "${esc(uc.note)}"` : ''}</div>
                      </div>
                      ${
                        uc.status === 'unused'
                          ? `<button class="btn btn-sm btn-primary" data-use-coupon="${uc.id}">사용하기</button>`
                          : ''
                      }
                    </div>
                  `;
                  })
                  .join('')
          }
        </div>
      </div>
    `;

    document.querySelectorAll('[data-equip]').forEach((btn) => {
      btn.onclick = () => {
        student.equippedTitleId = btn.dataset.equip;
        persist();
        toast('대표 칭호를 장착했습니다.', 'success');
        render();
      };
    });

    document.querySelectorAll('[data-unequip]').forEach((btn) => {
      btn.onclick = () => {
        student.equippedTitleId = null;
        persist();
        toast('대표 칭호를 해제했습니다.', 'info');
        render();
      };
    });

    document.querySelectorAll('[data-use-coupon]').forEach((btn) => {
      btn.onclick = () => {
        const uc = state.userCoupons.find((c) => c.id === btn.dataset.useCoupon);
        if (!uc) return;
        const cp = state.coupons.find((c) => c.id === uc.couponId);
        openModal(
          `🎟️ ${cp ? cp.name : '쿠폰'} 사용하기`,
          `
          <form id="use-coupon-form">
            <div class="form-group">
              <label>선생님께 전할 메모 (언제 사용할지 등)</label>
              <input type="text" id="coupon-use-note" placeholder="예: 오늘 점심시간에 사용할게요!" />
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">사용 요청 보내기</button>
          </form>
        `
        );
        document.getElementById('use-coupon-form').onsubmit = (e) => {
          e.preventDefault();
          uc.status = 'requested';
          uc.requestedAt = new Date().toISOString();
          uc.note = document.getElementById('coupon-use-note').value.trim();
          persist();
          closeModal();
          toast('선생님께 쿠폰 사용 요청을 보냈습니다!', 'success');
          render();
        };
      };
    });
  }

  // ======================== CLASSMATES ========================
  function renderClassmates(el) {
    const sorted = [...state.students].sort((a,b) =>
      (classmatesSort === 'level' ? b.xp-a.xp : classmatesSort === 'name' ? a.name.localeCompare(b.name,'ko') : 0) || a.number-b.number);
    el.innerHTML = `<section class="roster">
      <header><strong>우리 반 친구들 · ${sorted.length}명</strong>
        <select aria-label="친구 정렬" id="friend-sort">
        ${[['number','번호순'],['level','레벨순'],['name','이름순']].map(([id,name])=>`<option value="${id}" ${classmatesSort===id?'selected':''}>${name}</option>`).join('')}
        </select></header>
      <div class="friend-list">${sorted.map((s,i)=>{
        const title=getEquippedTitle(s);
        return `<button class="friend ${session.studentId===s.id?'mine':''}" data-friend="${i}">
          <span class="portrait">${window.PixelAvatar.renderPixelAvatar(s.avatarConfig,108)}</span>
          <strong>${s.number}번 ${esc(s.name)}</strong>
          <span><b>Lv. ${window.ClassStore.getLevelInfo(s.xp).level}</b> ${s.job?`<em>${esc(s.job)}</em>`:''}</span>
          <small class="${title?esc(title.rarity):''}">${title?esc(title.name):'칭호 없음'}</small>
        </button>`;
      }).join('')}</div></section>`;
    el.querySelector('#friend-sort').onchange = ev => {
      classmatesSort=ev.target.value;
      renderClassmates(el);
    };
    el.querySelectorAll('[data-friend]').forEach(btn=>{
      btn.onclick=()=>showProfile(sorted[btn.dataset.friend]);
    });
  }

  function showProfile(s) {
      openModal(esc(s.name),`<div style="text-align:center">
        ${window.PixelAvatar.renderPixelAvatar(s.avatarConfig,248)}
        <p>Lv. ${window.ClassStore.getLevelInfo(s.xp).level} · ${s.xp} XP</p>
        ${esc(s.job||'')} · ${esc(getEquippedTitle(s)?.name||'칭호 없음')}</div>`);
  }

  // ======================== TEACHER: XP & NOTEBOOK ========================
  function renderTeacherXp(el) {
    const today = window.ClassStore.getLocalDateStr();
    const sortedStudents = [...state.students].sort((a, b) => a.number - b.number);
    const checkedSet = new Set(state.notebookLogs.filter((n) => n.date === today).map((n) => n.studentId));

    el.innerHTML = `
      <div class="card" style="margin-bottom:18px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
          <div>
            <h2 style="margin:0;">📒 오늘의 배움공책 검사 (${today})</h2>
            <p class="muted" style="margin:4px 0 0;">학생당 <strong>하루 1회 +${state.classroom.notebookXp} XP</strong>가 지급됩니다. (중복 지급 자동 방지)</p>
          </div>
          <button class="btn btn-primary" id="check-all-notebook-btn">✅ 미완료 학생 모두 검사 완료 (+10 XP)</button>
        </div>

        <div class="notebook-grid">
          ${sortedStudents
            .map((s) => {
              const checked = checkedSet.has(s.id);
              const lv = window.ClassStore.getLevelInfo(s.xp);
              return `
              <div class="notebook-card ${checked ? 'checked' : ''}">
                <div style="display:flex; align-items:center; gap:10px;">
                  ${window.PixelAvatar.renderPixelAvatar(s.avatarConfig, 42)}
                  <div>
                    <div style="font-weight:700;">${s.number}번 ${esc(s.name)}</div>
                    <div class="muted" style="font-size:0.78rem;">Lv.${lv.level} (${s.xp} XP)</div>
                  </div>
                </div>
                ${
                  checked
                    ? `<button class="btn btn-sm" data-uncheck-nb="${s.id}" title="오늘 검사 취소">완료 ✓</button>`
                    : `<button class="btn btn-sm btn-primary" data-check-nb="${s.id}">+10 XP</button>`
                }
              </div>
            `;
            })
            .join('')}
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3 style="margin-top:0;">⭐ 교사 임의 경험치 영역 지급</h3>
          <p class="muted">배움공책 외에 선생님이 만든 영역으로 경험치를 지급할 수 있습니다.</p>
          <form id="custom-xp-award-form">
            <div class="form-group">
              <label>1. 경험치 영역 선택</label>
              <select id="award-cat-select">
                ${state.xpCategories
                  .map((c) => `<option value="${c.id}">${c.icon} ${esc(c.name)} (+${c.defaultXp} XP)</option>`)
                  .join('')}
              </select>
            </div>
            <div class="form-group">
              <label>2. 지급할 XP (직접 수정 가능)</label>
              <input type="number" id="award-xp-amount" value="${state.xpCategories[0] ? state.xpCategories[0].defaultXp : 10}" min="1" max="500" required />
            </div>
            <div class="form-group">
              <label>3. 대상 학생 선택</label>
              <select id="award-student-select">
                <option value="__ALL__">🌟 전체 학생 모두에게 지급</option>
                ${sortedStudents.map((s) => `<option value="${s.id}">${s.number}번 ${esc(s.name)}</option>`).join('')}
              </select>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">경험치 지급하기</button>
          </form>
        </div>

        <div class="card">
          <h3 style="margin-top:0;">🛠️ 경험치 영역 관리</h3>
          <form id="add-xp-cat-form" style="display:flex; gap:8px; margin-bottom:14px; flex-wrap:wrap;">
            <input type="text" id="new-cat-icon" value="🌟" maxlength="4" style="width:54px;" />
            <input type="text" id="new-cat-name" placeholder="새 영역 이름 (예: 독서 퀴즈)" style="flex:1; min-width:140px;" required />
            <input type="number" id="new-cat-xp" value="10" min="1" style="width:76px;" required />
            <button type="submit" class="btn btn-primary btn-sm">추가</button>
          </form>
          <div>
            ${state.xpCategories
              .map(
                (c) => `
              <div class="notice-card" style="display:flex; justify-content:space-between; align-items:center;">
                <span>${c.icon} <strong>${esc(c.name)}</strong> (+${c.defaultXp} XP)</span>
                <button class="btn btn-sm" data-del-cat="${c.id}">삭제</button>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    // 배움공책 개별 체크 (1일 1회 제한)
    document.querySelectorAll('[data-check-nb]').forEach((btn) => {
      btn.onclick = () => {
        const sid = btn.dataset.checkNb;
        if (state.notebookLogs.some((n) => n.studentId === sid && n.date === today)) {
          toast('오늘 이미 배움공책 검사를 완료했습니다.', 'error');
          return;
        }
        state.notebookLogs.push({
          id: window.ClassStore.uid('nb'),
          studentId: sid,
          date: today,
          xpAwarded: state.classroom.notebookXp,
          createdAt: new Date().toISOString()
        });
        
        const res = window.ClassStore.awardXpToStudent(state, sid, state.classroom.notebookXp, '배움공책 일일 검사', 'cat_notebook', state.notebookLogs.at(-1));
        persist();
        toast(`${res.student.name} 학생 배움공책 완료 (+${state.classroom.notebookXp} XP)`, 'success');
        notifyLevelUp(res);
        render();
      };
    });

    // 배움공책 당일 취소
    document.querySelectorAll('[data-uncheck-nb]').forEach((btn) => {
      btn.onclick = () => {
        const sid = btn.dataset.uncheckNb;
        const idx = state.notebookLogs.findIndex((n) => n.studentId === sid && n.date === today);
        if (idx === -1) return;
        if (!window.ClassStore.undoNotebook(state,idx)) {
          toast('레벨 보상을 회수할 코인이 부족하여 취소하지 않았습니다.','error');
          return;
        }
        persist();
        toast('오늘 배움공책 체크를 취소했습니다.', 'info');
        render();
      };
    });

    // 미완료 학생 전체 체크
    document.getElementById('check-all-notebook-btn').onclick = () => {
      let count = 0;
      let levelUps = 0;
      sortedStudents.forEach((s) => {
        if (!state.notebookLogs.some((n) => n.studentId === s.id && n.date === today)) {
          state.notebookLogs.push({
            id: window.ClassStore.uid('nb'),
            studentId: s.id,
            date: today,
            xpAwarded: state.classroom.notebookXp,
            createdAt: new Date().toISOString()
          });
          
          const res = window.ClassStore.awardXpToStudent(state, s.id, state.classroom.notebookXp, '배움공책 일일 검사', 'cat_notebook', state.notebookLogs.at(-1));
          if (res && res.leveledUp) levelUps++;
          count++;
        }
      });
      if (count === 0) {
        toast('이미 모든 학생의 배움공책 검사가 완료되었습니다.', 'info');
        return;
      }
      persist();
      toast(`${count}명 배움공책 검사 완료!${levelUps > 0 ? ` (${levelUps}명 레벨업!)` : ''}`, 'success');
      render();
    };

    // 영역 선택 시 기본 XP 동기화
    const catSelect = document.getElementById('award-cat-select');
    const xpInput = document.getElementById('award-xp-amount');
    if (catSelect) {
      catSelect.onchange = () => {
        const c = state.xpCategories.find((x) => x.id === catSelect.value);
        if (c) xpInput.value = c.defaultXp;
      };
    }

    // 커스텀 경험치 지급
    document.getElementById('custom-xp-award-form').onsubmit = (e) => {
      e.preventDefault();
      const cat = state.xpCategories.find((x) => x.id === catSelect.value);
      const amount = Number(xpInput.value) || 0;
      const targetId = document.getElementById('award-student-select').value;
      const reason = cat ? cat.name : '교사 보너스 경험치';

      if (targetId === '__ALL__') {
        let levelUps = 0;
        state.students.forEach((s) => {
          const res = window.ClassStore.awardXpToStudent(state, s.id, amount, reason, cat ? cat.id : null);
          if (res && res.leveledUp) levelUps++;
        });
        persist();
        toast(`전체 학생에게 '${reason}' +${amount} XP 지급!${levelUps > 0 ? ` (${levelUps}명 레벨업!)` : ''}`, 'success');
      } else {
        const res = window.ClassStore.awardXpToStudent(state, targetId, amount, reason, cat ? cat.id : null);
        persist();
        toast(`${res.student.name} 학생에게 '${reason}' +${amount} XP 지급!`, 'success');
        notifyLevelUp(res);
      }
      render();
    };

    // 새 경험치 영역 추가
    document.getElementById('add-xp-cat-form').onsubmit = (e) => {
      e.preventDefault();
      state.xpCategories.push({
        id: window.ClassStore.uid('cat'),
        icon: document.getElementById('new-cat-icon').value.trim() || '⭐',
        name: document.getElementById('new-cat-name').value.trim(),
        defaultXp: Number(document.getElementById('new-cat-xp').value) || 10,
        isActive: true
      });
      persist();
      toast('새 경험치 영역이 추가되었습니다.', 'success');
      render();
    };

    document.querySelectorAll('[data-del-cat]').forEach((btn) => {
      btn.onclick = () => {
        state.xpCategories = state.xpCategories.filter((c) => c.id !== btn.dataset.delCat);
        persist();
        render();
      };
    });
  }

  // ======================== TEACHER: SCHEDULE & NOTICES ========================
  function renderTeacherSchedule(el) {
    const dayItems = state.timetable
      .filter((t) => t.day === timetableDay)
      .sort((a, b) => a.period - b.period);

    el.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
            <h3 style="margin:0;">📅 시간표 · 활동 편집</h3>
            <div class="tab-pills" style="margin-bottom:0;">
              ${['월', '화', '수', '목', '금']
                .map((d) => `<button class="tab-pill ${timetableDay === d ? 'active' : ''}" data-ed-day="${d}">${d}</button>`)
                .join('')}
            </div>
          </div>

          <form id="save-timetable-form">
            ${dayItems
              .map(
                (item) => `
              <div class="notice-card timetable-edit-row">
                <strong>${item.period}교시</strong>
                <input type="text" data-tt-subj="${item.id}" value="${esc(item.subject)}" placeholder="과목" required />
                <input type="text" data-tt-act="${item.id}" value="${esc(item.activity)}" placeholder="오늘의 간단 활동 입력" />
                <button type="button" class="btn btn-sm" data-del-tt="${item.id}">✕</button>
              </div>
            `
              )
              .join('')}
            <div style="display:flex; gap:8px; margin-top:12px;">
              <button type="button" class="btn" id="add-period-btn">+ 교시 추가</button>
              <button type="submit" class="btn btn-primary" style="flex:1;">💾 ${timetableDay}요일 시간표 저장</button>
            </div>
          </form>
        </div>

        <div class="card">
          <h3 style="margin-top:0;">📢 안내사항 관리</h3>
          <form id="add-notice-form" style="margin-bottom:16px;">
            <div class="form-group">
              <label>안내 제목</label>
              <input type="text" id="notice-title" placeholder="예: 내일 준비물 안내" required />
            </div>
            <div class="form-group">
              <label>안내 내용</label>
              <textarea id="notice-content" rows="2" placeholder="세부 안내사항을 입력하세요" required></textarea>
            </div>
            <label style="display:flex; align-items:center; gap:6px; margin-bottom:10px; font-size:0.88rem;">
              <input type="checkbox" id="notice-pinned" /> 상단 중요 공지로 고정
            </label>
            <button type="submit" class="btn btn-primary" style="width:100%;">안내사항 등록</button>
          </form>

          ${state.notices
            .map(
              (n) => `
            <div class="notice-card ${n.isPinned ? 'pinned' : ''}" style="display:flex; justify-content:space-between; align-items:start; gap:8px;">
              <div>
                <strong>${n.isPinned ? '📌 ' : ''}${esc(n.title)}</strong>
                <div class="muted">${esc(n.content)}</div>
              </div>
              <button class="btn btn-sm" data-del-notice="${n.id}">삭제</button>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;

    document.querySelectorAll('[data-ed-day]').forEach((btn) => {
      btn.onclick = () => {
        timetableDay = btn.dataset.edDay;
        renderTeacherSchedule(el);
      };
    });

    document.getElementById('add-period-btn').onclick = () => {
      const maxPeriod = dayItems.reduce((m, x) => Math.max(m, x.period), 0);
      state.timetable.push({
        id: window.ClassStore.uid('tt'),
        day: timetableDay,
        period: maxPeriod + 1,
        subject: '자율',
        activity: ''
      });
      persist();
      renderTeacherSchedule(el);
    };

    document.querySelectorAll('[data-del-tt]').forEach((btn) => {
      btn.onclick = () => {
        state.timetable = state.timetable.filter((t) => t.id !== btn.dataset.delTt);
        persist();
        renderTeacherSchedule(el);
      };
    });

    document.getElementById('save-timetable-form').onsubmit = (e) => {
      e.preventDefault();
      dayItems.forEach((item) => {
        const sEl = document.querySelector(`[data-tt-subj="${item.id}"]`);
        const aEl = document.querySelector(`[data-tt-act="${item.id}"]`);
        if (sEl) item.subject = sEl.value.trim();
        if (aEl) item.activity = aEl.value.trim();
      });
      persist();
      toast(`${timetableDay}요일 시간표와 활동이 저장되었습니다!`, 'success');
    };

    document.getElementById('add-notice-form').onsubmit = (e) => {
      e.preventDefault();
      state.notices.unshift({
        id: window.ClassStore.uid('not'),
        date: window.ClassStore.getLocalDateStr(),
        title: document.getElementById('notice-title').value.trim(),
        content: document.getElementById('notice-content').value.trim(),
        isPinned: document.getElementById('notice-pinned').checked,
        createdAt: new Date().toISOString()
      });
      persist();
      toast('안내사항이 등록되었습니다.', 'success');
      renderTeacherSchedule(el);
    };

    document.querySelectorAll('[data-del-notice]').forEach((btn) => {
      btn.onclick = () => {
        state.notices = state.notices.filter((n) => n.id !== btn.dataset.delNotice);
        persist();
        renderTeacherSchedule(el);
      };
    });
  }

  // ======================== TEACHER: SHOP & APPROVALS ========================
  function renderTeacherShop(el) {
    const pendingProposals = state.titleProposals.filter((p) => p.status === 'pending');
    const requestedCoupons = state.userCoupons.filter((c) => c.status === 'requested');

    el.innerHTML = `
      <div class="grid-2" style="margin-bottom:18px;">
        <div class="card">
          <h3 style="margin-top:0;">💡 학생 칭호 제안 승인함 (${pendingProposals.length})</h3>
          ${
            pendingProposals.length === 0
              ? '<p class="muted">대기 중인 칭호 제안이 없습니다.</p>'
              : pendingProposals
                  .map((p) => {
                    const stu = state.students.find((s) => s.id === p.studentId);
                    return `
                    <div class="notice-card">
                      <div><strong>${p.icon || '🏷️'} ${esc(p.name)}</strong> <span class="muted">· 제안자: ${stu ? esc(stu.name) : '학생'}</span></div>
                      <div class="muted" style="margin:4px 0 8px;">${esc(p.description)} (희망 ${p.suggestedPrice} 코인)</div>
                      <div class="row-actions">
                        <button class="btn btn-sm btn-primary" data-approve-prop="${p.id}">✅ 승인 후 칭호샵 등록</button>
                        <button class="btn btn-sm" data-reject-prop="${p.id}">❌ 반려</button>
                      </div>
                    </div>
                  `;
                  })
                  .join('')
          }
        </div>

        <div class="card">
          <h3 style="margin-top:0;">🎟️ 쿠폰 사용 요청 확인함 (${requestedCoupons.length})</h3>
          ${
            requestedCoupons.length === 0
              ? '<p class="muted">대기 중인 쿠폰 사용 요청이 없습니다.</p>'
              : requestedCoupons
                  .map((uc) => {
                    const stu = state.students.find((s) => s.id === uc.studentId);
                    const cp = state.coupons.find((c) => c.id === uc.couponId);
                    return `
                    <div class="notice-card" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                      <div>
                        <strong>${cp ? cp.icon + ' ' + esc(cp.name) : '쿠폰'}</strong>
                        <div class="muted">${stu ? stu.number + '번 ' + esc(stu.name) : '학생'}${uc.note ? ` · "${esc(uc.note)}"` : ''}</div>
                      </div>
                      <button class="btn btn-sm btn-primary" data-confirm-coupon="${uc.id}">사용 완료 처리</button>
                    </div>
                  `;
                  })
                  .join('')
          }
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3 style="margin-top:0;">🏷️ 칭호샵 상품 추가</h3>
          <form id="add-title-form" style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">
            <div style="display:flex; gap:8px;">
              <input type="text" id="new-title-icon" value="🏆" maxlength="4" style="width:54px;" />
              <input type="text" id="new-title-name" placeholder="칭호명" style="flex:1;" required />
              <input type="number" id="new-title-price" value="100" min="10" style="width:90px;" required />
            </div>
            <input type="text" id="new-title-desc" placeholder="칭호 설명" required />
            <button type="submit" class="btn btn-primary btn-sm">칭호 추가</button>
          </form>
          ${state.titles
            .map(
              (t) => `
            <div class="notice-card" style="display:flex; justify-content:space-between; align-items:center;">
              <span>${t.icon} <strong>${esc(t.name)}</strong> (🪙 ${t.price})</span>
              <button class="btn btn-sm" data-del-title="${t.id}">삭제</button>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="card">
          <h3 style="margin-top:0;">🎟️ 쿠폰샵 상품 추가</h3>
          <form id="add-coupon-form" style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">
            <div style="display:flex; gap:8px;">
              <input type="text" id="new-cp-icon" value="🎟️" maxlength="4" style="width:54px;" />
              <input type="text" id="new-cp-name" placeholder="쿠폰명" style="flex:1;" required />
              <input type="number" id="new-cp-price" value="150" min="10" style="width:90px;" required />
            </div>
            <input type="text" id="new-cp-desc" placeholder="쿠폰 설명" required />
            <button type="submit" class="btn btn-primary btn-sm">쿠폰 추가</button>
          </form>
          ${state.coupons
            .map(
              (c) => `
            <div class="notice-card" style="display:flex; justify-content:space-between; align-items:center;">
              <span>${c.icon} <strong>${esc(c.name)}</strong> (🪙 ${c.price})</span>
              <button class="btn btn-sm" data-del-coupon="${c.id}">삭제</button>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;

    document.querySelectorAll('[data-approve-prop]').forEach((btn) => {
      btn.onclick = () => {
        const p = state.titleProposals.find((x) => x.id === btn.dataset.approveProp);
        if (!p) return;
        const proposer = state.students.find((s) => s.id === p.studentId);
        p.status = 'approved';
        state.titles.push({
          id: window.ClassStore.uid('title'),
          name: p.name,
          description: p.description,
          price: p.suggestedPrice || 100,
          rarity: 'rare',
          icon: p.icon || '🏷️',
          proposerName: proposer ? proposer.name : '학생'
        });
        persist();
        toast(`'${p.name}' 칭호가 승인되어 칭호샵에 등록되었습니다!`, 'success');
        render();
      };
    });

    document.querySelectorAll('[data-reject-prop]').forEach((btn) => {
      btn.onclick = () => {
        const p = state.titleProposals.find((x) => x.id === btn.dataset.rejectProp);
        if (!p) return;
        p.status = 'rejected';
        p.rejectReason = '학급 기준과 맞지 않아 반려되었습니다.';
        persist();
        toast('제안을 반려했습니다.', 'info');
        render();
      };
    });

    document.querySelectorAll('[data-confirm-coupon]').forEach((btn) => {
      btn.onclick = () => {
        const uc = state.userCoupons.find((c) => c.id === btn.dataset.confirmCoupon);
        if (!uc) return;
        uc.status = 'used';
        uc.usedAt = new Date().toISOString();
        persist();
        toast('쿠폰 사용 완료 처리되었습니다!', 'success');
        render();
      };
    });

    document.getElementById('add-title-form').onsubmit = (e) => {
      e.preventDefault();
      state.titles.push({
        id: window.ClassStore.uid('title'),
        icon: document.getElementById('new-title-icon').value.trim() || '🏷️',
        name: document.getElementById('new-title-name').value.trim(),
        description: document.getElementById('new-title-desc').value.trim(),
        price: Number(document.getElementById('new-title-price').value) || 100,
        rarity: 'rare',
        proposerName: '선생님'
      });
      persist();
      toast('새 칭호가 등록되었습니다.', 'success');
      render();
    };

    document.querySelectorAll('[data-del-title]').forEach((btn) => {
      btn.onclick = () => {
        state.titles = state.titles.filter((t) => t.id !== btn.dataset.delTitle);
        persist();
        render();
      };
    });

    document.getElementById('add-coupon-form').onsubmit = (e) => {
      e.preventDefault();
      state.coupons.push({
        id: window.ClassStore.uid('cp'),
        icon: document.getElementById('new-cp-icon').value.trim() || '🎟️',
        name: document.getElementById('new-cp-name').value.trim(),
        description: document.getElementById('new-cp-desc').value.trim(),
        price: Number(document.getElementById('new-cp-price').value) || 150
      });
      persist();
      toast('새 쿠폰이 등록되었습니다.', 'success');
      render();
    };

    document.querySelectorAll('[data-del-coupon]').forEach((btn) => {
      btn.onclick = () => {
        state.coupons = state.coupons.filter((c) => c.id !== btn.dataset.delCoupon);
        persist();
        render();
      };
    });
  }

  // ======================== TEACHER: STUDENTS & EXCEL ========================
  function renderTeacherStudents(el) {
    const sorted = [...state.students].sort((a, b) => a.number - b.number);

    el.innerHTML = `
      <div class="card studio-tools">
        <strong>학급 자료</strong>
        <button class="btn btn-sm" id="snapshot">이 브라우저에 백업</button>
        <button class="btn btn-sm" id="recover">직전 백업 복원</button>
        <button class="btn btn-sm" id="export-json">JSON 내보내기</button>
        <button class="btn btn-sm" id="teacher-pin">교사 PIN 변경</button>
        <small>명단 반영·학생 삭제 전 자동 백업됩니다. 이 브라우저에 최근 백업 1개가 남습니다. 내보낸 파일에는 PIN이 포함됩니다.</small>
      </div>
      <div class="grid-2" style="margin-bottom:18px;">
        <div class="card">
          <h3 style="margin-top:0;">📊 엑셀 파일로 명단 업로드</h3>
          <p class="muted">번호, 이름, PIN(선택, 기본 1234)이 들어간 엑셀(.xlsx) 또는 CSV 파일을 업로드하세요.</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
            <button class="btn btn-sm" id="download-template-btn">📥 엑셀 양식(.csv) 다운로드</button>
          </div>
          <div class="form-group">
            <input type="file" id="excel-file-input" accept=".xlsx,.csv,.tsv,.txt" />
          </div>

          ${
            excelPreview
              ? `
            <div class="notice-card" style="background:var(--primary-soft);">
              <strong>미리보기 (${excelPreview.length}명 인식됨)</strong>
              <div style="max-height:150px; overflow-y:auto; margin:8px 0; font-size:0.85rem;">
                ${excelPreview.map((r) => `<div>${r.number}번 ${esc(r.name)}</div>`).join('')}
              </div>
              <div style="display:flex; gap:8px; margin-bottom:8px;">
                <label><input type="radio" name="imp-mode" value="merge" ${excelImportMode === 'merge' ? 'checked' : ''} /> 기존 학생 유지 · 신규 추가</label>
                <label><input type="radio" name="imp-mode" value="replace" ${excelImportMode === 'replace' ? 'checked' : ''} /> 새 명단으로 교체</label>
              </div>
              <div class="row-actions">
                <button class="btn btn-primary btn-sm" id="confirm-excel-btn">✅ 명단 반영하기</button>
                <button class="btn btn-sm" id="cancel-excel-btn">취소</button>
              </div>
            </div>
          `
              : ''
          }
        </div>

        <div class="card">
          <h3 style="margin-top:0;">➕ 개별 학생 추가 & 학급 설정</h3>
          <form id="add-student-form" style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:16px;">
            <input type="number" id="new-stu-num" placeholder="번호" style="width:70px;" required />
            <input type="text" id="new-stu-name" placeholder="이름" style="flex:1; min-width:100px;" required />
            <input type="text" id="new-stu-pin" value="1234" maxlength="4" placeholder="PIN" style="width:75px;" required />
            <button type="submit" class="btn btn-primary btn-sm">추가</button>
          </form>

          <form id="classroom-settings-form" style="border-top:1px solid var(--border); padding-top:12px;">
            <div class="grid-2">
              <div class="form-group">
                <label>학급명</label>
                <input type="text" id="cfg-class-name" value="${esc(state.classroom.name)}" />
              </div>
              <div class="form-group">
                <label>레벨업 지급 코인</label>
                <input type="number" id="cfg-level-bonus" value="${state.classroom.levelUpBonus}" min="0" />
              </div>
            </div>
            <button type="submit" class="btn btn-sm">설정 저장</button>
          </form>
        </div>
      </div>

      <div class="card">
        <h3 style="margin-top:0;">👥 등록된 학생 명단 (${sorted.length}명)</h3>
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>번호</th>
                <th>이름</th>
                <th>레벨 / XP</th>
                <th>코인</th>
                  <th>역할</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              ${sorted
                .map((s) => {
                  const lv = window.ClassStore.getLevelInfo(s.xp);
                  return `
                  <tr>
                    <td>${s.number}번</td>
                    <td><strong>${esc(s.name)}</strong></td>
                    <td>Lv.${lv.level} (${s.xp} XP)</td>
                    <td>🪙 ${s.coins}</td>
                    <td><button class="btn btn-sm" data-job="${s.id}">${esc(s.job||'역할 지정')}</button></td>
                    <td>
                      <button class="btn btn-sm" data-reset-pin="${s.id}">PIN 변경</button>
                      <button class="btn btn-sm" data-del-stu="${s.id}">삭제</button>
                    </td>
                  </tr>
                `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    el.querySelector('#snapshot').onclick=()=>{window.ClassStore.backup(state);toast('백업했습니다.');};
    el.querySelector('#recover').onclick=()=>{
      if(!confirm('현재 학급을 직전 백업으로 바꿀까요? 현재 상태는 백업으로 남습니다.')) return;
      const restored=window.ClassStore.restore();
      if(!restored) return toast('저장된 백업이 없습니다.','error');
      state=restored;
      excelPreview=null;
      selectedLoginStudentId=state.students[0]?.id;
      saveSession(null);
      render();
    };
    el.querySelector('#export-json').onclick=()=>window.TangExcel.downloadBackupJson(state);
    el.querySelector('#teacher-pin').onclick=()=>{
      const pin=prompt('새 교사 PIN 숫자 4자리를 입력하세요.');
      if(pin===null) return;
      if(!/^\d{4}$/.test(pin)) return toast('숫자 4자리를 입력하세요.','error');
      state.classroom.teacherPin=pin;
      persist();
      toast('교사 PIN을 변경했습니다.');
    };
    el.querySelectorAll('[data-job]').forEach(btn=>btn.onclick=()=>{
      const s=state.students.find(s=>s.id===btn.dataset.job);
      const job=prompt('학급 역할을 입력하세요. 비우면 역할을 해제합니다.',s.job||'');
      if(job===null) return;
      s.job=job.trim().slice(0,16);
      persist();
      renderTeacherStudents(el);
    });
    document.getElementById('download-template-btn').onclick = () => {
      if (window.TangExcel && window.TangExcel.downloadCsvTemplate) {
        window.TangExcel.downloadCsvTemplate();
        return;
      }
      const csv = '\uFEFF번호,이름,PIN\n1,김민준,1234\n2,이서연,1234\n';
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '학생명단_양식.csv';
      a.click();
    };

    document.getElementById('excel-file-input').onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      excelPreview = null;
      try {
        const parsed = await window.TangExcel.parseStudentFile(file);
        if (!parsed || parsed.length === 0) {
          toast('파일에서 학생 데이터를 찾지 못했습니다.', 'error');
          return;
        }
        excelPreview = parsed.map((r, i) => ({
          number: Number(r.number) || i + 1,
          name: String(r.name || '').trim(),
          pin: String(r.pin || '1234').slice(0, 4).padStart(4, '0')
        })).filter((r) => r.name);
        renderTeacherStudents(el);
      } catch (err) {
        toast('엑셀 파싱 오류: ' + err.message, 'error');
      }
    };

    document.querySelectorAll('input[name="imp-mode"]').forEach((r) => {
      r.onchange = () => {
        excelImportMode = r.value;
      };
    });

    const confirmExcel = document.getElementById('confirm-excel-btn');
    if (confirmExcel) {
      confirmExcel.onclick = () => {
        if (!excelPreview) return toast('명단을 다시 선택하세요.','error');
        const numbers=new Set();
        const next=[];
        for(const r of excelPreview) {
          if(!Number.isSafeInteger(r.number)||r.number<1||numbers.has(r.number)||!/^\d{4}$/.test(r.pin))
            return toast('번호 중복, 잘못된 번호 또는 PIN을 확인하세요.','error');
          numbers.add(r.number);
          const matches=state.students.filter(s=>Number(s.number)===r.number);
          if(matches.length>1 || (matches.length && matches[0].name!==r.name))
            return toast(r.number+'번의 기존 이름과 다릅니다. 명단을 확인하세요.','error');
          next.push(matches[0]||{...r,id:window.ClassStore.uid('stu'),xp:0,coins:0,equippedTitleId:null,
            avatarConfig:{...window.ClassStore.DEFAULT_AVATAR}});
        }
        if(!next.length) return;
        const keep=state.students.filter(s=>!numbers.has(Number(s.number)));
        if(excelImportMode==='replace' && keep.length && !confirm(keep.length+'명이 명단에서 제외됩니다. 백업 후 진행할까요?')) return;
        window.ClassStore.backup(state);
        state.students=excelImportMode==='replace'?next:[...keep,...next];
        selectedLoginStudentId=state.students[0]?.id; const count=next.length; excelImportMode='merge';
        excelPreview = null;
        persist();
        toast(`${count}명의 학생 명단이 반영되었습니다!`, 'success');
        renderTeacherStudents(el);
      };
    }

    const cancelExcel = document.getElementById('cancel-excel-btn');
    if (cancelExcel) {
      cancelExcel.onclick = () => {
        excelPreview = null;
        renderTeacherStudents(el);
      };
    }

    document.getElementById('add-student-form').onsubmit = (e) => {
      e.preventDefault();
      const num=Number(document.getElementById('new-stu-num').value);
      if(!Number.isSafeInteger(num)||num<1||state.students.some(s=>Number(s.number)===num))
        return toast('사용하지 않은 양의 정수 번호를 입력하세요.','error');
      if(!/^\d{4}$/.test(document.getElementById('new-stu-pin').value))
        return toast('PIN은 숫자 4자리로 입력하세요.','error');
      state.students.push({
        id: window.ClassStore.uid('stu'),
        number: Number(document.getElementById('new-stu-num').value) || state.students.length + 1,
        name: document.getElementById('new-stu-name').value.trim(),
        pin: document.getElementById('new-stu-pin').value.trim() || '1234',
        xp: 0,
        coins: 0,
        equippedTitleId: null,
        avatarConfig: { ...window.ClassStore.DEFAULT_AVATAR }
      });
      persist();
      toast('학생이 추가되었습니다.', 'success');
      renderTeacherStudents(el);
    };

    document.getElementById('classroom-settings-form').onsubmit = (e) => {
      e.preventDefault();
      state.classroom.name = document.getElementById('cfg-class-name').value.trim() || '5-1';
      state.classroom.levelUpBonus = Number(document.getElementById('cfg-level-bonus').value);
      persist();
      toast('학급 설정이 저장되었습니다.', 'success');
      render();
    };

    document.querySelectorAll('[data-reset-pin]').forEach((btn) => {
      btn.onclick = () => {
        const s = state.students.find((x) => x.id === btn.dataset.resetPin);
        if (s) {
          const pin=prompt('새 학생 PIN 숫자 4자리를 입력하세요.');
          if(pin===null) return;
          if(!/^\d{4}$/.test(pin)) return toast('숫자 4자리를 입력하세요.','error');
          s.pin=pin;
          persist();
          toast('학생 PIN을 변경했습니다.');
          renderTeacherStudents(el);
        }
      };
    });

    document.querySelectorAll('[data-del-stu]').forEach((btn) => {
      btn.onclick = () => {
        if(!confirm('백업 후 이 학생을 삭제할까요?')) return;
        window.ClassStore.backup(state);
        state.students = state.students.filter((x) => x.id !== btn.dataset.delStu); selectedLoginStudentId=state.students[0]?.id;
        persist();
        toast('학생을 삭제했습니다.', 'info');
        renderTeacherStudents(el);
      };
    });
  }

  // Init
  render();
})();
