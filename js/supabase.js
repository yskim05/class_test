(function () {
  const CLOUD_CFG_KEY = 'tang_cloud_cfg_v1';

  function getCloudConfig() {
    const preset = window.TANG_CONFIG || {};
    if (preset.SUPABASE_URL && preset.SUPABASE_ANON_KEY) {
      return { url: preset.SUPABASE_URL.replace(/\/+$/, ''), key: preset.SUPABASE_ANON_KEY };
    }
    try {
      const raw = localStorage.getItem(CLOUD_CFG_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed.url && parsed.key) {
        return { url: parsed.url.replace(/\/+$/, ''), key: parsed.key };
      }
    } catch (e) {
      return null;
    }
    return null;
  }

  function saveCloudConfig(url, key) {
    if (!url || !key) {
      localStorage.removeItem(CLOUD_CFG_KEY);
      return;
    }
    localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify({ url: url.trim().replace(/\/+$/, ''), key: key.trim() }));
  }

  async function req(cfg, path, options = {}) {
    const headers = {
      apikey: cfg.key,
      Authorization: 'Bearer ' + cfg.key,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    const res = await fetch(cfg.url + '/rest/v1/' + path, { ...options, headers });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Supabase 오류 (${res.status}): ${txt}`);
    }
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  async function fetchClassroomByCode(code) {
    const cfg = getCloudConfig();
    if (!cfg) return null;

    const cleanCode = encodeURIComponent(code.trim().toUpperCase());
    const rooms = await req(cfg, `classrooms?code=eq.${cleanCode}&select=*`);
    if (!rooms || rooms.length === 0) return null;

    const c = rooms[0];
    const cid = encodeURIComponent(c.id);

    const [students, roles, roleRequests, titles, userTitles, titleProposals, coupons, userCoupons, transactions] =
      await Promise.all([
        req(cfg, `students?classroom_id=eq.${cid}&select=*`),
        req(cfg, `job_roles?classroom_id=eq.${cid}&select=*`),
        req(cfg, `role_requests?classroom_id=eq.${cid}&select=*`),
        req(cfg, `titles?classroom_id=eq.${cid}&select=*`),
        req(cfg, `user_titles?classroom_id=eq.${cid}&select=*`),
        req(cfg, `title_proposals?classroom_id=eq.${cid}&select=*`),
        req(cfg, `coupons?classroom_id=eq.${cid}&select=*`),
        req(cfg, `user_coupons?classroom_id=eq.${cid}&select=*`),
        req(cfg, `transactions?classroom_id=eq.${cid}&order=created_at.desc&limit=200&select=*`)
      ]);

    return {
      classroom: {
        id: c.id,
        name: c.name,
        code: c.code,
        currency: c.currency,
        teacherName: c.teacher_name,
        teacherPin: c.teacher_pin,
        levelUpBonus: c.level_up_bonus,
        proposalReward: c.proposal_reward,
        showLeaderboard: c.show_leaderboard
      },
      students: students.map((s) => ({
        id: s.id,
        number: s.number,
        name: s.name,
        pin: s.pin,
        balance: s.balance,
        xp: s.xp,
        jobRoleId: s.job_role_id,
        equippedTitleId: s.equipped_title_id
      })),
      roles: roles.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        salary: r.salary,
        payCycle: r.pay_cycle,
        capacity: r.capacity
      })),
      roleRequests: roleRequests.map((rr) => ({
        id: rr.id,
        studentId: rr.student_id,
        roleId: rr.role_id,
        status: rr.status,
        createdAt: rr.created_at
      })),
      titles: titles.map((t) => ({
        id: t.id,
        name: t.name,
        description: t.description,
        price: t.price,
        rarity: t.rarity,
        minLevel: t.min_level,
        icon: t.icon
      })),
      userTitles: userTitles.map((ut) => ({
        id: ut.id,
        studentId: ut.student_id,
        titleId: ut.title_id,
        acquiredAt: ut.acquired_at
      })),
      titleProposals: titleProposals.map((p) => ({
        id: p.id,
        studentId: p.student_id,
        name: p.name,
        description: p.description,
        suggestedPrice: p.suggested_price,
        status: p.status,
        rejectReason: p.reject_reason,
        createdAt: p.created_at
      })),
      coupons: coupons.map((cp) => ({
        id: cp.id,
        name: cp.name,
        description: cp.description,
        price: cp.price,
        stock: cp.stock,
        maxPerStudent: cp.max_per_student,
        icon: cp.icon
      })),
      userCoupons: userCoupons.map((uc) => ({
        id: uc.id,
        studentId: uc.student_id,
        couponId: uc.coupon_id,
        status: uc.status,
        purchasedAt: uc.purchased_at,
        requestedAt: uc.requested_at,
        usedAt: uc.used_at,
        note: uc.note
      })),
      transactions: transactions.map((tx) => ({
        id: tx.id,
        studentId: tx.student_id,
        type: tx.type,
        amount: tx.amount,
        xp: tx.xp,
        reason: tx.reason,
        createdAt: tx.created_at
      }))
    };
  }

  async function upsertRows(cfg, table, rows) {
    if (!rows || rows.length === 0) return;
    await req(cfg, table, {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify(rows)
    });
  }

  async function pushFullClassroom(state) {
    const cfg = getCloudConfig();
    if (!cfg) return;

    const cid = state.classroom.id || ('cls_' + state.classroom.code);
    state.classroom.id = cid;

    await upsertRows(cfg, 'classrooms', [{
      id: cid,
      name: state.classroom.name,
      code: state.classroom.code,
      currency: state.classroom.currency,
      teacher_name: state.classroom.teacherName,
      teacher_pin: state.classroom.teacherPin,
      level_up_bonus: state.classroom.levelUpBonus,
      proposal_reward: state.classroom.proposalReward,
      show_leaderboard: state.classroom.showLeaderboard,
      updated_at: new Date().toISOString()
    }]);

    await Promise.all([
      upsertRows(cfg, 'students', state.students.map((s) => ({
        id: s.id,
        classroom_id: cid,
        number: s.number,
        name: s.name,
        pin: s.pin,
        balance: s.balance,
        xp: s.xp,
        job_role_id: s.jobRoleId,
        equipped_title_id: s.equippedTitleId
      }))),
      upsertRows(cfg, 'job_roles', state.roles.map((r) => ({
        id: r.id,
        classroom_id: cid,
        name: r.name,
        description: r.description,
        salary: r.salary,
        pay_cycle: r.payCycle,
        capacity: r.capacity
      }))),
      upsertRows(cfg, 'role_requests', state.roleRequests.map((rr) => ({
        id: rr.id,
        classroom_id: cid,
        student_id: rr.studentId,
        role_id: rr.roleId,
        status: rr.status,
        created_at: rr.createdAt
      }))),
      upsertRows(cfg, 'titles', state.titles.map((t) => ({
        id: t.id,
        classroom_id: cid,
        name: t.name,
        description: t.description,
        price: t.price,
        rarity: t.rarity,
        min_level: t.minLevel || 1,
        icon: t.icon || '🏷️'
      }))),
      upsertRows(cfg, 'user_titles', state.userTitles.map((ut) => ({
        id: ut.id,
        classroom_id: cid,
        student_id: ut.studentId,
        title_id: ut.titleId,
        acquired_at: ut.acquiredAt
      }))),
      upsertRows(cfg, 'title_proposals', state.titleProposals.map((p) => ({
        id: p.id,
        classroom_id: cid,
        student_id: p.studentId,
        name: p.name,
        description: p.description,
        suggested_price: p.suggestedPrice,
        status: p.status,
        reject_reason: p.rejectReason || '',
        created_at: p.createdAt
      }))),
      upsertRows(cfg, 'coupons', state.coupons.map((cp) => ({
        id: cp.id,
        classroom_id: cid,
        name: cp.name,
        description: cp.description,
        price: cp.price,
        stock: cp.stock,
        max_per_student: cp.maxPerStudent,
        icon: cp.icon || '🎟️'
      }))),
      upsertRows(cfg, 'user_coupons', state.userCoupons.map((uc) => ({
        id: uc.id,
        classroom_id: cid,
        student_id: uc.studentId,
        coupon_id: uc.couponId,
        status: uc.status,
        purchased_at: uc.purchasedAt,
        requested_at: uc.requestedAt,
        used_at: uc.usedAt,
        note: uc.note || ''
      }))),
      upsertRows(cfg, 'transactions', state.transactions.slice(0, 100).map((tx) => ({
        id: tx.id,
        classroom_id: cid,
        student_id: tx.studentId,
        type: tx.type,
        amount: tx.amount,
        xp: tx.xp || 0,
        reason: tx.reason,
        created_at: tx.createdAt
      })))
    ]);
  }

  async function deleteRemoteRow(table, id) {
    const cfg = getCloudConfig();
    if (!cfg) return;
    await req(cfg, `${table}?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
  }

  window.TangCloud = {
    getCloudConfig,
    saveCloudConfig,
    fetchClassroomByCode,
    pushFullClassroom,
    deleteRemoteRow
  };
})();
