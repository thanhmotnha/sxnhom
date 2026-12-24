/* Một Nhà · Xưởng nhôm — phần mềm web (một trang, không thư viện) */
(function () {
  'use strict';
  const app = document.getElementById('app');
  const S = { nguoi: null, vai: {}, buoc: [], cai_dat: {} };
  const MAU = { cho_cat: 'var(--c-cho_cat)', da_cat: 'var(--c-da_cat)', lap_rap: 'var(--c-lap_rap)', cho_kcs: 'var(--c-cho_kcs)', cho_giao: 'var(--c-cho_giao)', da_lap: 'var(--c-da_lap)' };

  // ------------------------------------------------------------------ tiện ích
  function h(tag, tt, con) {
    const el = document.createElement(tag);
    if (tt) Object.keys(tt).forEach((k) => {
      const v = tt[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    [].concat(con || []).forEach((c) => { if (c !== null && c !== undefined && c !== false) el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c); });
    return el;
  }
  const tien = (n) => (n === null || n === undefined ? '—' : Math.round(n).toLocaleString('vi-VN'));
  const soVN = (n, d) => (n === null || n === undefined ? '—' : Number(n).toLocaleString('vi-VN', { maximumFractionDigits: d === undefined ? 2 : d }));
  const ngay = (s) => (s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '');
  const gio = (iso) => { const d = new Date(iso); return d.toLocaleDateString('vi-VN') + ' ' + d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }); };
  const co = (v) => !!S.nguoi && S.nguoi.vai.some((x) => [].concat(v).indexOf(x) >= 0);
  function bao(chu, loi) {
    const b = h('div', { class: 'bao' + (loi ? ' loi' : ''), text: chu });
    document.body.appendChild(b);
    setTimeout(() => b.remove(), loi ? 5000 : 2600);
  }
  async function goi(duong, than) {
    const r = await fetch(duong, than === undefined ? { credentials: 'same-origin' } : { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-MN': '1' }, body: JSON.stringify(than) });
    let j = null; try { j = await r.json(); } catch (e) { j = null; }
    if (r.status === 401 && duong.indexOf('/api/w/') === 0) { S.nguoi = null; veVao(); throw new Error((j && j.loi) || 'Hết phiên'); }
    if (!r.ok || !j || !j.ok) throw new Error((j && j.loi) || 'Lỗi máy chủ (' + r.status + ')');
    return j;
  }
  function hoi(tieu_de, noi, nut, can_nhap) {
    return new Promise((xong) => {
      const o = can_nhap ? h('textarea', { rows: '3', placeholder: can_nhap }) : null;
      const dong = (v) => { p.remove(); xong(v); };
      const p = h('div', { class: 'phu', onclick: (e) => { if (e.target === p) dong(null); } }, [h('div', { class: 'hop' }, [
        h('h3', { text: tieu_de }), noi ? h('div', { class: 'mo', text: noi }) : null, o,
        h('div', { class: 'nuts' }, [h('button', { class: 'nut', text: 'Thôi', onclick: () => dong(null) }), h('button', { class: 'nut chinh', text: nut || 'Đồng ý', onclick: () => { if (o && !o.value.trim()) { o.focus(); return; } dong(o ? o.value.trim() : true); } })]),
      ])]);
      document.body.appendChild(p);
      if (o) o.focus();
    });
  }
  const thanhTD = (td, tong) => h('div', { class: 'thanh-td', title: S.buoc.map((b) => b.ten + ': ' + (td[b.ma] || 0)).join(' · ') }, S.buoc.filter((b) => td[b.ma]).map((b) => h('i', { style: 'width:' + ((td[b.ma] / Math.max(1, tong)) * 100) + '%;background:' + MAU[b.ma] })));
  const chuTD = () => h('div', { class: 'chu-td' }, S.buoc.map((b) => h('span', { style: '--m:' + MAU[b.ma], text: b.ten })));
  const ttDon = (t) => h('span', { class: 'tt ' + t.trang_thai, text: t.ten_trang_thai });

  // ------------------------------------------------------------------ tiền cả công trình (chỉ Chủ)
  /** than() → {ma} hoặc {bo}; trả { el, tai }. Sửa giá xong là lưu và tính lại ngay. */
  function khoiTien(than) {
    const el = h('div', { class: 'bang-tien' });
    let lan = 0, khung_dong = '', dong = {}, cuoi = null;
    const cham = (n) => (n ? tien(n) : '');
    async function tai(gia) {
      const t = ++lan, g = than();
      if (g.bo && !g.bo.length) { el.textContent = ''; khung_dong = ''; return; }
      try { const r = await goi('/api/w/tien', gia ? Object.assign({ gia: gia }, g) : g); if (t === lan) ve_(r); }
      catch (e) { if (gia) { bao(e.message, true); if (cuoi && t === lan) ve_(cuoi); } else if (t === lan) { khung_dong = ''; el.textContent = ''; el.appendChild(h('div', { class: 'mo nho', text: e.message })); } }
    }
    /** Ô giá: gõ 123000 hay 123.000 đều được; gõ kiểu khác thì báo và trả lại giá cũ */
    function oGia(ten, dvt, gui) {
      const o = h('input', { type: 'text', inputmode: 'numeric', name: ten, placeholder: 'giá', autocomplete: 'off', 'aria-label': 'Giá ' + dvt });
      const luu = () => {
        const s = o.value.trim();
        if (s === (o.cu || '')) return;
        if (s && !/^(\d+|\d{1,3}([.,\s]\d{3})+)$/.test(s)) { bao('Gõ giá bằng số, ví dụ 123000', true); o.value = o.cu || ''; return; }
        tai(gui(s ? Number(s.replace(/\D/g, '')) : ''));
      };
      o.addEventListener('change', luu);
      o.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); o.blur(); } });
      return { o: o, el: h('label', { class: 'bt-gia' }, [o, h('span', { text: dvt })]) };
    }
    function ve_(r) {
      cuoi = r;
      const ds = [{ k: 'nhom', ten: 'Nhôm', phu: soVN(r.nhom.kg_mua, 1) + ' kg · ' + r.nhom.cay + ' cây', gia: r.nhom.gia, tien: r.nhom.tien }]
        .concat(r.kinh.map((k) => ({ k: 'kinh:' + k.khoa, ten: k.ten, phu: k.tam + ' tấm · ' + soVN(k.m2) + ' m²', gia: k.gia, tien: k.tien, khoa: k.khoa })))
        .concat(r.pk ? [{ k: 'pk', ten: 'Phụ kiện ' + r.pk.hang, phu: r.pk.so_ma + ' mã', tien: r.pk.tien }] : []);
      const khung_moi = ds.map((x) => x.k).join('|');
      if (khung_moi !== khung_dong) { // chỉ dựng lại khi đổi số dòng, để không mất con trỏ đang gõ
        khung_dong = khung_moi; dong = {}; el.textContent = '';
        ds.forEach((x) => {
          const g = x.k === 'nhom' ? oGia('gia_nhom', 'đ/kg', (v) => ({ nhom: v })) : x.khoa ? oGia('gia_kinh', 'đ/m²', (v) => ({ kinh: { [x.khoa]: v } })) : null;
          const d = dong[x.k] = { o: g && g.o, ten: h('div', { class: 'dam' }), phu: h('div', { class: 'mo nho' }), tien: h('b', { class: 'bt-tien' }) };
          el.appendChild(h('div', { class: 'bt-dong' }, [h('div', { class: 'bt-ten' }, [d.ten, d.phu]), g ? g.el : h('span'), d.tien]));
        });
        dong.tong = h('b'); dong.nhan = h('span'); dong.thieu = h('div', { class: 'cam nho' }); dong.ma = h('tbody');
        el.appendChild(h('div', { class: 'bt-tong' }, [dong.nhan, dong.tong]));
        el.appendChild(dong.thieu);
        el.appendChild(h('details', { class: 'bt-ma' }, [h('summary', { text: 'Xem từng mã nhôm' }), h('div', { class: 'bang-cuon' }, [h('table', null, [h('thead', null, [h('tr', null, ['Mã', 'Cây', 'Kg', 'Thành tiền'].map((c, i) => h('th', { class: i ? 's' : '', text: c })))]), dong.ma])])]));
        if (than().ma) el.appendChild(h('div', { class: 'hang', style: 'margin-top:10px' }, [h('span', { class: 'gian' }), h('a', { class: 'nut', href: '/tai/' + than().ma + '-tien.xlsx', text: 'Tải Excel' })]));
      }
      ds.forEach((x) => { const d = dong[x.k]; d.ten.textContent = x.ten; d.phu.textContent = x.phu; d.tien.textContent = x.tien === null ? '—' : tien(x.tien); if (d.o) { if (document.activeElement !== d.o || d.o.value === (d.o.cu || '')) d.o.value = cham(x.gia); d.o.cu = cham(x.gia); } });
      dong.tong.textContent = tien(r.tong) + ' đ'; dong.nhan.textContent = r.nhan_tong;
      dong.thieu.textContent = ''; r.thieu.forEach((x) => dong.thieu.appendChild(h('div', { text: '⚠ ' + x })));
      dong.ma.textContent = ''; r.nhom.ds.forEach((n) => dong.ma.appendChild(h('tr', null, [h('td', null, [h('div', { class: 'dam', text: n.ma }), h('div', { class: 'mo nho', text: n.ten })]), h('td', { class: 's', text: n.cay }), h('td', { class: 's', text: n.kg_m ? soVN(n.kg, 1) : '—' }), h('td', { class: 's', text: n.tien === null ? '—' : tien(n.tien) })])));
    }
    return { el: el, tai: tai };
  }

  // ------------------------------------------------------------------ đường dẫn
  function di(duong, thay) { if (thay) history.replaceState(null, '', duong); else history.pushState(null, '', duong); ve(); }
  window.addEventListener('popstate', () => ve());
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[data-di]');
    if (a && !e.ctrlKey && !e.metaKey) { e.preventDefault(); di(a.getAttribute('href')); }
  });
  const lien = (duong, chu, lop) => h('a', { href: duong, 'data-di': '1', class: lop, text: chu });

  function moDoiPin() {
    const cu = h('input', { type: 'password', inputmode: 'numeric', placeholder: 'Mã PIN hiện tại' });
    const moi = h('input', { type: 'password', inputmode: 'numeric', placeholder: co('chu') ? 'PIN mới (6–8 chữ số)' : 'PIN mới (4–8 chữ số)' });
    const loi = h('div', { class: 'do nho', style: 'margin-top:6px' });
    const p = h('div', { class: 'phu', onclick: (e) => { if (e.target === p) p.remove(); } }, [h('div', { class: 'hop' }, [
      h('h3', { text: 'Đổi mã PIN cá nhân' }),
      h('label', { class: 'mo nho', text: 'Mã PIN hiện tại' }), cu,
      h('label', { class: 'mo nho', style: 'display:block;margin-top:8px', text: 'Mã PIN mới' }), moi, loi,
      h('div', { class: 'nuts' }, [
        h('button', { class: 'nut', text: 'Thôi', onclick: () => p.remove() }),
        h('button', { class: 'nut chinh', text: 'Đổi PIN', onclick: async () => {
          try { await goi('/api/w/doi-pin', { pin_cu: cu.value, pin_moi: moi.value }); p.remove(); bao('Đã đổi mã PIN'); } catch (e) { loi.textContent = e.message; }
        } }),
      ]),
    ])]);
    document.body.appendChild(p); cu.focus();
  }

  function khung(trang, noi) {
    const muc = [['/', 'Việc', true], ['/don', 'Đơn hàng', true], ['/ve', 'Vẽ', co(['chu', 'kinh_doanh', 'dieu_phoi'])], ['/bao-cao', 'Báo cáo', co(['chu', 'dieu_phoi'])], ['/nguoi', 'Người dùng', co('chu')], ['/cai-dat', 'Cài đặt', co('chu')]].filter((x) => x[2]);
    const dang = (d) => (d === '/' ? location.pathname === '/' : location.pathname.indexOf(d) === 0);
    app.textContent = '';
    app.appendChild(h('header', { class: 'dau' }, [
      h('a', { class: 'logo', href: '/', 'data-di': '1' }, ['MỘT NHÀ ', h('span', { text: '· Xưởng nhôm' })]),
      h('nav', null, muc.map((m) => lien(m[0], m[1], dang(m[0]) ? 'chon' : ''))),
      h('div', { class: 'toi' }, [
        h('span', { text: S.nguoi.ten }),
        h('button', { text: 'Đổi PIN', onclick: () => moDoiPin() }),
        h('button', { text: 'Thoát', onclick: async () => { await goi('/api/dang-xuat', {}).catch(() => {}); S.nguoi = null; veVao(); } }),
      ]),
    ]));
    const m = h('main', null, [noi]);
    app.appendChild(m);
    app.appendChild(h('nav', { class: 'chan-nav' }, muc.slice(0, 4).map((x) => lien(x[0], x[1], dang(x[0]) ? 'chon' : ''))));
    document.title = trang + ' · Xưởng nhôm';
    return m;
  }

  // ------------------------------------------------------------------ đăng nhập / cài đặt đầu
  function veVao(lan_dau) {
    app.textContent = '';
    const sdt = h('input', { type: 'tel', inputmode: 'numeric', autocomplete: 'username', placeholder: '09xx xxx xxx' });
    const pin = h('input', { type: 'password', inputmode: 'numeric', autocomplete: lan_dau ? 'new-password' : 'current-password', placeholder: lan_dau ? '6–8 số' : '4–8 số' });
    const loi = h('div', { class: 'do nho', style: 'margin-top:10px' });
    const ten = lan_dau ? h('input', { type: 'text', placeholder: 'Họ tên' }) : null;
    // link mở một lần (#mo=…): Chủ không phải gõ KHOA; mã nằm sau dấu # nên không đi vào nhật ký máy chủ
    const mo = (String(location.hash).match(/^#mo=([\w-]{20,})$/) || [])[1] || '';
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    const khoa = lan_dau && !mo ? h('input', { type: 'password', placeholder: 'KHOA hoặc dán link mở một lần' }) : null;
    // mở link khi trang đã mở sẵn: chỉ đổi #, trang không tải lại → vẽ lại để ẩn ô KHOA
    if (lan_dau) window.onhashchange = () => { if (/^#mo=/.test(location.hash)) veVao(true); };
    const lam = async (e) => {
      e.preventDefault(); loi.textContent = '';
      // ô KHOA nhận cả KHOA, mã một lần, hoặc nguyên link …/#mo=<mã>
      const k = khoa ? ((khoa.value.trim().match(/#mo=([\w-]{20,})/) || [])[1] || khoa.value.trim()) : mo;
      try {
        const r = lan_dau ? await goi('/api/cai-dat-dau', { khoa: k, ten: ten.value, sdt: sdt.value, pin: pin.value }) : await goi('/api/dang-nhap', { sdt: sdt.value, pin: pin.value });
        S.nguoi = r.nguoi; await napToi(); ve();
      } catch (x) { loi.textContent = x.message; }
    };
    app.appendChild(h('div', { class: 'vao' }, [h('form', { class: 'the', onsubmit: lam }, [
      h('h1', { text: 'Xưởng nhôm · Một Nhà' }),
      lan_dau ? h('div', { class: 'mo nho', text: mo ? 'Lần đầu: tạo tài khoản Chủ. PIN 6–8 số.' : 'Lần đầu: tạo tài khoản Chủ. Cần KHOA của máy chủ.' }) : null,
      khoa ? h('label', { text: 'Khoá máy chủ' }) : null, khoa,
      lan_dau ? h('label', { text: 'Họ tên' }) : null, ten,
      h('label', { text: 'Số điện thoại' }), sdt, h('label', { text: 'Mã PIN' }), pin, loi,
      h('button', { class: 'nut chinh to', type: 'submit', text: lan_dau ? 'Tạo tài khoản Chủ' : 'Đăng nhập' }),
    ])]));
    (khoa || ten || sdt).focus();
  }
  async function napToi() { const r = await goi('/api/w/toi'); S.nguoi = r.nguoi; S.vai = r.vai; S.buoc = r.buoc; S.cai_dat = r.cai_dat; S.ban = r.phien_ban; }

  // ------------------------------------------------------------------ bảng việc
  async function veViec() {
    const noi = h('div', null, [h('div', { class: 'hang' }, [h('h1', { class: 'gian', text: 'Chào ' + S.nguoi.ten }), h('button', { class: 'nut nho', text: '↻ Làm mới', onclick: () => veViec() })])]);
    const quan_ly = co(['chu', 'dieu_phoi', 'kinh_doanh']);
    const m = khung('Việc', noi);
    let r;
    try { r = await goi('/api/w/bang-viec'); } catch (e) { noi.appendChild(h('div', { class: 'the do', text: e.message })); return; }
    const o = (duong, so, chu, canh) => h('a', { href: duong, 'data-di': '1', class: canh && so ? 'canh' : '' }, [h('b', { text: String(so) }), h('span', { text: chu })]);
    const o_so = h('div', { class: 'o-so' }, [
      o('/don?tt=cho_duyet', r.dem.cho_duyet, 'Chờ duyệt', true), o('/don?tt=san_xuat', r.dem.san_xuat, 'Đang sản xuất'), o('/don?tt=tre', r.dem.tre, 'Trễ hẹn', true),
      o('/don?tt=san_xuat', r.dem.canh_bao, 'Cảnh báo thiết kế đổi', true), o('/don?tt=san_xuat', r.dem.cho_may, 'Đơn chờ máy cắt lấy'),
    ]);
    if (quan_ly) noi.appendChild(o_so);
    noi.appendChild(h('h2', { text: 'Việc của tôi' + (r.viec.length ? ' (' + r.viec.length + ' bộ)' : '') }));
    if (!r.viec.length) noi.appendChild(h('div', { class: 'the mo', text: co(['chu', 'dieu_phoi', 'kinh_doanh', 'kho']) ? 'Không có bộ nào chờ vai trò của anh/chị. Xem tiến độ ở Đơn hàng.' : 'Chưa có việc — khi bộ cửa tới bước của tổ mình sẽ hiện ở đây.' }));
    r.viec.forEach((v) => {
      noi.appendChild(h('div', { class: 'viec' }, [
        h('div', { class: 'ky', text: v.ky_hieu || '—' }),
        h('div', { class: 'noi' }, [h('div', null, [lien('/don/' + v.ma, v.ten), h('span', { class: 'mo', text: ' · ' + v.so_luong + ' bộ' })]), h('div', { class: 'mo nho', text: v.mo_ta }), v.ngay_hen ? h('div', { class: 'nho', text: 'Hẹn ' + ngay(v.ngay_hen) }) : null, v.loi_kcs ? h('div', { class: 'loi-kcs', text: 'KCS: ' + v.loi_kcs }) : null]),
        h('span', { class: 'tt b-' + v.tt, text: v.ten_tt }),
        h('div', { class: 'hang' }, v.nut.map((n) => h('button', { class: 'nut to ' + (n.ly_do ? 'nguy' : 'xanh'), text: n.ten, onclick: () => buocBo(v.ma, [v.bo_id], n).then((ok) => { if (ok) veViec(); }) }))),
      ]));
    });
    if (co(['kho', 'dieu_phoi', 'chu']) && r.viec_kho && r.viec_kho.length) {
      noi.appendChild(h('h2', { text: 'Việc kho · Kính & Phụ kiện (' + r.viec_kho.length + ' đơn)' }));
      r.viec_kho.forEach((vk) => {
        const chi_tiet = [
          vk.kinh_chua_dat ? vk.kinh_chua_dat + ' tấm kính chưa đặt' : '',
          vk.kinh_dang_ve ? vk.kinh_dang_ve + ' tấm kính đang chờ về' : '',
          vk.pk_chua ? vk.pk_chua + ' mã phụ kiện chưa soạn' + (vk.pk_thieu ? ' (' + vk.pk_thieu + ' thiếu)' : '') : '',
        ].filter(Boolean).join(' · ');
        noi.appendChild(h('div', { class: 'viec' }, [
          h('div', { class: 'ky', text: vk.ma }),
          h('div', { class: 'noi' }, [h('div', null, [lien('/don/' + vk.ma, vk.ten), vk.ngay_hen ? h('span', { class: 'mo nho', text: ' · Hẹn ' + ngay(vk.ngay_hen) }) : null]), h('div', { class: 'mo nho', text: chi_tiet })]),
          h('div', { class: 'hang' }, [
            (vk.kinh_chua_dat || vk.kinh_dang_ve) ? lien('/don/' + vk.ma + '?tab=kinh', 'Kính', 'nut nho') : null,
            vk.pk_chua ? lien('/don/' + vk.ma + '?tab=pk', 'Phụ kiện', 'nut nho') : null,
          ]),
        ]));
      });
    }
    const bangNho = (tieu_de, ds) => {
      if (!ds.length) return;
      noi.appendChild(h('h2', { text: tieu_de }));
      noi.appendChild(bangDon(ds));
    };
    if (!quan_ly) return m;
    bangNho('Chờ duyệt', r.cho_duyet);
    bangNho('Trễ hẹn', r.tre);
    bangNho('Có cảnh báo', r.canh_bao);
    bangNho('Hẹn trong 7 ngày', r.hen_tuan);
    return m;
  }
  async function buocBo(ma, ids, n) {
    let ly_do = '';
    if (n.ly_do) { ly_do = await hoi(n.ten, 'Ghi lỗi để tổ lắp ráp sửa.', 'Gửi lại tổ lắp ráp', 'Lỗi gì?'); if (!ly_do) return false; }
    try { await goi('/api/w/don/' + ma + '/bo', { ids: ids, toi: n.toi, ly_do: ly_do }); bao('Đã chuyển: ' + n.ten); return true; } catch (e) { bao(e.message, true); return false; }
  }

  // ------------------------------------------------------------------ danh sách đơn
  function bangDon(ds) {
    const xg = co('chu');
    return h('div', { class: 'bang-cuon' }, [h('table', null, [
      h('thead', null, [h('tr', null, [h('th', { text: 'Đơn' }), h('th', { class: 'an-dt', text: 'Khách / công trình' }), h('th', { text: 'Hẹn' }), h('th', { text: 'Tiến độ' }), h('th', { class: 's an-dt', text: 'Bộ · m²' }), xg ? h('th', { class: 's an-dt', text: 'Doanh thu · lãi' }) : null, h('th', { text: 'Trạng thái' })])]),
      h('tbody', null, ds.map((d) => h('tr', { class: 'dong-don', onclick: () => di('/don/' + d.ma) }, [
        h('td', null, [h('div', { class: 'dam', text: d.ten }), h('div', { class: 'mo nho', text: d.ma + (d.phien_ban > 1 ? ' · bản ' + d.phien_ban : '') + (d.canh_bao ? ' · ⚠ ' + d.canh_bao : '') })]),
        h('td', { class: 'an-dt' }, [h('div', { text: d.khach || '' }), h('div', { class: 'mo nho', text: d.cong_trinh || '' })]),
        h('td', null, d.ngay_hen ? h('span', { class: d.tre ? 'tt tre' : '', text: ngay(d.ngay_hen) }) : h('span', { class: 'mo', text: '—' })),
        h('td', null, [thanhTD(d.tien_do, d.so_bo), h('div', { class: 'mo nho', text: (d.tien_do.da_lap || 0) + '/' + d.so_bo + ' đã lắp · máy: ' + ({ cho: 'chờ lấy', da_lay: 'đã lấy', xong: 'cắt xong' }[d.cat.tt]) })]),
        h('td', { class: 's an-dt', text: d.so_bo + ' · ' + soVN(d.m2) }),
        xg ? h('td', { class: 's an-dt' }, d.gia ? [h('div', { text: tien(d.gia.tong) }), h('div', { class: 'nho ' + (d.gia.lai < 0 ? 'do' : 'la'), text: d.gia.lai === null ? 'chưa đủ giá vốn' : 'lãi ' + tien(d.gia.lai) })] : h('span', { class: 'mo', text: '—' })) : null,
        h('td', null, [ttDon(d)]),
      ]))),
    ])]);
  }
  async function veDsDon() {
    const q = new URLSearchParams(location.search);
    const tt = q.get('tt') || '';
    const tim = h('input', { type: 'search', placeholder: 'Tìm mã, tên đơn, khách, công trình…', value: q.get('q') || '' });
    const vung = h('div', null, [h('div', { class: 'tai', text: 'Đang tải…' })]);
    const loc = [['', 'Đang chạy'], ['cho_duyet', 'Chờ duyệt'], ['san_xuat', 'Đang sản xuất'], ['tre', 'Trễ hẹn'], ['xong', 'Hoàn thành'], ['huy', 'Huỷ']];
    const noi = h('div', null, [h('h1', { text: 'Đơn hàng' }), h('div', { class: 'loc' }, loc.map((l) => h('button', { class: l[0] === tt ? 'chon' : '', text: l[1], onclick: () => di('/don' + (l[0] ? '?tt=' + l[0] : ''), true) }))), h('div', { style: 'margin-bottom:12px' }, [tim]), vung]);
    khung('Đơn hàng', noi);
    const tai = async () => {
      try {
        const r = await goi('/api/w/don?tt=' + encodeURIComponent(tt) + '&q=' + encodeURIComponent(tim.value));
        vung.textContent = '';
        if (!r.don.length) { vung.appendChild(h('div', { class: 'the mo', text: 'Không có đơn nào. Vẽ ở mục "Vẽ" rồi bấm "Gửi xưởng" — hoặc gửi từ tiện ích trong WindoorCraft.' })); return; }
        vung.appendChild(bangDon(r.don)); vung.appendChild(chuTD());
      } catch (e) { vung.textContent = e.message; }
    };
    let hen = null;
    tim.addEventListener('input', () => { clearTimeout(hen); hen = setTimeout(tai, 250); });
    tai();
  }

  // ------------------------------------------------------------------ chi tiết đơn
  async function veDon(ma, tab) {
    const noi = h('div', null, [h('div', { class: 'tai', text: 'Đang tải…' })]);
    khung(ma, noi);
    let d;
    try { d = await goi('/api/w/don/' + ma); } catch (e) { noi.textContent = e.message; return; }
    const ve_lai = (moi, t) => { d = moi; dung(t || tab_dang); };
    const qs = new URLSearchParams(location.search);
    const tab_url = qs.get('tab');
    const bo_url = qs.get('bo') || '';
    let tab_dang = tab || (['bo', 'cat', 'kinh', 'pk', 'tien', 'ls'].indexOf(tab_url) >= 0 ? tab_url : 'bo');
    let loc_buoc = '';
    const lam = async (viec, than, t) => { try { ve_lai(await goi('/api/w/don/' + ma + '/' + viec, than || {}), t); return true; } catch (e) { bao(e.message, true); return false; } };
    function moThuChi() {
      const tc = d.thu_chi || { da_thu: 0, chi_phu: 0, ghi_chu: '' };
      const o_thu = h('input', { type: 'number', min: '0', step: '100000', value: String(tc.da_thu || 0) });
      const o_chi = co(['chu', 'dieu_phoi']) ? h('input', { type: 'number', min: '0', step: '50000', value: String(tc.chi_phu || 0) }) : null;
      const o_gc = h('input', { type: 'text', placeholder: 'VD: Đã cọc đợt 1 ngày 10/10…', value: tc.ghi_chu || '' });
      const p = h('div', { class: 'phu', onclick: (e) => { if (e.target === p) p.remove(); } }, [h('div', { class: 'hop' }, [
        h('h3', { text: 'Cập nhật Thanh toán · Chi phí' }),
        h('label', { class: 'mo nho', text: 'Đã thu khách (đ)' }), o_thu,
        o_chi ? h('label', { class: 'mo nho', style: 'display:block;margin-top:8px', text: 'Chi phí phụ: lắp đặt, vận chuyển… (đ)' }) : null, o_chi,
        h('label', { class: 'mo nho', style: 'display:block;margin-top:8px', text: 'Ghi chú thanh toán' }), o_gc,
        h('div', { class: 'nuts' }, [
          h('button', { class: 'nut', text: 'Thôi', onclick: () => p.remove() }),
          h('button', { class: 'nut chinh', text: 'Lưu', onclick: async () => {
            const ok = await lam('thu-chi', { da_thu: Number(o_thu.value) || 0, chi_phu: o_chi ? Number(o_chi.value) || 0 : undefined, ghi_chu: o_gc.value });
            if (ok) { p.remove(); bao('Đã cập nhật thanh toán'); }
          } }),
        ]),
      ])]);
      document.body.appendChild(p); o_thu.focus();
    }
    function dung(t) {
      tab_dang = t;
      noi.textContent = '';
      const nut = [];
      if (d.quyen.duyet) nut.push(h('button', { class: 'nut chinh', text: 'Duyệt vào sản xuất', onclick: () => lam('duyet').then((ok) => ok && bao('Đã duyệt — máy cắt nhận được đơn')) }));
      if (d.ma_hd) nut.push(h('a', { class: 'nut', href: 'https://ln.windoorcraft.com/draw?contract_id=' + encodeURIComponent(d.ma_hd), target: '_blank', rel: 'noopener', text: 'Mở đơn gốc WindoorCraft' }));
      nut.push(h('a', { class: 'nut', href: '/ban-ve/' + d.ma, target: '_blank', text: 'Bản vẽ SX' }));
      nut.push(h('a', { class: 'nut', href: '/tem/' + d.ma, target: '_blank', text: 'In tem nhãn' }));
      nut.push(h('a', { class: 'nut', href: '/phieu-giao/' + d.ma, target: '_blank', text: 'Phiếu bàn giao' }));
      if (d.quyen.huy) nut.push(h('button', { class: 'nut nguy', text: 'Huỷ đơn', onclick: async () => { const l = await hoi('Huỷ đơn ' + d.ma + '?', 'Đơn huỷ không hiện ở máy cắt nữa. Mở lại được.', 'Huỷ đơn', 'Lý do huỷ'); if (l) lam('huy', { ly_do: l }); } }));
      if (d.quyen.mo_lai) nut.push(h('button', { class: 'nut', text: 'Mở lại đơn', onclick: () => lam('mo-lai') }));
      noi.appendChild(h('div', { class: 'the-dau' }, [
        h('div', { class: 'gian' }, [h('div', { class: 'mo nho' }, [lien('/don', '← Đơn hàng'), ' · ' + d.ma + (d.ma_hd ? ' · HĐ WindoorCraft ' + d.ma_hd : '') + ' · nhận ' + gio(d.luc) + (d.phien_ban > 1 ? ' · phiên bản ' + d.phien_ban : '')]), h('h1', { text: d.ten }), h('div', { class: 'hang', style: 'margin-top:6px' }, [ttDon(d), d.tre ? h('span', { class: 'tt tre', text: 'Trễ hẹn' }) : null, h('span', { class: 'mo nho', text: d.so_bo + ' bộ · ' + soVN(d.m2) + ' m² · ' + d.so_dong + ' dòng cắt · ' + d.so_cay + ' cây' })])]),
        h('div', { class: 'hang' }, nut),
      ]));
      if (d.gia) {
        noi.appendChild(h('div', { class: 'the hang' }, [
          h('span', null, ['Doanh thu ', h('b', { text: tien(d.gia.tong) + ' đ' })]),
          h('span', null, ['Đã thu ', h('b', { class: 'la', text: tien(d.gia.da_thu || 0) + ' đ' })]),
          h('span', null, ['Còn nợ ', h('b', { class: (d.gia.con_no || 0) > 0 ? 'do' : '', text: tien(d.gia.con_no || 0) + ' đ' })]),
          h('span', null, ['Giá vốn ', h('b', { text: d.gia.von === null ? '—' : tien(d.gia.von) + ' đ' })]),
          d.gia.chi_phu ? h('span', null, ['Chi phí phụ ', h('b', { text: tien(d.gia.chi_phu) + ' đ' })]) : null,
          h('span', null, ['Lãi ', h('b', { class: d.gia.lai < 0 ? 'do' : 'la', text: d.gia.lai === null ? '—' : tien(d.gia.lai_rong !== undefined && d.gia.chi_phu ? d.gia.lai_rong : d.gia.lai) + ' đ' + (d.gia.tong ? ' (' + soVN(((d.gia.lai_rong !== undefined && d.gia.chi_phu ? d.gia.lai_rong : d.gia.lai) / d.gia.tong) * 100, 1) + '%)' : '') })]),
          d.thu_chi && d.thu_chi.ghi_chu ? h('span', { class: 'mo nho', text: '· ' + d.thu_chi.ghi_chu }) : null,
          d.gia.du ? null : h('span', { class: 'mo nho', text: 'Một số bộ chưa có giá (gửi từ máy nhân viên).' }),
          h('span', { class: 'gian' }),
          d.quyen.thu_chi ? h('button', { class: 'nut nho', text: 'Thu / Chi', onclick: () => moThuChi() }) : null,
        ]));
      } else if (d.thu_chi && d.quyen.thu_chi) {
        noi.appendChild(h('div', { class: 'the hang' }, [
          h('span', null, ['Đã thu khách: ', h('b', { class: 'la', text: tien(d.thu_chi.da_thu || 0) + ' đ' })]),
          d.thu_chi.ghi_chu ? h('span', { class: 'mo nho', text: '· ' + d.thu_chi.ghi_chu }) : null,
          h('span', { class: 'gian' }),
          h('button', { class: 'nut nho', text: 'Cập nhật thanh toán', onclick: () => moThuChi() }),
        ]));
      }
      const cb = d.canh_bao_ds.filter((c) => !c.xong);
      if (cb.length) noi.appendChild(h('div', { class: 'canh-bao' }, [h('b', { text: '⚠ Thiết kế thay đổi sau khi đã sản xuất' })].concat(cb.map((c) => h('div', null, [h('span', { class: 'gian', text: c.noi_dung }), d.quyen.quan_ly ? h('button', { class: 'nut nho', text: 'Đã xử lý', onclick: () => lam('canh-bao', { i: c.i }) }) : null])))));
      // thông tin
      const tt = h('div', { class: 'the' });
      const o = {};
      const truong = (k, nhan, kieu) => { o[k] = h('input', { type: kieu || 'text', value: d[k] || '', disabled: !d.quyen.sua }); return h('div', null, [h('label', { text: nhan }), o[k]]); };
      const pt = h('select', { disabled: !d.quyen.sua }, [h('option', { value: '', text: '— chưa giao —' })]);
      goi('/api/w/nguoi-gon').then((r) => { r.nguoi.forEach((n) => pt.appendChild(h('option', { value: n.id, text: n.ten }))); pt.value = d.phu_trach || ''; }).catch(() => {});
      o.ghi_chu = h('input', { type: 'text', value: d.ghi_chu || '', disabled: !d.quyen.sua });
      tt.appendChild(h('div', { class: 'luoi2' }, [truong('ngay_hen', 'Ngày hẹn giao', 'date'), truong('khach', 'Khách hàng'), truong('cong_trinh', 'Công trình'), h('div', null, [h('label', { text: 'Người phụ trách' }), pt]), h('div', { style: 'grid-column:1/-1' }, [h('label', { text: 'Ghi chú' }), o.ghi_chu])]));
      if (d.quyen.sua) tt.appendChild(h('div', { class: 'hang', style: 'margin-top:10px' }, [h('span', { class: 'gian' }), h('button', { class: 'nut chinh', text: 'Lưu thông tin', onclick: () => lam('thong-tin', { ngay_hen: o.ngay_hen.value, khach: o.khach.value, cong_trinh: o.cong_trinh.value, ghi_chu: o.ghi_chu.value, phu_trach: pt.value }).then((ok) => ok && bao('Đã lưu')) })]));
      noi.appendChild(tt);
      // tiến độ
      noi.appendChild(h('div', { class: 'the' }, [h('div', { class: 'hang' }, [h('b', { text: 'Tiến độ' }), h('span', { class: 'mo nho', text: (d.tien_do.da_lap || 0) + '/' + d.so_bo + ' bộ đã lắp' })]), h('div', { style: 'margin:8px 0 2px' }, [thanhTD(d.tien_do, d.so_bo)]), h('div', { class: 'chu-td' }, S.buoc.map((b) => h('span', { style: '--m:' + MAU[b.ma], text: b.ten + ' ' + (d.tien_do[b.ma] || 0) })))]));
      // thẻ
      const pk_ds = d.pk || [];
      const TAB = [['bo', 'Bộ cửa (' + d.bo.length + ')'], ['cat', 'Cắt nhôm'], ['kinh', 'Kính (' + d.kinh.length + ')'], ['pk', 'Phụ kiện (' + pk_ds.length + ')'], ['ls', 'Lịch sử']];
      if (co('chu')) TAB.splice(4, 0, ['tien', 'Tiền']);
      noi.appendChild(h('div', { class: 'the-tab' }, TAB.map((x) => h('button', { class: x[0] === t ? 'chon' : '', text: x[1], onclick: () => dung(x[0]) }))));
      noi.appendChild(({ bo: tabBo, cat: tabCat, kinh: tabKinh, pk: tabPk, tien: tabTien, ls: tabLs }[t] || tabBo)());
      if (t === 'bo' && bo_url) {
        const el = noi.querySelector('[data-id-bo="' + bo_url.replace(/"/g, '') + '"]');
        if (el && el.scrollIntoView) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
      }
    }
    function tabBo() {
      const vung = h('div');
      const chon = new Set();
      if (d.bo.length > 3) {
        const nut_loc = [['', 'Tất cả (' + d.bo.length + ')']].concat(S.buoc.map((b) => [b.ma, b.ten + ' (' + d.bo.filter((x) => x.tt === b.ma).length + ')']));
        vung.appendChild(h('div', { class: 'loc' }, nut_loc.map((l) => h('button', { class: l[0] === loc_buoc ? 'chon' : '', text: l[1], onclick: () => { loc_buoc = l[0]; dung('bo'); } }))));
      }
      if (d.quyen.quan_ly && d.trang_thai === 'san_xuat') {
        const sel = h('select', { style: 'width:auto' }, S.buoc.map((b) => h('option', { value: b.ma, text: b.ten })));
        vung.appendChild(h('div', { class: 'the hang' }, [h('span', { class: 'mo nho', text: 'Điều phối: chọn bộ rồi chuyển hàng loạt sang' }), sel, h('button', { class: 'nut', text: 'Chuyển', onclick: async () => { if (!chon.size) { bao('Chưa chọn bộ nào', true); return; } await lam('bo', { ids: Array.from(chon), toi: sel.value, ly_do: sel.value === 'lap_rap' ? 'Điều phối chuyển lại' : '' }); } }), h('button', { class: 'nut nho', text: 'Chọn tất cả', onclick: () => { vung.querySelectorAll('input[data-bo]').forEach((c) => { c.checked = true; chon.add(c.getAttribute('data-bo')); }); } })]));
      }
      const ds_hien = loc_buoc ? d.bo.filter((b) => b.tt === loc_buoc) : d.bo;
      vung.appendChild(h('div', { class: 'ds-bo' }, ds_hien.map((b) => h('div', { class: 'bo' + (b.doi ? ' doi' : '') + (bo_url === b.id ? ' chon-bo' : ''), 'data-id-bo': b.id }, [
        h('div', { class: 'hang' }, [d.quyen.quan_ly && d.trang_thai === 'san_xuat' ? h('input', { type: 'checkbox', 'data-bo': b.id, style: 'width:auto;min-height:0', onchange: (e) => { if (e.target.checked) chon.add(b.id); else chon.delete(b.id); } }) : null, h('span', { class: 'ky', text: b.ky_hieu || '—' }), h('span', { class: 'mo', text: '× ' + b.so_luong }), h('span', { class: 'gian' }), h('span', { class: 'tt b-' + b.tt, text: b.ten_tt })]),
        h('div', { class: 'hinh' }, [/^<svg[\s>]/.test(b.svg || '') ? h('img', { alt: 'Hình bộ ' + (b.ky_hieu || ''), src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(b.svg.indexOf('xmlns=') < 0 ? b.svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"') : b.svg) }) : h('span', { class: 'mo nho', text: 'chưa có hình' })]),
        h('div', null, [h('div', { class: 'dam', text: b.mo_ta }), h('div', { class: 'mo nho', text: soVN(b.rong, 1) + ' × ' + soVN(b.cao, 1) + ' mm · ' + b.he_nhom + (b.kinh ? ' · ' + b.kinh : '') }), b.vi_tri ? h('div', { class: 'nho', text: 'Vị trí: ' + b.vi_tri }) : null, b.ghi_chu ? h('div', { class: 'nho', text: 'Ghi chú: ' + b.ghi_chu }) : null, b.gia ? h('div', { class: 'nho', text: 'Giá ' + tien(b.gia.tong) + (b.gia.von !== null ? ' · lãi ' + tien(b.gia.tong - b.gia.von) : '') }) : null]),
        b.doi ? h('div', { class: 'nho', style: 'color:var(--cam)', text: 'Mới / đổi ở phiên bản ' + d.phien_ban }) : null,
        b.loi_kcs ? h('div', { class: 'loi-kcs', text: 'KCS: ' + b.loi_kcs }) : null,
        h('div', { class: 'nuts' }, b.nut.map((n) => h('button', { class: 'nut ' + (n.ly_do ? 'nguy' : 'xanh'), text: n.ten, onclick: async () => { if (await buocBo(d.ma, [b.id], n)) ve_lai(await goi('/api/w/don/' + d.ma), 'bo'); } })).concat([
          h('a', { class: 'nut nho', href: '/ban-ve/' + d.ma + '?bo=' + encodeURIComponent(b.id), target: '_blank', text: 'Bản vẽ' }),
          h('a', { class: 'nut nho', href: '/tem/' + d.ma + '?bo=' + encodeURIComponent(b.id), target: '_blank', text: 'Tem' }),
        ])),
      ]))));
      return vung;
    }
    function tabCat() {
      const vung = h('div');
      const tt_may = { cho: 'Chờ máy cắt lấy file', da_lay: 'Máy cắt đã lấy file', xong: 'Đã cắt xong' }[d.cat.tt];
      const quyen = co(['chu', 'dieu_phoi', 'to_cat']);
      const co_du = d.cay.filter((c) => c.du >= 600 && !c.qua_dai).length;
      const so_dx = d.cay.filter((c) => c.de_xe).length;
      vung.appendChild(h('div', { class: 'the hang' }, [h('b', { text: tt_may }), h('span', { class: 'mo nho', text: gio(d.cat.luc) }), h('span', { class: 'gian' }),
        h('a', { class: 'nut', href: '/tai/' + d.ma + '.xlsx', text: 'Tải Excel' }), h('a', { class: 'nut', href: '/tai/' + d.ma + '.csv', text: 'Tải CSV' }),
        quyen && d.trang_thai === 'san_xuat' ? h('button', { class: 'nut nho', title: 'Tìm thanh nhôm dư (đề-xê) trong kho khớp mã & màu để cắt trước khi lấy cây nguyên 5.8m', text: 'Tận dụng kho đề-xê', onclick: () => lam('ap-de-xe', {}, 'cat').then((ok) => ok && bao('Đã áp dụng nhôm đề-xê từ kho')) }) : null,
        quyen && co_du ? h('button', { class: 'nut nho', title: 'Lưu ' + co_du + ' đoạn dư ≥ 600 mm của đơn này vào kho đề-xê cho đơn sau dùng', text: '+ Cất ' + co_du + ' đoạn dư ≥600mm', onclick: () => lam('luu-de-xe', {}, 'cat').then((ok) => ok && bao('Đã cất ' + co_du + ' đoạn nhôm dư vào kho đề-xê')) }) : null,
        quyen && d.trang_thai === 'san_xuat' && d.cat.tt !== 'xong' ? h('button', { class: 'nut xanh', text: 'Đánh dấu cắt xong', onclick: async () => { if (await hoi('Cắt xong cả đơn?', 'Mọi bộ đang "Chờ cắt" chuyển sang "Đã cắt".', 'Cắt xong')) lam('cat', { tt: 'xong' }, 'cat'); } }) : null,
        quyen && d.cat.tt !== 'cho' ? h('button', { class: 'nut nho', text: 'Gửi lại máy cắt', onclick: () => lam('cat', { tt: 'cho' }, 'cat') }) : null]));
      vung.appendChild(h('h3', { text: 'Tối ưu cây (' + d.cay.length + ' cây ' + d.may.cay + ' mm' + (so_dx ? ', trong đó ' + so_dx + ' thanh đề-xê' : '') + ', hao đầu ' + d.may.hao_dau + ', mạch ' + d.may.mach + ')' }));
      vung.appendChild(h('div', { class: 'bang-cuon' }, [h('table', null, [h('thead', null, [h('tr', null, ['Mã', 'Tên', 'Cây', 'Sơ đồ & các đoạn cắt (mm · ký hiệu)', 'Dư', 'Dùng %'].map((x, i) => h('th', { class: i >= 4 ? 's' : '', text: x })))]), h('tbody', null, d.cay.map((c) => {
        const thanh = h('div', { class: 'thanh-cay' }, c.doan.map((x) => h('span', { class: 'doan-cay', style: 'width:' + Math.max(4, Math.min(100, (x.dai / Math.max(1, c.cay)) * 100)) + '%', title: x.dai + ' mm (' + x.ky_hieu + ')', text: x.dai >= 400 ? String(Math.round(x.dai)) : '' })).concat(c.du > 0 && !c.qua_dai ? [h('span', { class: 'doan-cay du', style: 'width:' + Math.max(3, (c.du / Math.max(1, c.cay)) * 100) + '%', title: 'Dư ' + c.du + ' mm', text: c.du >= 500 ? 'dư ' + Math.round(c.du) : '' })] : []));
        return h('tr', null, [
          h('td', { class: 'dam', text: c.ma }),
          h('td', { text: c.ten }),
          h('td', { text: c.so_cay + (c.de_xe ? ' (Đề-xê ' + c.cay + 'mm)' : '') }),
          h('td', { class: 'nho' }, [thanh, h('div', { text: c.doan.map((x) => x.dai + ' (' + x.ky_hieu + ')').join(' + ') + (c.qua_dai ? ' ⚠ dài hơn cây' : '') })]),
          h('td', { class: 's', text: soVN(c.du, 1) }),
          h('td', { class: 's', text: soVN(c.dung_pt, 1) }),
        ]);
      }))])]));
      vung.appendChild(h('h3', { text: 'Danh sách cắt (' + d.cat_ds.length + ' dòng)' }));
      vung.appendChild(h('div', { class: 'bang-cuon' }, [h('table', null, [h('thead', null, [h('tr', null, ['Mã', 'Tên thanh', 'Dài (mm)', 'SL', 'Góc', 'Ký hiệu', 'Vị trí', 'Loại'].map((x, i) => h('th', { class: i === 2 || i === 3 ? 's' : '', text: x })))]), h('tbody', null, d.cat_ds.map((c) => h('tr', null, [h('td', { class: 'dam', text: c.ma }), h('td', { text: c.ten }), h('td', { class: 's dam', text: soVN(c.dai, 1) }), h('td', { class: 's', text: c.sl }), h('td', { text: c.goc1 + '° / ' + c.goc2 + '°' }), h('td', { text: c.ky_hieu }), h('td', { text: c.vi_tri }), h('td', { class: 'mo', text: c.loai })])))])]));
      return vung;
    }
    function tabKinh() {
      const vung = h('div');
      const chon = new Set();
      const ten_tt = { chua_dat: 'Chưa đặt', da_dat: 'Đã đặt', da_ve: 'Đã về' };
      const dem = d.kinh.reduce((a, k) => { a[k.tt] = (a[k.tt] || 0) + k.sl; return a; }, {});
      const m2 = d.kinh.reduce((a, k) => a + (k.rong * k.cao * k.sl) / 1e6, 0);
      vung.appendChild(h('div', { class: 'the hang' }, [h('span', { text: d.kinh.reduce((a, k) => a + k.sl, 0) + ' tấm · ' + soVN(m2) + ' m²' }), h('span', { class: 'mo nho', text: Object.keys(ten_tt).map((k) => ten_tt[k] + ' ' + (dem[k] || 0)).join(' · ') }), h('span', { class: 'gian' }), h('a', { class: 'nut', href: '/tai/' + d.ma + '-kinh.xlsx', text: 'Phiếu đặt kính (Excel)' })]
        .concat(d.quyen.kinh ? Object.keys(ten_tt).map((k) => h('button', { class: 'nut nho', text: '→ ' + ten_tt[k], onclick: () => { if (!chon.size) { bao('Chọn tấm kính trước', true); return; } lam('kinh', { khoa: Array.from(chon), tt: k }, 'kinh'); } })) : [])));
      vung.appendChild(h('div', { class: 'bang-cuon' }, [h('table', null, [h('thead', null, [h('tr', null, [d.quyen.kinh ? h('th', null, [h('input', { type: 'checkbox', style: 'width:auto;min-height:0', onchange: (e) => vung.querySelectorAll('input[data-k]').forEach((c) => { c.checked = e.target.checked; if (e.target.checked) chon.add(c.getAttribute('data-k')); else chon.delete(c.getAttribute('data-k')); }) })]) : null].concat(['Bộ', 'Loại kính', 'Rộng × Cao (mm)', 'SL', 'Vị trí', 'Trạng thái'].map((x, i) => h('th', { class: i === 3 ? 's' : '', text: x }))))]),
        h('tbody', null, d.kinh.map((k) => h('tr', null, [d.quyen.kinh ? h('td', null, [h('input', { type: 'checkbox', 'data-k': k.khoa, style: 'width:auto;min-height:0', onchange: (e) => { if (e.target.checked) chon.add(k.khoa); else chon.delete(k.khoa); } })]) : null, h('td', { class: 'dam', text: k.ky_hieu }), h('td', null, [h('div', { text: k.loai || k.ten }), k.hinh ? h('div', { class: 'mo nho', text: k.hinh }) : null]), h('td', { text: soVN(k.rong, 1) + ' × ' + soVN(k.cao, 1) }), h('td', { class: 's', text: k.sl }), h('td', { class: 'mo', text: { fixedGlass: 'Ô fix', sashGlass: 'Cánh', lanCan: 'Lan can' }[k.kieu] || k.kieu }), h('td', null, [h('span', { class: 'tt' + (k.tt === 'da_ve' ? ' xong' : k.tt === 'da_dat' ? ' san_xuat' : ''), text: ten_tt[k.tt] })])])))])]));
      return vung;
    }
    function tabPk() {
      const vung = h('div');
      const chon = new Set();
      const ten_tt = { chua_soan: 'Chưa soạn', da_soan: 'Đã soạn', thieu: 'Thiếu vật tư' };
      const ds = d.pk || [];
      const dem = ds.reduce((a, p) => { a[p.tt] = (a[p.tt] || 0) + 1; return a; }, {});
      vung.appendChild(h('div', { class: 'the hang' }, [
        h('span', { text: ds.length + ' mã phụ kiện' }),
        d.gia_pk ? h('b', { text: 'Cộng ' + tien(d.gia_pk.tong) + ' đ chưa VAT' + (d.gia_pk.thieu ? ' (' + d.gia_pk.thieu + ' mã chưa có giá)' : '') }) : null,
        d.gia_pk ? h('span', { class: 'mo nho', text: 'giá ' + d.gia_pk.hang + ' ngày ' + d.gia_pk.ngay.split('-').reverse().join('/') }) : null,
        h('span', { class: 'mo nho', text: Object.keys(ten_tt).map((k) => ten_tt[k] + ' ' + (dem[k] || 0)).join(' · ') }),
        h('span', { class: 'gian' }),
        h('a', { class: 'nut', href: '/tai/' + d.ma + '-pk.xlsx', text: 'Phiếu phụ kiện (Excel)' }),
      ].concat(d.quyen.pk ? Object.keys(ten_tt).map((k) => h('button', { class: 'nut nho', text: '→ ' + ten_tt[k], onclick: () => { if (!chon.size) { bao('Chọn phụ kiện trước', true); return; } lam('pk', { khoa: Array.from(chon), tt: k }, 'pk'); } })) : [])));
      vung.appendChild(h('div', { class: 'bang-cuon' }, [h('table', null, [
        h('thead', null, [h('tr', null, [d.quyen.pk ? h('th', null, [h('input', { type: 'checkbox', style: 'width:auto;min-height:0', onchange: (e) => vung.querySelectorAll('input[data-pk]').forEach((c) => { c.checked = e.target.checked; if (e.target.checked) chon.add(c.getAttribute('data-pk')); else chon.delete(c.getAttribute('data-pk')); }) })]) : null].concat([h('th', { text: 'Mã' }), h('th', { text: 'Phụ kiện / vật tư' }), h('th', { class: 's', text: 'Tổng SL' }), d.gia_pk ? h('th', { class: 's', text: 'Đơn giá' }) : null, d.gia_pk ? h('th', { class: 's', text: 'Thành tiền' }) : null, h('th', { text: 'Bộ' }), h('th', { text: 'Trạng thái' })]))]),
        h('tbody', null, ds.map((p) => h('tr', null, [
          d.quyen.pk ? h('td', null, [h('input', { type: 'checkbox', 'data-pk': p.khoa, style: 'width:auto;min-height:0', onchange: (e) => { if (e.target.checked) chon.add(p.khoa); else chon.delete(p.khoa); } })]) : null,
          h('td', { class: 'dam', text: p.ma }),
          h('td', { text: p.ten }),
          h('td', { class: 's', text: soVN(p.sl) + (p.dvt ? ' ' + p.dvt.toLowerCase() : '') }),
          d.gia_pk ? h('td', { class: 's', text: p.gia ? tien(p.gia) : '—' }) : null,
          d.gia_pk ? h('td', { class: 's', text: p.gia ? tien(p.gia * p.sl) : '—' }) : null,
          h('td', { class: 'mo nho', text: Array.from(new Set(p.bo)).join(', ') }),
          h('td', null, [h('span', { class: 'tt' + (p.tt === 'da_soan' ? ' xong' : p.tt === 'thieu' ? ' huy' : ''), text: ten_tt[p.tt] || p.tt })]),
        ]))),
      ])]));
      return vung;
    }
    function tabTien() {
      if (!co('chu')) return tabBo();
      const t = khoiTien(() => ({ ma: d.ma })); t.tai();
      return h('div', { class: 'the' }, [t.el]);
    }
    function tabLs() {
      return h('div', null, [
        d.lich_ban.length ? h('div', { class: 'the' }, [h('b', { text: 'Phiên bản' }), h('div', { class: 'mo nho', text: d.lich_ban.map((x) => 'Bản ' + x.ban + ': ' + gio(x.luc) + ' (' + x.so_bo + ' bộ)').join(' · ') + ' · Bản ' + d.phien_ban + ' (đang dùng)' })]) : null,
        d.duyet ? h('div', { class: 'the nho', text: 'Duyệt bởi ' + d.duyet.ai + ' lúc ' + gio(d.duyet.luc) }) : null,
        h('div', { class: 'bang-cuon' }, [h('table', null, [h('tbody', null, d.nhat_ky.map((x) => h('tr', null, [h('td', { class: 'mo nho', style: 'white-space:nowrap', text: gio(x.luc) }), h('td', { class: 'dam nho', text: x.ai }), h('td', { text: x.viec })])))])]),
      ]);
    }
    dung(tab_dang);
  }

  // ------------------------------------------------------------------ báo cáo
  async function veBaoCao() {
    const q = new URLSearchParams(location.search);
    const bay = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 7);
    const thang = h('input', { type: 'month', value: q.get('thang') || bay, style: 'width:auto' });
    const nut_xuat = h('a', { class: 'nut', href: '/tai/bao-cao-' + thang.value + '.xlsx', text: 'Xuất Excel tháng' });
    const vung = h('div', null, [h('div', { class: 'tai', text: 'Đang tải…' })]);
    khung('Báo cáo', h('div', null, [h('div', { class: 'hang' }, [h('h1', { class: 'gian', text: 'Báo cáo tháng' }), thang, nut_xuat]), vung]));
    thang.addEventListener('change', () => di('/bao-cao?thang=' + thang.value, true));
    let r;
    try { r = await goi('/api/w/bao-cao?thang=' + encodeURIComponent(thang.value)); } catch (e) { vung.textContent = e.message; return; }
    vung.textContent = '';
    const o = (so, chu, lop) => h('div', { class: lop || '' }, [h('b', { class: String(so).length > 8 ? 'tien' : '', text: so }), h('span', { text: chu })]);
    vung.appendChild(h('div', { class: 'o-so' }, [o(r.so_don, 'đơn'), o(r.so_bo, 'bộ cửa'), o(soVN(r.m2, 1), 'm² cửa'), o(soVN(r.kg_tp, 0), 'kg nhôm thành phẩm'), o(soVN(r.kg_cay, 0), 'kg nhôm cây xuất'), o(r.hao_hut === null ? '—' : soVN(r.hao_hut, 1) + '%', 'hao hụt nhôm', r.hao_hut > 12 ? 'canh' : '')]
      .concat(r.doanh_thu !== undefined ? [
        o(tien(r.doanh_thu), 'doanh thu (đ)'),
        o(tien(r.da_thu || 0), 'đã thu khách (đ)'),
        o(tien(r.con_no || 0), 'còn nợ phải thu (đ)', (r.con_no || 0) > 0 ? 'canh' : ''),
        o(tien(r.von), 'giá vốn (đ)'),
        r.chi_phu ? o(tien(r.chi_phu), 'chi phí phụ (đ)') : null,
        o(tien(r.lai), 'lãi (đ)' + (r.doanh_thu ? ' · ' + soVN((r.lai / r.doanh_thu) * 100, 1) + '%' : ''), r.lai < 0 ? 'canh' : ''),
      ] : [])));
    if (r.thieu_gia) vung.appendChild(h('div', { class: 'mo nho', style: 'margin:-6px 0 12px', text: r.thieu_gia + ' đơn chưa đủ giá vốn (gửi từ máy đang khoá nhân viên, hoặc gửi trước bản 0.3.1) — không tính vào giá vốn, lãi.' }));
    const tong = S.buoc.reduce((a, b) => a + (r.tien_do[b.ma] || 0), 0);
    vung.appendChild(h('div', { class: 'the' }, [h('b', { text: 'Bộ cửa theo bước' }), h('div', { style: 'margin:8px 0' }, [thanhTD(r.tien_do, tong)]), h('div', { class: 'chu-td' }, S.buoc.map((b) => h('span', { style: '--m:' + MAU[b.ma], text: b.ten + ' ' + (r.tien_do[b.ma] || 0) })))]));
    if (!r.don.length) { vung.appendChild(h('div', { class: 'the mo', text: 'Tháng này chưa có đơn.' })); return; }
    const xg = r.doanh_thu !== undefined;
    vung.appendChild(h('div', { class: 'bang-cuon' }, [h('table', null, [h('thead', null, [h('tr', null, [h('th', { text: 'Đơn' }), h('th', { text: 'Trạng thái' }), h('th', { class: 's', text: 'Bộ' }), h('th', { class: 's', text: 'm²' }), h('th', { class: 's', text: 'kg TP / cây' }), h('th', { class: 's', text: 'Hao hụt' })].concat(xg ? [h('th', { class: 's', text: 'Doanh thu' }), h('th', { class: 's', text: 'Còn nợ' }), h('th', { class: 's', text: 'Lãi' })] : []))]),
      h('tbody', null, r.don.map((x) => h('tr', { class: 'dong-don', onclick: () => di('/don/' + x.ma) }, [h('td', null, [h('div', { class: 'dam', text: x.ten }), h('div', { class: 'mo nho', text: x.ma })]), h('td', { text: x.trang_thai + (x.tre ? ' · trễ' : '') }), h('td', { class: 's', text: x.so_bo }), h('td', { class: 's', text: soVN(x.m2) }), h('td', { class: 's', text: soVN(x.kg_tp, 1) + ' / ' + soVN(x.kg_cay, 1) }), h('td', { class: 's', text: x.hao_hut === null ? '—' : soVN(x.hao_hut, 1) + '%' })]
        .concat(xg ? [h('td', { class: 's', text: x.gia ? tien(x.gia.tong) : '—' }), h('td', { class: 's ' + (x.gia && x.gia.con_no > 0 ? 'do' : ''), text: x.gia ? tien(x.gia.con_no || 0) : '—' }), h('td', { class: 's ' + (x.gia && x.gia.lai < 0 ? 'do' : ''), text: x.gia && x.gia.lai !== null ? tien(x.gia.lai) : '—' })] : []))))])]));
    vung.appendChild(h('div', { class: 'mo nho', style: 'margin-top:8px', text: 'kg thành phẩm = tổng (dài cắt × số lượng × kg/m) theo bóc tách WindoorCraft; kg cây = số cây theo tối ưu × dài cây × kg/m. Hao hụt = phần cây không thành sản phẩm (đầu thừa, mạch cưa).' }));
  }

  // ------------------------------------------------------------------ người dùng
  async function veNguoi() {
    const vung = h('div');
    khung('Người dùng', h('div', null, [h('div', { class: 'hang' }, [h('h1', { class: 'gian', text: 'Người dùng' }), h('button', { class: 'nut chinh', text: '+ Thêm người', onclick: () => sua(null) })]), vung]));
    let r;
    const tai = async () => {
      r = await goi('/api/w/nguoi');
      vung.textContent = '';
      vung.appendChild(h('div', { class: 'bang-cuon' }, [h('table', null, [h('thead', null, [h('tr', null, [h('th', { text: 'Tên' }), h('th', { text: 'Điện thoại' }), h('th', { text: 'Vai trò' }), h('th', { text: '' })])]), h('tbody', null, r.nguoi.map((n) => h('tr', null, [h('td', { class: 'dam', text: n.ten + (n.khoa ? ' (đã khoá)' : '') }), h('td', { text: n.sdt }), h('td', { class: 'nho', text: n.vai.map((v) => r.vai[v]).join(', ') }), h('td', { class: 's' }, [h('button', { class: 'nut nho', text: 'Sửa', onclick: () => sua(n) })])])))])]));
    };
    const sua = (n) => {
      const ten = h('input', { type: 'text', value: n ? n.ten : '' }), sdt = h('input', { type: 'tel', value: n ? n.sdt : '' }), pin = h('input', { type: 'password', inputmode: 'numeric', placeholder: n ? 'để trống = giữ PIN cũ' : '4–8 số' });
      const khoa = h('input', { type: 'checkbox', style: 'width:auto;min-height:0' }); khoa.checked = !!(n && n.khoa);
      const vai = Object.keys(r.vai).map((v) => { const c = h('input', { type: 'checkbox', value: v }); c.checked = !!(n && n.vai.indexOf(v) >= 0); return h('label', null, [c, r.vai[v]]); });
      const loi = h('div', { class: 'do nho' });
      const p = h('div', { class: 'phu' }, [h('div', { class: 'hop' }, [h('h3', { text: n ? 'Sửa ' + n.ten : 'Thêm người dùng' }), h('label', { class: 'mo nho', text: 'Họ tên' }), ten, h('label', { class: 'mo nho', text: 'Số điện thoại (đăng nhập)' }), sdt, h('label', { class: 'mo nho', text: 'Mã PIN' }), pin,
        h('div', { class: 'mo nho', style: 'margin:10px 0 4px', text: 'Vai trò' }), h('div', { class: 'vai-chon' }, vai), n ? h('label', { class: 'hang nho', style: 'margin-top:10px' }, [khoa, 'Khoá tài khoản (nghỉ việc)']) : null, loi,
        h('div', { class: 'nuts' }, [h('button', { class: 'nut', text: 'Thôi', onclick: () => p.remove() }), h('button', { class: 'nut chinh', text: 'Lưu', onclick: async () => {
          try { await goi('/api/w/nguoi', { id: n ? n.id : '', ten: ten.value, sdt: sdt.value, pin: pin.value, khoa: khoa.checked, vai: vai.map((l) => l.firstChild).filter((c) => c.checked).map((c) => c.value) }); p.remove(); bao('Đã lưu'); tai(); } catch (e) { loi.textContent = e.message; }
        } })])])]);
      document.body.appendChild(p); ten.focus();
    };
    try { await tai(); } catch (e) { vung.textContent = e.message; }
  }

  // ------------------------------------------------------------------ cài đặt
  function veCaiDat() {
    const c = S.cai_dat;
    const duyet = h('input', { type: 'checkbox', style: 'width:auto;min-height:0' }); duyet.checked = !!c.can_duyet;
    const cty = h('input', { type: 'text', value: c.cong_ty || '' });
    const tep_kp = h('input', { type: 'file', accept: '.json,application/json', style: 'display:none', onchange: async (ev) => {
      const f = ev.target.files && ev.target.files[0]; if (!f) return;
      try {
        const j = JSON.parse(await f.text());
        if (!(await hoi('Khôi phục dữ liệu xưởng?', 'Sẽ nhập ' + ((j.don && j.don.length) || 0) + ' đơn hàng từ file ' + f.name + '.', 'Khôi phục'))) return;
        const kq = await goi('/api/w/khoi-phuc', j);
        await napToi(); bao('Đã khôi phục ' + kq.so_don + ' đơn hàng'); veCaiDat();
      } catch (e) { bao('Không khôi phục được: ' + e.message, true); }
      ev.target.value = '';
    } });
    // khoá AI: Chủ tự nhập, máy chủ giữ, trang chỉ thấy 4 số cuối
    const the_ai = h('div', { class: 'the' });
    const veAI = async () => {
      let a; try { a = await goi('/api/w/ai'); } catch (e) { the_ai.textContent = e.message; return; }
      const o_khoa = h('input', { type: 'password', name: 'khoa_ai', autocomplete: 'off', placeholder: a.co_khoa ? 'Dán khoá mới để thay' : 'sk-ant-api…' }), loi_ai = h('div', { class: 'do nho' });
      const gui = async (khoa) => { loi_ai.textContent = ''; try { await goi('/api/w/ai', { khoa: khoa }); bao(khoa ? 'Đã bật AI' : 'Đã tắt AI'); veAI(); } catch (e) { loi_ai.textContent = e.message; } };
      const an_toan = location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
      the_ai.textContent = '';
      [h('b', { text: 'Nhờ AI vẽ' }),
        h('div', { class: 'mo nho', text: a.co_khoa ? 'Đang bật, khoá …' + a.duoi + ' · tháng này ' + a.dung.lan + ' lần, khoảng ' + soVN(a.dung.usd, 2) + ' USD · tối đa ' + a.toi_da_ngay + ' lần mỗi ngày' : 'Đọc tin nhắn, ảnh phác thành bộ cửa trên trang Vẽ. Cần khoá API của Claude Console, trả tiền theo lần dùng.' }),
        an_toan ? h('div', { class: 'hang', style: 'margin-top:10px' }, [h('div', { class: 'gian' }, [o_khoa]), h('button', { class: 'nut chinh', text: 'Lưu khoá', onclick: () => { if (o_khoa.value.trim()) gui(o_khoa.value.trim()); else o_khoa.focus(); } }), a.co_khoa ? h('button', { class: 'nut', text: 'Tắt AI', onclick: () => gui('') }) : null])
          : h('div', { class: 'do nho', text: 'Mở trang bằng link https để nhập khoá.' }),
        loi_ai, a.co_khoa ? null : h('a', { class: 'nho', href: 'https://platform.claude.com/settings/keys', target: '_blank', rel: 'noopener', text: 'Lấy khoá ở đây' })].forEach((x) => x && the_ai.appendChild(x));
    };
    veAI();
    khung('Cài đặt', h('div', null, [h('h1', { text: 'Cài đặt' }),
      h('div', { class: 'the' }, [h('label', { class: 'hang' }, [duyet, h('span', null, [h('b', { text: 'Đơn mới phải chờ Chủ duyệt' }), h('div', { class: 'mo nho', text: 'Bật: đơn gửi từ tiện ích nằm ở "Chờ duyệt", máy cắt chưa thấy. Tắt: máy cắt nhận ngay.' })])]),
        h('div', { style: 'margin-top:14px' }, [h('label', { class: 'mo nho', text: 'Tên công ty (in trên bản vẽ sản xuất, tem nhãn, phiếu bàn giao)' }), cty]),
        h('div', { class: 'hang', style: 'margin-top:14px' }, [h('span', { class: 'gian' }), h('button', { class: 'nut chinh', text: 'Lưu', onclick: async () => { try { const r = await goi('/api/w/cai-dat', { can_duyet: duyet.checked, cong_ty: cty.value }); S.cai_dat = r.cai_dat; bao('Đã lưu'); } catch (e) { bao(e.message, true); } } })])]),
      the_ai,
      h('div', { class: 'the hang' }, [
        h('div', { class: 'gian' }, [h('b', { text: 'Sao lưu & Khôi phục dữ liệu xưởng' }), h('div', { class: 'mo nho', text: 'Tải toàn bộ đơn hàng, kho đề-xê và cài đặt về máy (.json) hoặc khôi phục lại từ bản sao lưu.' })]),
        tep_kp,
        h('button', { class: 'nut', text: 'Khôi phục từ file (.json)', onclick: () => tep_kp.click() }),
        h('a', { class: 'nut chinh', href: '/tai/sao-luu.json', text: 'Tải bản sao lưu (.json)' }),
      ]),
      h('div', { class: 'the nho' }, [h('b', { text: 'Kết nối' }),
        h('div', { text: '• Tiện ích Vẽ cửa (WindoorCraft): Cài đặt → Sản xuất · máy cắt → Máy chủ = ' + location.origin + ', Khoá gửi = KHOA của máy chủ.' }),
        h('div', { text: '• Máy cắt: mở ' + location.origin + '/may (nhập khoá) hoặc chạy chương trình tự lấy file.' }),
        h('div', { class: 'mo', text: 'Phần mềm v' + (S.ban || '') })]),
    ]));
  }

  // ------------------------------------------------------------------ vẽ riêng: chọn mẫu → hình + bảng cắt (máy chủ tính theo công thức chung) → gửi xưởng
  const NHAP = 'mn_ve_nhap';
  const TEN_NHOM = { cua_di: 'Cửa đi', cua_so: 'Cửa sổ', vach: 'Vách kính', tu: 'Cánh tủ kính' };
  const docNhap = () => { try { const o = JSON.parse(localStorage.getItem(NHAP) || 'null'); return o && Array.isArray(o.bo) ? o : { don: '', khach: '', cong_trinh: '', bo: [] }; } catch (e) { return { don: '', khach: '', cong_trinh: '', bo: [] }; } };
  const kyTiep = (ky) => { const m = String(ky || '').match(/^(.*?)(\d+)$/); return m ? m[1] + (Number(m[2]) + 1) : (ky || 'D') + '2'; };
  let ai_ds = [], ai_tin = ''; // kết quả AI đang xem, giữ khi qua lại giữa các trang
  /** Ảnh chụp → JPG cạnh dài tối đa 2000 để gửi nhanh mà AI vẫn đọc rõ số */
  async function thuNho(f) {
    let b; try { b = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch (e) { throw new Error('Không mở được ảnh ' + (f.name || '')); }
    const t = Math.min(1, 2000 / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(b.width * t)); c.height = Math.max(1, Math.round(b.height * t));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.85);
  }
  async function veVe() {
    const vung = h('div', null, [h('div', { class: 'tai', text: 'Đang tải…' })]), dau = h('h1', { text: 'Vẽ' });
    khung('Vẽ', h('div', null, [dau, vung]));
    // /ve?hub=<mã>: bản vẽ của một công trình trên hub, cất ở máy chủ chứ không ở máy này
    const ma_hub = new URLSearchParams(location.search).get('hub') || '';
    let r, hub = null;
    try { r = await goi('/api/w/ve'); if (ma_hub) hub = await goi('/api/w/hub/' + encodeURIComponent(ma_hub)); } catch (e) { vung.textContent = e.message; return; }
    if (hub) dau.textContent = 'Vẽ cửa cho ' + (hub.cong_trinh || 'hub');
    vung.textContent = '';
    const nap_he = co('chu') ? h('input', { type: 'file', accept: '.json,application/json', style: 'display:none', onchange: async (ev) => {
      const f = ev.target.files && ev.target.files[0]; if (!f) return;
      try { const kq = await goi('/api/w/ve/he', { he: JSON.parse(await f.text()) }); bao('Đã nạp hệ ' + kq.id); veVe(); } catch (e) { bao('Không nạp được: ' + e.message, true); }
      ev.target.value = '';
    } }) : null;
    const nutNap = nap_he ? h('button', { class: 'nut nho', text: 'Nạp hệ nhôm (.json)', onclick: () => nap_he.click() }) : null;
    if (r.loi_he && r.loi_he.length) vung.appendChild(h('div', { class: 'canh-bao' }, r.loi_he.map((x) => h('div', { text: '⚠ ' + x }))));
    const ds_lc = r.lan_can || [];
    if (!r.mau.length) {
      vung.appendChild(h('div', { class: 'the' }, [h('p', { text: 'Chưa có hệ nhôm nào để vẽ.' + (co('chu') ? ' Nạp file hệ (.json) để bắt đầu.' : ' Nhờ Chủ nạp hệ nhôm.') }), nap_he, nutNap]));
      if (!ds_lc.length) return;
    }
    const nhap = hub ? { don: hub.cong_trinh, khach: hub.khach, cong_trinh: hub.cong_trinh, bo: hub.bo } : docNhap();
    const the = Math.random().toString(36).slice(2), d_hub = hub && '/api/w/hub/' + hub.ma;
    let can_luu = false, dang_luu = null; // cất lần lượt: lần sau chờ lần trước xong, chỉ gửi bản mới nhất
    const luuHub = () => {
      can_luu = true;
      if (!dang_luu) dang_luu = (async () => { while (can_luu) { can_luu = false; hub.sua = (await goi(d_hub + '/luu', { bo: nhap.bo, sua: hub.sua, the: the })).sua; } })().catch((e) => bao('Chưa cất được bản vẽ: ' + e.message, true)).then(() => { dang_luu = null; });
      return dang_luu;
    };
    const luu = () => { if (hub) luuHub(); else localStorage.setItem(NHAP, JSON.stringify(nhap)); };
    const mauCua = (ma) => r.mau.filter((m) => m.ma === ma)[0];
    const lcCua = (v) => (String(v).indexOf('lc:') === 0 ? ds_lc.filter((x) => 'lc:' + x.id === v)[0] : null);
    // ô nhập
    const o = {};
    const truong = (ten, nhan, el) => { o[ten] = el; el.name = ten; return h('div', { class: 'o-' + ten }, [h('label', { text: nhan }), el]); };
    const so = (ph) => h('input', { type: 'text', inputmode: 'numeric', placeholder: ph || '' });
    const nhomMau = {};
    r.mau.forEach((m) => { (nhomMau[m.nhom] = nhomMau[m.nhom] || []).push(m); });
    const chonMau = h('select', null, Object.keys(TEN_NHOM).filter((k) => nhomMau[k]).map((k) => h('optgroup', { label: TEN_NHOM[k] }, nhomMau[k].map((m) => h('option', { value: m.ma, text: m.ten }))))
      .concat(ds_lc.length ? [h('optgroup', { label: 'Lan can, cầu thang kính' }, ds_lc.map((x) => h('option', { value: 'lc:' + x.id, text: x.ten })))] : []));
    const chonDong = h('select'), chonHe = h('select'); // người vẽ chọn dòng nhôm (Xingfa 55…), loại thanh tự chọn theo mẫu, chỉ hiện khi bấm "đổi loại"
    const chonMo = h('select', null, [h('option', { value: 'ngoai', text: 'Mở ra ngoài' }), h('option', { value: 'trong', text: 'Mở vào trong' })]);
    const chonMauNhom = h('select', null, (r.mau_nhom || []).map((x) => h('option', { value: x.ma, text: x.ten })));
    const form = h('div', { class: 'luoi2 ve-o' }, [
      truong('mau', 'Mẫu', chonMau), truong('dong', 'Hệ nhôm', chonDong), truong('he', 'Loại thanh', chonHe),
      truong('dai', 'Dài theo dốc L (mm)', so()), truong('chenh', 'Chênh cao H (mm)', so('0 = đoạn bằng')),
      truong('rong', 'Rộng (mm)', so()), truong('cao', 'Cao (mm)', so()),
      truong('b1', 'Rộng phần cửa (mm)', so()),
      truong('cao_tren', 'Ô trên cao (mm)', so('0 = không có')), truong('so_o', 'Số ô ngang', so()), truong('so_tren', 'Ô trên chia (ô)', so('1')), truong('so_tam', 'Số tấm kính', so('Tự chia')),
      truong('cao_do', 'Đố ngang trong cánh, cao (mm)', so('0 = không có')),
      truong('mo', 'Hướng mở', chonMo), truong('so_luong', 'Số bộ', so('1')),
      truong('ky_hieu', 'Ký hiệu', h('input', { type: 'text', placeholder: 'D1' })), truong('vi_tri', 'Vị trí', h('input', { type: 'text', placeholder: 'Tầng 1, phòng khách…' })),
      truong('kinh', 'Kính', h('input', { type: 'text', placeholder: 'Cường lực 8mm' })), truong('mau_nhom', 'Màu nhôm', chonMauNhom),
    ]);
    const hien = (ten, co_hien) => { o[ten].parentNode.style.display = co_hien ? '' : 'none'; };
    const goi_y = h('div', { class: 'mo nho', style: 'margin-top:8px' }), chu_loai = h('span'), nut_loai = h('button', { class: 'lien nho', type: 'button', text: 'đổi loại', onclick: () => { hien('he', true); nut_loai.style.display = 'none'; } });
    const dong_loai = h('div', { class: 'mo nho ve-loai' }, [chu_loai, nut_loai]); form.insertBefore(dong_loai, o.he.parentNode);
    // lan can: vị trí lỗ, trụ, khe — nhớ theo kiểu trên máy này
    const NHO_LC = 'mn_ve_lan_can', luoi_chinh = h('div', { class: 'luoi2 ve-o' }), o_chinh = {};
    const chinh = h('details', { class: 've-chinh' }, [h('summary', { text: 'Vị trí lỗ, trụ, khe (mm)' }), h('div', { class: 'mo nho', text: 'Sửa theo phụ kiện thật trước khi đặt kính: kính cường lực không khoan lại được.' }), luoi_chinh]);
    form.appendChild(chinh);
    const docNho = () => { try { return JSON.parse(localStorage.getItem(NHO_LC) || '{}') || {}; } catch (e) { return {}; } };
    const datChinh = (lc, gt) => {
      luoi_chinh.textContent = ''; Object.keys(o_chinh).forEach((k) => delete o_chinh[k]);
      const nho = gt || docNho()[lc.id] || {};
      (lc.chinh || []).forEach((x) => { const i = so(); i.name = 'lc_' + x.k; i.value = nho[x.k] !== undefined ? nho[x.k] : x.so; o_chinh[x.k] = i; luoi_chinh.appendChild(h('div', null, [h('label', { text: x.ten }), i])); });
    };
    const docChinh = () => { const kq = {}; Object.keys(o_chinh).forEach((k) => { kq[k] = o_chinh[k].value; }); return kq; };
    luoi_chinh.addEventListener('input', () => { const n = docNho(); n[chonMau.value.slice(3)] = docChinh(); localStorage.setItem(NHO_LC, JSON.stringify(n)); });
    const CUA = ['rong', 'b1', 'cao_tren', 'dong', 'he', 'so_o', 'so_tren', 'cao_do', 'mo'], LCAN = ['dai', 'chenh', 'so_tam'];
    let dang_sua = -1, pk_bo = ''; // pk_bo: bộ phụ kiện đã chọn khác mặc định
    let dang_ve = null; // cửa của hub đang điền vào ô nhập
    const cung = (x, y) => String(x || '').trim().toLowerCase() === String(y || '').trim().toLowerCase();
    const chuaVe = () => (hub ? hub.cua.filter((c) => !nhap.bo.some((b) => b.tu === c.id)) : []);
    /** Bộ thêm tay hoặc do AI vẽ mà trùng ký hiệu với một cửa hub gửi thì nối vào cửa đó; hai tầng cùng ký hiệu thì phải khớp cả vị trí */
    const tuCua = (b) => { const ds = chuaVe().filter((c) => cung(c.ky_hieu, b.ky_hieu)), c = ds.length === 1 ? ds[0] : ds.filter((x) => cung(x.vi_tri, b.vi_tri))[0]; return c ? c.id : undefined; };
    /** Ô nhập theo hệ đang chọn: chỉ hiện thứ hệ đó có công thức */
    const theoHe = (giu) => {
      const m = mauCua(chonMau.value), x = r.he.filter((y) => y.id === chonHe.value)[0]; if (!m || !x) return;
      const tren = (x.tren_mau ? x.tren_mau.indexOf(m.ma) >= 0 : x.co_tren) && !m.khong_tren, quay = ['quay', 'quay2', 'quay4'].indexOf(m.kieu) >= 0;
      hien('cao_tren', tren); hien('so_tren', m.nhom === 'vach' || tren && x.chia_tren); hien('cao_do', x.do_canh && quay); hien('mo', quay && x.kieu === 'cua_di_quay');
      o.cao_tren.placeholder = x.can_tren ? 'Phải có' : '0 = không có';
      if (giu) return;
      if (x.can_tren && !Number(o.cao_tren.value)) o.cao_tren.value = 600;
      if (x.tren_so.length && x.tren_so.indexOf(Number(o.so_tren.value)) < 0) o.so_tren.value = x.tren_so[0];
    };
    const NHO_HE = 'mn_ve_he', docHe = () => { try { return JSON.parse(localStorage.getItem(NHO_HE) || '{}') || {}; } catch (e) { return {}; } }; // nhớ hệ đã chọn cho từng mẫu
    const NHO_DONG = 'mn_ve_dong', docDong = () => localStorage.getItem(NHO_DONG) || ''; // dòng nhôm chọn gần nhất: mẫu khác có dòng này thì lấy luôn
    const heCua = (m) => r.he.filter((x) => m.he.indexOf(x.id) >= 0), loaiThanh = (x) => (x.ten.indexOf(' · ') > 0 ? x.ten.split(' · ').slice(1).join(' · ') : x.ten);
    /** Đổ các loại thanh của dòng đang chọn; id = loại muốn chọn (không có thì loại đầu) */
    const datDong = (m, dong, id) => {
      const ds = heCua(m).filter((x) => x.dong === dong);
      chonDong.value = dong; chonHe.textContent = '';
      ds.forEach((x) => chonHe.appendChild(h('option', { value: x.id, text: loaiThanh(x) })));
      if (id && ds.some((x) => x.id === id)) chonHe.value = id;
      const x = ds.filter((y) => y.id === chonHe.value)[0];
      chu_loai.textContent = x && x.ten !== dong ? loaiThanh(x) + ' ' : ''; nut_loai.style.display = ds.length > 1 ? '' : 'none'; hien('he', false);
    };
    chonDong.addEventListener('change', () => { const m = mauCua(chonMau.value); localStorage.setItem(NHO_DONG, chonDong.value); datDong(m, chonDong.value); theoHe(); localStorage.setItem(NHO_HE, JSON.stringify(Object.assign(docHe(), { [m.ma]: chonHe.value }))); });
    chonHe.addEventListener('change', () => { chu_loai.textContent = ''; theoHe(); localStorage.setItem(NHO_HE, JSON.stringify(Object.assign(docHe(), { [chonMau.value]: chonHe.value }))); });
    const datMau = (ma, giu) => {
      const lc = lcCua(ma);
      goi_y.textContent = lc ? lc.cach_do : '';
      chinh.style.display = lc ? '' : 'none'; dong_loai.style.display = lc ? 'none' : '';
      if (lc) datChinh(lc);
      LCAN.forEach((k) => hien(k, !!lc));
      o.cao.parentNode.querySelector('label').textContent = lc ? 'Cao kính, cạnh đứng (mm)' : 'Cao (mm)';
      o.kinh.placeholder = lc ? 'Cường lực 12mm' : 'Cường lực 8mm';
      hien('mau_nhom', !(lc && lc.lap === 'cat_hinh'));
      if (lc) { chonMau.value = ma; CUA.forEach((k) => hien(k, false)); if (!giu) o.cao.value = lc.cao_kinh; return; }
      hien('rong', true);
      const m = mauCua(ma); if (!m) return;
      chonMau.value = m.ma;
      const co_he = heCua(m), cac_dong = co_he.map((x) => x.dong).filter((d, i, a) => a.indexOf(d) === i), cu = co_he.filter((x) => x.id === docHe()[m.ma])[0];
      chonDong.textContent = ''; cac_dong.forEach((d) => chonDong.appendChild(h('option', { value: d, text: d })));
      datDong(m, cu ? cu.dong : cac_dong.indexOf(docDong()) >= 0 ? docDong() : cac_dong[0], cu && cu.id); hien('dong', true);
      hien('so_o', m.nhom === 'vach'); hien('b1', !!m.b1);
      if (m.b1) o.b1.parentNode.querySelector('label').textContent = m.nhan_b1;
      if (!giu) { o.rong.value = m.rong; o.cao.value = m.cao; o.cao_tren.value = m.co_tren ? m.cao_tren : ''; o.so_o.value = m.so_o || ''; o.so_tren.value = m.so_tren > 1 ? m.so_tren : ''; o.b1.value = m.b1 || ''; o.cao_do.value = ''; }
      theoHe(giu);
    };
    const docForm = () => (lcCua(chonMau.value) ? { loai: 'lan_can', he: chonMau.value.slice(3), dai: o.dai.value, chenh: o.chenh.value, cao: o.cao.value, so_tam: o.so_tam.value, chinh: docChinh(), so_luong: o.so_luong.value || 1,
      ky_hieu: o.ky_hieu.value.trim(), vi_tri: o.vi_tri.value.trim(), kinh: o.kinh.value.trim(), mau_nhom: chonMauNhom.value } : { ma_mau: chonMau.value, he: chonHe.value, rong: o.rong.value, cao: o.cao.value, cao_tren: o.cao_tren.parentNode.style.display === 'none' ? '' : o.cao_tren.value,
      so_o: o.so_o.parentNode.style.display === 'none' ? '' : o.so_o.value, so_tren: o.so_tren.parentNode.style.display === 'none' ? '' : o.so_tren.value, b1: o.b1.parentNode.style.display === 'none' ? '' : o.b1.value, cao_do: o.cao_do.parentNode.style.display === 'none' ? '' : o.cao_do.value, mo: o.mo.parentNode.style.display === 'none' ? '' : chonMo.value, so_luong: o.so_luong.value || 1,
      ky_hieu: o.ky_hieu.value.trim(), vi_tri: o.vi_tri.value.trim(), kinh: o.kinh.value.trim(), mau_nhom: chonMauNhom.value, pk_bo: pk_bo || undefined });
    const ghiForm = (b) => {
      datMau(b.loai === 'lan_can' ? 'lc:' + b.he : b.ma_mau, true);
      const he_b = b.loai ? null : r.he.filter((x) => x.id === b.he)[0]; if (he_b) { datDong(mauCua(b.ma_mau), he_b.dong, he_b.id); theoHe(true); }
      if (b.loai && lcCua('lc:' + b.he)) datChinh(lcCua('lc:' + b.he), b.chinh);
      ['dai', 'chenh', 'so_tam', 'rong', 'cao', 'b1', 'cao_tren', 'so_o', 'so_tren', 'cao_do', 'ky_hieu', 'vi_tri', 'kinh'].forEach((k) => { o[k].value = b[k] === undefined || b[k] === null ? '' : b[k]; });
      pk_bo = b.pk_bo || ''; o.so_luong.value = b.so_luong || 1; chonMo.value = b.mo || 'ngoai'; if (b.mau_nhom) chonMauNhom.value = b.mau_nhom;
    };
    // xem trước
    const hinh = h('div', { class: 've-hinh' });
    const bang = h('div', { class: 've-bang' });
    const loi = h('div', { class: 'do nho' });
    const oTrong = () => { const b = docForm(); return b.loai ? !b.dai : !b.rong && !b.cao; };
    let lan = 0, hen = null;
    const tinh = async () => {
      const t = ++lan;
      try {
        const kq = await goi('/api/w/ve/tinh', { bo: docForm() });
        if (t !== lan) return;
        hinh.innerHTML = kq.svg || '';
        loi.textContent = oTrong() ? '' : kq.loi.join(' · ');
        bang.textContent = '';
        if (kq.loi.length) return;
        (kq.luu_y || []).forEach((x) => bang.appendChild(h('div', { class: 'canh-bao', text: '⚠ ' + x })));
        if (kq.bang.thanh.length) bang.appendChild(h('div', { class: 'bang-cuon' }, [h('table', null, [
          h('thead', null, [h('tr', null, ['Mã', 'Tên thanh', 'Góc', 'Dài', 'SL'].map((x, i) => h('th', { class: i >= 3 ? 's' : '', text: x })))]),
          h('tbody', null, kq.bang.thanh.map((x) => h('tr', null, [h('td', { class: 'dam', text: x.ma }), h('td', { text: x.ten }), h('td', { text: x.goc }), h('td', { class: 's', text: soVN(x.dai, 1) }), h('td', { class: 's', text: x.sl })]))),
        ])]));
        bang.appendChild(h('div', { class: 'bang-cuon', style: 'margin-top:10px' }, [h('table', null, [
          h('thead', null, [h('tr', null, ['Kính', kq.bang.kinh.some((k) => k.hinh) ? 'Dài × Cao' : 'Rộng × Cao', 'SL'].map((x, i) => h('th', { class: i === 2 ? 's' : '', text: x })))]),
          h('tbody', null, kq.bang.kinh.map((k) => h('tr', null, [h('td', null, [h('div', { text: { canh: 'Kính cánh', lan_can: 'Kính lan can' }[k.loai] || 'Kính ô fix' }), k.hinh ? h('div', { class: 'mo nho', text: k.hinh }) : null]), h('td', { text: k.rong + ' × ' + k.cao }), h('td', { class: 's', text: k.sl })]))),
        ])]));
        const bo_pk = kq.pk || { chon: [] }, co_gia = bo_pk.tong !== undefined;
        if (bo_pk.chon.length > 1) bang.appendChild(h('label', { class: 'hang', style: 'margin-top:10px' }, [h('span', { class: 'mo nho', text: 'Phụ kiện ' + bo_pk.hang }), h('select', { name: 'pk_bo', style: 'flex:1', onchange: (e) => { pk_bo = e.target.value; tinh(); } }, bo_pk.chon.map((x) => h('option', { value: x.id, selected: x.id === bo_pk.id ? 'selected' : null, text: x.ten })))]));
        if (kq.bang.pk && kq.bang.pk.length) bang.appendChild(h('div', { class: 'bang-cuon', style: 'margin-top:10px' }, [h('table', null, [
          h('thead', null, [h('tr', null, [h('th', { text: 'Phụ kiện ' + (bo_pk.hang || '') }), h('th', { class: 's', text: 'SL' })].concat(co_gia ? [h('th', { class: 's', text: 'Đơn giá' }), h('th', { class: 's', text: 'Thành tiền' })] : []))]),
          h('tbody', null, kq.bang.pk.map((x) => h('tr', null, [h('td', null, [h('div', { text: x.ten }), h('div', { class: 'mo nho', text: x.ma })]), h('td', { class: 's', text: x.sl })].concat(co_gia ? [h('td', { class: 's', text: x.gia ? tien(x.gia) : '—' }), h('td', { class: 's', text: x.gia ? tien(x.gia * x.sl) : '—' })] : [])))
            .concat(co_gia ? [h('tr', null, [h('td', { class: 'dam', colspan: '3', text: 'Cộng, chưa VAT' }), h('td', { class: 's dam', text: tien(bo_pk.tong) })])] : [])),
        ])]));
        if (kq.kg_kinh) bang.appendChild(h('div', { class: 'mo nho', style: 'margin-top:8px', text: 'Kính nặng khoảng ' + soVN(kq.kg_kinh, 0) + ' kg' }));
      } catch (e) { if (t === lan) loi.textContent = e.message; }
    };
    const doi = () => { clearTimeout(hen); hen = setTimeout(tinh, 250); };
    form.addEventListener('input', doi);
    const kyMoi = () => { const lc = !!lcCua(chonMau.value), cung = nhap.bo.filter((b) => (b.loai === 'lan_can') === lc); return cung.length ? kyTiep(cung[cung.length - 1].ky_hieu) : lc ? 'LC1' : 'D1'; };
    chonMau.addEventListener('change', () => { pk_bo = ''; datMau(chonMau.value); if (dang_ve) dienCua(dang_ve); else if (dang_sua < 0) o.ky_hieu.value = kyMoi(); doi(); });
    const dienCua = (c) => { if (!lcCua(chonMau.value)) { o.rong.value = c.rong || ''; o.cao.value = c.cao || ''; } else { o.dai.value = c.rong || ''; } o.so_luong.value = c.so_luong; o.ky_hieu.value = c.ky_hieu; o.vi_tri.value = c.vi_tri; };
    /** Đưa một cửa của hub vào ô nhập. Cùng ký hiệu đã vẽ rồi (tầng khác) thì chép theo, chỉ đổi kích thước, số bộ, vị trí. */
    const veCua = (c) => {
      dang_sua = -1; sua_ai = null; dang_ve = c;
      const giong = c.ky_hieu && nhap.bo.filter((b) => !b.loai && cung(b.ky_hieu, c.ky_hieu))[0];
      if (giong) ghiForm(giong);
      else if (!mauCua(chonMau.value) && r.mau.length) datMau(r.mau[0].ma);
      dienCua(c); nutThem.textContent = 'Thêm ' + (c.ky_hieu || 'bộ này'); veDs(); tinh();
    };
    // danh sách bộ trong đơn (nháp, lưu trên máy)
    const ds = h('ul', { class: 've-ds' });
    const nutThem = h('button', { class: 'nut chinh', text: 'Thêm vào đơn' });
    const bt = co('chu') ? khoiTien(() => ({ bo: nhap.bo })) : null, the_tien = bt ? h('div', { class: 'the' }, [h('h2', { style: 'margin:0 0 6px', text: 'Tính tiền' }), bt.el]) : null;
    const veDs = () => {
      if (bt) { the_tien.style.display = nhap.bo.length ? '' : 'none'; bt.tai(); }
      ds.textContent = '';
      nhap.bo.forEach((b, i) => {
        const m = b.loai === 'lan_can' ? lcCua('lc:' + b.he) : mauCua(b.ma_mau);
        const cd = b.loai === 'lan_can' ? ' · dài ' + b.dai + (Number(b.chenh) ? ' · chênh ' + b.chenh : '') + ' · cao ' + b.cao : ' · ' + b.rong + '×' + b.cao;
        ds.appendChild(h('li', { class: i === dang_sua ? 'chon' : '' }, [
          h('b', { text: b.ky_hieu || '—' }),
          h('span', { class: 'gian' }, [(m ? m.ten : b.ma_mau || 'Lan can') + cd + (Number(b.so_luong) > 1 ? ' · ' + b.so_luong + ' bộ' : ''), b.xem && b.xem.length ? h('div', { class: 'cam nho', text: '⚠ ' + b.xem.join(' · ') }) : null]),
          h('button', { class: 'nut nho', text: 'Sửa', onclick: () => { dang_sua = i; sua_ai = null; dang_ve = null; ghiForm(b); nutThem.textContent = 'Lưu bộ ' + (b.ky_hieu || ''); veDs(); tinh(); denForm(); } }),
          h('button', { class: 'nut nho nguy', text: 'Xoá', onclick: () => { nhap.bo.splice(i, 1); if (dang_sua === i) { dang_sua = -1; nutThem.textContent = 'Thêm vào đơn'; } luu(); veDs(); } }),
        ]));
      });
      nutGui.disabled = !nhap.bo.length;
      dem.textContent = nhap.bo.length ? nhap.bo.length + ' bộ' : 'Chưa có bộ nào';
      if (hub) veHub();
    };
    // ---- bản vẽ của hub: cửa hub gửi sang, gửi về
    const hub_ds = h('ul', { class: 've-ds' }), hub_dem = h('span', { class: 'mo nho' }), hub_tt = h('div', { class: 'mo nho', style: 'margin-top:8px' });
    const veHub = () => {
      const con = chuaVe();
      hub_ds.textContent = '';
      hub_dem.textContent = !hub.cua.length ? 'Hub không gửi cửa nào, cứ vẽ rồi gửi về' : con.length ? 'Còn ' + con.length + '/' + hub.cua.length + ' cửa chưa vẽ' : 'Đã vẽ đủ ' + hub.cua.length + ' cửa';
      con.forEach((c) => hub_ds.appendChild(h('li', { class: c === dang_ve ? 'chon' : '' }, [
        h('b', { text: c.ky_hieu || '—' }),
        h('span', { class: 'gian' }, [(c.rong || '?') + ' × ' + (c.cao || '?') + (c.so_luong > 1 ? ', ' + c.so_luong + ' bộ' : '') + (c.vi_tri ? ', ' + c.vi_tri : ''), c.ghi_chu ? h('div', { class: 'mo nho', text: c.ghi_chu }) : null]),
        h('button', { class: 'nut nho', text: 'Vẽ', onclick: () => { veCua(c); denForm(); } }),
      ])));
      hub_tt.textContent = '';
      if (hub.ban) hub_tt.appendChild(h('span', { text: 'Đã gửi về hub lần ' + hub.ban + ', ' + gio(hub.gui_luc) + ' (' + hub.gui_boi + '). Sửa gì thì gửi lại. ' }));
      if (hub.ban && hub.tra) hub_tt.appendChild(h('a', { href: hub.tra, text: 'Mở hub để lấy về' }));
      nutVe.disabled = !nhap.bo.length;
    };
    const conXem = async (nut) => {
      const ngo = nhap.bo.filter((b) => b.xem && b.xem.length);
      return !ngo.length || !!(await hoi('Còn ' + ngo.length + ' bộ AI dặn xem lại', ngo.map((b) => b.ky_hieu + ': ' + b.xem.join(', ')).join(' · ').slice(0, 400), nut));
    };
    const nutVe = h('button', { class: 'nut xanh to', name: 've_hub', text: 'Gửi về hub', onclick: async () => {
      if (!(await conXem('Đã xem, gửi về hub'))) return;
      const con = chuaVe();
      if (con.length && !(await hoi('Còn ' + con.length + ' cửa chưa vẽ', con.map((c) => c.ky_hieu || '—').join(', ').slice(0, 300) + '. Gửi trước phần đã vẽ, vẽ thêm rồi gửi lại được.', 'Vẫn gửi'))) return;
      nutVe.disabled = true;
      try { if (dang_luu) await dang_luu; Object.assign(hub, await goi(d_hub + '/gui', { bo: nhap.bo, sua: hub.sua, the: the })); bao('Đã gửi về hub'); } catch (e) { bao(e.message, true); }
      veHub();
    } });
    nutThem.onclick = async () => {
      const b = docForm();
      if (!b.ky_hieu) b.ky_hieu = kyMoi();
      try { const kq = await goi('/api/w/ve/tinh', { bo: b }); if (kq.loi.length) { bao(kq.loi[0], true); return; } } catch (e) { bao(e.message, true); return; }
      if (hub) b.tu = dang_sua >= 0 ? nhap.bo[dang_sua].tu : dang_ve ? dang_ve.id : tuCua(b);
      const tiep = !!dang_ve; dang_ve = null;
      if (dang_sua >= 0) { nhap.bo[dang_sua] = b; dang_sua = -1; nutThem.textContent = 'Thêm vào đơn'; } else { nhap.bo.push(b); if (sua_ai) { ai_ds = ai_ds.filter((x) => x !== sua_ai); sua_ai = null; veAi(); } }
      luu(); veDs(); bao('Đã thêm ' + b.ky_hieu);
      o.ky_hieu.value = kyTiep(b.ky_hieu);
      if (tiep) { const con = chuaVe(); if (con.length) veCua(con[0]); else { nutThem.textContent = 'Thêm vào đơn'; veDs(); } }
    };
    const tdon = h('input', { type: 'text', name: 'don', placeholder: 'VD: Nhà anh Tùng', value: nhap.don || '' });
    const tkhach = h('input', { type: 'text', name: 'khach', value: nhap.khach || '' });
    const tct = h('input', { type: 'text', name: 'cong_trinh', value: nhap.cong_trinh || '' });
    [tdon, tkhach, tct].forEach((x) => x.addEventListener('input', () => { nhap.don = tdon.value; nhap.khach = tkhach.value; nhap.cong_trinh = tct.value; luu(); }));
    const dem = h('span', { class: 'mo nho' });
    const nutGui = h('button', { class: hub ? 'nut' : 'nut xanh to', text: 'Gửi xưởng', onclick: async () => {
      if (!tdon.value.trim()) { bao('Nhập tên đơn', true); tdon.focus(); return; }
      if (!(await conXem('Đã xem, gửi xưởng'))) return;
      if (hub && !(await hoi('Gửi xưởng để sản xuất?', 'Chỉ bấm khi khách đã chốt cửa. Muốn đưa bản vẽ lên báo giá thì bấm Gửi về hub.', 'Gửi xưởng'))) return;
      nutGui.disabled = true;
      try {
        const kq = await goi('/api/w/ve/gui', { don: tdon.value.trim(), khach: tkhach.value.trim(), cong_trinh: tct.value.trim(), bo: nhap.bo });
        if (!hub) localStorage.removeItem(NHAP);
        bao('Đã gửi xưởng: ' + kq.ma);
        di('/don/' + kq.ma);
      } catch (e) { bao(e.message, true); nutGui.disabled = false; }
    } });
    // ---- nhờ AI vẽ: gõ / dán tin nhắn, thêm ảnh → danh sách bộ có hình để xem lại rồi mới thêm vào đơn
    let sua_ai = null, anh = [], dang_hoi = '';
    const khungForm = () => form.parentNode;
    const denForm = () => khungForm().scrollIntoView({ block: 'start' });
    const ai_kq = h('div', { class: 've-ai-kq' }), ai_loi = h('textarea', { name: 'ai_loi', rows: '3' }), ai_anh = h('div', { class: 've-ai-anh' }), ai_tt = h('span', { class: 'mo nho' });
    const nut_ai = h('button', { class: 'nut chinh', name: 'ai_gui' }), nut_moi = h('button', { class: 'nut', text: 'Làm danh sách mới', onclick: () => { ai_ds = []; ai_tin = ''; sua_ai = null; veAi(); } });
    const kyChua = (ky, lc) => { if (hub && ky) return ky; const co_roi = (k) => nhap.bo.some((b) => b.ky_hieu === k); if (ky && !co_roi(ky)) return ky; let k = ky || (lc ? 'LC1' : 'D1'); while (co_roi(k)) k = kyTiep(k); return k; };
    const veAnh = () => { ai_anh.textContent = ''; anh.forEach((a, i) => ai_anh.appendChild(h('button', { class: 've-ai-a', title: 'Bỏ ảnh', onclick: () => { anh.splice(i, 1); veAnh(); } }, [h('img', { src: a, alt: 'Ảnh ' + (i + 1) }), h('span', { text: '×' })]))); };
    const themAnh = async (ds_f) => { for (const f of ds_f) { if (anh.length >= 4) { bao('Mỗi lần tối đa 4 ảnh', true); break; } try { anh.push(await thuNho(f)); } catch (e) { bao(e.message, true); } } veAnh(); };
    const tep_anh = h('input', { type: 'file', name: 'ai_anh', accept: 'image/*', multiple: 'multiple', style: 'display:none', onchange: async (ev) => { await themAnh(Array.from(ev.target.files || [])); ev.target.value = ''; } });
    ai_loi.addEventListener('paste', (ev) => { const f = Array.from((ev.clipboardData && ev.clipboardData.files) || []).filter((x) => /^image\//.test(x.type)); if (f.length) { ev.preventDefault(); themAnh(f); } });
    const veAi = () => {
      ai_kq.textContent = '';
      nut_ai.textContent = dang_hoi ? 'Dừng' : ai_ds.length ? 'Nhờ AI sửa' : 'Nhờ AI vẽ';
      nut_moi.style.display = ai_ds.length && !dang_hoi ? '' : 'none';
      ai_loi.placeholder = ai_ds.length ? 'Cần sửa gì thì gõ tiếp. VD: bộ D2 đổi thành 4 cánh, cao 2400' : 'Dán tin nhắn của khách hoặc tả bằng lời. VD: 3 cửa sổ lùa 2 cánh 1200x1400 phòng ngủ, 1 cửa đi 4 cánh 2800x2600 có ô thoáng 500';
      if (ai_tin) ai_kq.appendChild(h('div', { class: 've-ai-tin', text: ai_tin }));
      ai_ds.forEach((x) => {
        const b = x.bo, hinh_nho = h('div', { class: 've-ai-h' }); if (x.loi.length) hinh_nho.textContent = '?'; else hinh_nho.innerHTML = x.svg || '';
        const m = b.loai ? lcCua('lc:' + b.he) : mauCua(b.ma_mau);
        ai_kq.appendChild(h('div', { class: 've-ai-bo' }, [hinh_nho, h('div', { class: 'gian' }, [
          h('div', null, [h('b', { text: (b.ky_hieu ? b.ky_hieu + ' · ' : '') + (m ? m.ten : b.ma_mau) }), Number(b.so_luong) > 1 ? ' · ' + b.so_luong + ' bộ' : '']),
          h('div', { class: 'nho', text: (b.loai ? 'Dài ' + (b.dai || '?') + (b.chenh ? ' · chênh ' + b.chenh : '') + ' · cao ' + (b.cao || '?') : (b.rong || '?') + ' × ' + (b.cao || '?') + (b.cao_tren ? ' · ô trên ' + b.cao_tren : '') + (b.b1 ? ' · ' + m.nhan_b1.replace(' (mm)', '').toLowerCase() + ' ' + b.b1 : '') + (b.cao_do ? ' · đố cánh ' + b.cao_do : '')) + (b.vi_tri ? ' · ' + b.vi_tri : '') + (b.kinh ? ' · ' + b.kinh : '') }),
          b.loai ? null : h('div', { class: 'mo nho', text: x.ten_he }),
          x.loi.length ? h('div', { class: 'do nho', text: x.loi[0] }) : null,
          x.xem.concat(x.loi.length ? [] : x.luu_y).map((s) => h('div', { class: 'cam nho', text: '⚠ ' + s })),
        ].reduce((a, c) => a.concat(c), [])), h('div', { class: 've-ai-nut' }, [
          h('button', { class: 'nut nho', text: 'Sửa', onclick: () => { dang_sua = -1; dang_ve = null; nutThem.textContent = 'Thêm vào đơn'; sua_ai = x; ghiForm(b); if (!b.ky_hieu) o.ky_hieu.value = kyMoi(); veDs(); tinh(); denForm(); } }),
          h('button', { class: 'nut nho nguy', text: 'Bỏ', onclick: () => { ai_ds = ai_ds.filter((y) => y !== x); if (sua_ai === x) sua_ai = null; veAi(); } }),
        ])]));
      });
      const duoc = ai_ds.filter((x) => !x.loi.length);
      if (duoc.length) ai_kq.appendChild(h('div', { class: 'hang' }, [h('span', { class: 'gian mo nho', text: duoc.length < ai_ds.length ? (ai_ds.length - duoc.length) + ' bộ thiếu số, bấm Sửa để điền' : '' }), h('button', { class: 'nut xanh', name: 'ai_them', text: 'Thêm ' + duoc.length + ' bộ vào đơn', onclick: () => {
        duoc.forEach((x) => { const b = Object.assign({}, x.bo, { ky_hieu: kyChua(x.bo.ky_hieu, !!x.bo.loai), xem: x.xem }); if (hub) b.tu = tuCua(b); nhap.bo.push(b); });
        if (duoc.indexOf(sua_ai) >= 0) sua_ai = null;
        ai_ds = ai_ds.filter((x) => x.loi.length); ai_tin = ''; luu(); veDs(); veAi(); o.ky_hieu.value = kyMoi(); bao('Đã thêm ' + duoc.length + ' bộ');
      } })]));
    };
    const cho = (ms) => new Promise((x) => setTimeout(x, ms));
    nut_ai.onclick = async () => {
      if (dang_hoi) { const v = dang_hoi; if (v !== 'gui') goi('/api/w/ve/ai/' + v + '/dung', {}).catch(() => {}); return; }
      if (!ai_loi.value.trim() && !anh.length) { ai_loi.focus(); return; }
      dang_hoi = 'gui'; veAi(); const bat_dau = Date.now(), nhip = setInterval(() => { ai_tt.textContent = 'AI đang đọc… ' + Math.round((Date.now() - bat_dau) / 1000) + ' giây'; }, 500);
      try {
        dang_hoi = (await goi('/api/w/ve/ai', { loi_ta: ai_loi.value, anh: anh, truoc: ai_ds.map((x) => x.bo), nho: { he: docHe(), dong: docDong(), lan_can: docNho() } })).viec;
        let kq = null, rot = 0;
        while (!kq || !kq.xong) { await cho(2000); try { kq = await goi('/api/w/ve/ai/' + dang_hoi); rot = 0; } catch (e) { if (!S.nguoi || /hết hạn/.test(e.message) || ++rot > 5) throw e; } } // rớt mạng chốc lát thì hỏi lại
        if (kq.hong) throw new Error(kq.hong);
        ai_ds = kq.bo; ai_tin = [kq.tra_loi].concat(kq.chua_ve_duoc.map((s) => 'Chưa vẽ được: ' + s)).filter(Boolean).join('\n'); sua_ai = null;
        if (kq.khach && !tkhach.value) { tkhach.value = nhap.khach = kq.khach; luu(); }
        if (kq.cong_trinh && !tct.value) { tct.value = nhap.cong_trinh = kq.cong_trinh; luu(); }
        ai_loi.value = ''; anh = []; veAnh();
      } catch (e) { bao(e.message, true); }
      clearInterval(nhip); ai_tt.textContent = ''; dang_hoi = ''; veAi();
    };
    if (r.ai) vung.appendChild(h('div', { class: 'the ve-ai' }, [h('h2', { text: 'Nhờ AI vẽ' }), ai_loi, ai_anh, h('div', { class: 'hang' }, [tep_anh, h('button', { class: 'nut', text: 'Thêm ảnh', onclick: () => tep_anh.click() }), hub && hub.cua.length ? h('button', { class: 'nut', name: 'ai_cua', text: 'Lấy cửa hub gửi', onclick: () => { ai_loi.value = chuaVe().map((c) => 'Bộ ' + c.ky_hieu + ': rộng ' + (c.rong || '?') + ' cao ' + (c.cao || '?') + ', ' + c.so_luong + ' bộ' + (c.vi_tri ? ', vị trí ' + c.vi_tri : '') + (c.ghi_chu ? ', ' + c.ghi_chu : '')).join('\n'); ai_loi.focus(); } }) : null, nut_moi, ai_tt, h('span', { class: 'gian' }), nut_ai]), ai_kq]));
    else if (co('chu')) vung.appendChild(h('div', { class: 'mo nho ve-ai-tat' }, ['Muốn AI đọc tin nhắn, ảnh phác rồi tự điền bộ cửa: ', lien('/cai-dat', 'nhập khoá AI trong Cài đặt')]));
    if (hub) vung.appendChild(h('div', { class: 'the ve-hub' }, [h('div', { class: 'hang' }, [h('h2', { style: 'margin:0', text: 'Cửa hub gửi sang' }), hub_dem]), hub_ds]));
    vung.appendChild(h('div', { class: 've-luoi' }, [
      h('div', { class: 'the' }, [form, goi_y, h('div', { class: 'hang', style: 'margin-top:12px' }, [loi, h('span', { class: 'gian' }), nutThem])]),
      h('div', { class: 'the' }, [hinh, bang]),
    ]));
    vung.appendChild(h('div', { class: 'the' }, [
      h('div', { class: 'hang' }, [h('h2', { style: 'margin:0', text: 'Đơn đang vẽ' }), dem, h('span', { class: 'gian' }), nap_he, nutNap]),
      ds,
      h('div', { class: 'luoi2', style: 'margin-top:10px' }, [h('div', null, [h('label', { text: 'Tên đơn' }), tdon]), h('div', null, [h('label', { text: 'Khách' }), tkhach]), h('div', null, [h('label', { text: 'Công trình' }), tct])]),
      hub ? hub_tt : null,
      h('div', { class: 'hang', style: 'margin-top:12px' }, [h('span', { class: 'gian' }), nutGui, hub ? nutVe : null]),
    ]));
    if (bt) vung.appendChild(the_tien);
    datMau(r.mau.length ? r.mau[0].ma : 'lc:' + ds_lc[0].id);
    o.ky_hieu.value = kyMoi();
    o.so_luong.value = 1;
    veDs(); veAi(); tinh();
    if (hub && chuaVe().length) veCua(chuaVe()[0]);
  }

  // ------------------------------------------------------------------ điều hướng
  async function ve() {
    if (!S.nguoi) return veVao();
    const p = location.pathname;
    let m;
    if ((m = p.match(/^\/don\/(C\d{6}-\d+)$/))) return veDon(m[1]);
    if (p === '/don') return veDsDon();
    if (p === '/ve') return veVe();
    if (p === '/bao-cao') return veBaoCao();
    if (p === '/nguoi') return veNguoi();
    if (p === '/cai-dat') return veCaiDat();
    return veViec();
  }
  setInterval(() => {
    if (S.nguoi && !document.hidden && !document.querySelector('.phu') && (location.pathname === '/' || location.pathname === '/viec')) veViec();
  }, 25000);
  (async () => {
    try {
      const r = await goi('/api/trang-thai');
      if (!r.co_nguoi) return veVao(true);
      if (!r.nguoi) return veVao();
      S.nguoi = r.nguoi; await napToi(); ve();
    } catch (e) { app.textContent = 'Không kết nối được máy chủ: ' + e.message; }
  })();
})();
