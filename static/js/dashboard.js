/* Dashboard behaviour shared by student, instructor and admin workspaces. */
(function () {
  const user = window.CURRENT_USER || {};

  function esc(value) {
    return App.escapeHtml(value);
  }

  function parseData(el, key) {
    const raw = el.getAttribute("data-" + key);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (error) { return null; }
  }

  function avatar(name, square) {
    return '<span class="avatar ' + (square ? "square" : "") + '">' + esc(App.initials(name)) + "</span>";
  }

  /* ---------------------------------------------------------
     Class details, attendance calendar, excuses
     --------------------------------------------------------- */
  function monthLabel(ym) {
    const parts = ym.split("-");
    const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, 1);
    return d.toLocaleString(undefined, { month: "long", year: "numeric" });
  }
  function shiftMonth(ym, delta) {
    const parts = ym.split("-");
    const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1 + delta, 1);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  }
  function todayYMD() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function renderCalendarGrid(ym, days, filter, canEdit, onPickDay, schedules) {
    const parts = ym.split("-");
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const startDow = first.getDay(); // 0=Sun
    const total = last.getDate();
    const today = todayYMD();
    const dows = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const schedSet = new Set();
    (schedules || []).forEach(function (sch) { const d = Number(sch.day_of_week); if (!isNaN(d)) schedSet.add((d + 1) % 7); });
    let html = '<div class="att-cal-grid">';
    dows.forEach(function (d) { html += '<div class="att-cal-dow">' + d + "</div>"; });
    for (let i = 0; i < startDow; i++) html += '<div class="att-day void"></div>';
    for (let day = 1; day <= total; day++) {
      const ymd = year + "-" + String(month + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
      const rec = days[ymd];
      const st = rec ? rec.status : "";
      const hidden = filter && filter !== "all" && st !== filter;
      const classes = ["att-day"];
      const isSched = schedSet.size === 0 || schedSet.has(new Date(year, month, day).getDay());
      classes.push(isSched ? "sched" : "no-sched");
      if (st) classes.push("status-" + st);
      if (ymd === today) classes.push("today");
      if (canEdit && isSched) classes.push("editable");
      if (hidden) classes.push("void");
      const label = st ? st.charAt(0).toUpperCase() + st.slice(1) : "";
      html += '<div class="' + classes.join(" ") + '" data-cal-date="' + ymd + '" data-cal-status="' + esc(st) + '">';
      if (!hidden) {
        html += '<div class="num">' + day + "</div>";
        if (st) html += '<div class="att-mark">' + esc(label) + "</div>";
      }
      html += "</div>";
    }
    html += "</div>";
    return html;
  }

  function renderPerf(summary) {
    const total = summary.total || 0;
    const pct = function (n) { return total ? Math.round((n / total) * 100) : 0; };
    const bar = function (k, n) { return total ? '<div class="b-' + k + '" style="width:' + ((n / total) * 100) + '%"></div>' : ""; };
    return '' +
      '<div class="att-perf">' +
        '<div class="stat-card"><div><div class="stat-value" style="color:#4ade80">' + summary.present + '</div><div class="stat-label">Present (' + pct(summary.present) + '%)</div></div></div>' +
        '<div class="stat-card"><div><div class="stat-value" style="color:#facc15">' + summary.late + '</div><div class="stat-label">Late (' + pct(summary.late) + '%)</div></div></div>' +
        '<div class="stat-card"><div><div class="stat-value" style="color:#f87171">' + summary.absent + '</div><div class="stat-label">Absent (' + pct(summary.absent) + '%)</div></div></div>' +
        '<div class="stat-card"><div><div class="stat-value" style="color:#60a5fa">' + summary.excused + '</div><div class="stat-label">Excused (' + pct(summary.excused) + '%)</div></div></div>' +
      '</div>' +
      '<div class="att-perf-bar">' + bar("present", summary.present) + bar("late", summary.late) + bar("absent", summary.absent) + bar("excused", summary.excused) + '</div>' +
      '<div class="muted small" style="margin-top:4px">Performance based on ' + total + ' recorded day(s) in this class.</div>';
  }

  async function showClassModal(info, prevState) {
    if (!info) return;
    const isStaff = user.role === "instructor" || user.role === "admin";
    const now = new Date();
    const curMonth = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
    const state = Object.assign({
      classId: info.id,
      info: info,
      month: curMonth,
      filter: "all",
      studentId: isStaff ? null : user.id,
      studentName: isStaff ? "" : (user.full_name || user.username),
      students: [],
      days: {},
      summary: { present: 0, late: 0, absent: 0, excused: 0, total: 0 },
      excuses: [],
      announcements: [],
      tab: "announcements",
    }, prevState || {}, { classId: info.id, info: info });

    const DAY_SHORT = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const schedText = (info.schedules || []).map(function (s) {
      const dn = DAY_SHORT[Number(s.day_of_week)] || s.day_name || '';
      return dn + ' ' + esc(s.present_time || '') + '-' + esc(s.end_time || '') + ' (late ' + esc(s.late_time || '') + ')';
    }).join(', ');

    const body =
      '<div class="att-cal" id="classWorkspace">' +
        '<div class="muted small">Code: <button type="button" class="code-chip" data-copy="' + esc(info.code) + '">' + esc(info.code) + '</button>' +
        ' &middot; Section: ' + esc(info.section || "General") +
        ' &middot; Instructor: ' + esc(info.instructor_name || "Unassigned") + '</div>' +
        (schedText ? '<div class="muted small"><strong>Schedule:</strong> ' + schedText + '</div>' : '') +
        '<div class="tab-group" id="classWsTabs">' +
          '<button type="button" class="tab-btn active" data-ws-tab="announcements">Announcements</button>' +
          '<button type="button" class="tab-btn" data-ws-tab="calendar">Attendance</button>' +
          '<button type="button" class="tab-btn" data-ws-tab="excuses">Excuse letters</button>' +
        '</div>' +
        '<div id="wsAnnouncementsPane"></div>' +
        '<div id="wsCalendarPane" hidden></div>' +
        '<div id="wsExcusesPane" hidden></div>' +
      '</div>';

    const actions = [
      { label: "Copy code", className: "btn-tonal", close: false, onClick: function () { App.copyText(info.code); } }
    ];
    if (user.role === "instructor") {
      actions.push({
        label: "Start attendance",
        className: "btn-primary",
        close: false,
        onClick: async function (btn) {
          if (btn) { btn.disabled = true; btn.textContent = "Starting..."; }
          const res = await App.api("/api/attendance/session", { method: "POST", body: { action: "start", class_id: info.id } });
          if (res.ok) {
            App.toast("Attendance started for " + (info.name || "this class") + ".", "success");
            App.closeModal();
            const sel = document.getElementById("attendanceClassSelect");
            if (sel) { sel.value = String(info.id); }
            if (typeof App.showPage === "function") App.showPage("camera");
            window.dispatchEvent(new CustomEvent("attendance:refresh"));
          } else {
            if (btn) { btn.disabled = false; btn.textContent = "Start attendance"; }
            App.toast((res.data && (res.data.error || res.data.detail)) || "Could not start attendance.", "error");
          }
        }
      });
    }
    if (isStaff) {
      actions.push({ label: "Edit class", className: "btn-outline", close: false, onClick: function () { App.closeModal(); showEditClass(info); } });
    }
    actions.push({ label: "Close", className: "btn-outline" });

    App.openModal({ title: info.name || "Class", body: body, actions: actions, size: "xwide" });

    async function loadStudents() {
      if (!isStaff) return;
      const res = await App.api("/api/classes/" + state.classId + "/students");
      // GET /api/classes/{cid}/students returns a list; tolerate {students:[...]} too.
      if (res.ok && Array.isArray(res.data)) state.students = res.data;
      else if (res.ok && res.data && Array.isArray(res.data.students)) state.students = res.data.students;
      else state.students = [];
      // Refresh student picker if it's currently rendered.
      if (document.getElementById("wsStudentList")) renderStudentList("");
      if (document.getElementById("wsStudentSelect")) renderStudentSelect();
    }

    async function loadCalendar() {
      if (!state.studentId) return;
      const res = await App.api("/api/classes/" + state.classId + "/attendance/calendar?month=" + encodeURIComponent(state.month) + "&student_id=" + state.studentId);
      if (res.ok && res.data) {
        state.days = res.data.days || {};
        state.summary = res.data.summary || state.summary;
        if (res.data.student) state.studentName = res.data.student.full_name;
      }
    }

    async function loadExcuses() {
      const q = isStaff ? (state.studentId ? "?student_id=" + state.studentId : "") : "";
      const res = await App.api("/api/classes/" + state.classId + "/excuses" + q);
      if (res.ok && res.data && res.data.excuses) state.excuses = res.data.excuses;
      else state.excuses = [];
    }

    function renderCalendarPane() {
      const pane = document.getElementById("wsCalendarPane");
      if (!pane) return;
      const canEdit = isStaff && !!state.studentId;
      let html = "";

      if (isStaff) {
        html += '<div class="att-student-picker">' +
          '<div class="input-shell"><select id="wsStudentSelect"><option value="">Select a student…</option></select></div>' +
          '<div class="input-shell"><input id="wsStudentSearch" type="search" placeholder="Search student name or username..." autocomplete="off"></div>' +
          '<span class="muted small">' + (state.studentId ? "Viewing: <strong>" + esc(state.studentName) + "</strong>" : "Select a student to view their calendar") + '</span>' +
        '</div>' +
        '<div class="att-student-list" id="wsStudentList" hidden></div>';
      } else {
        html += '<div class="muted small">Your attendance record for this class. Click a day to submit an excuse letter.</div>';
      }

      html += '<div class="att-filters" id="wsFilters">' +
        filterBtn("all", "All") + filterBtn("present", "Present") + filterBtn("late", "Late") + filterBtn("absent", "Absent") + filterBtn("excused", "Excused") +
      '</div>';

      html += '<div id="wsPerf">' + (state.studentId ? renderPerf(state.summary) : '<div class="empty-state">Select a student to see performance.</div>') + '</div>';

      html += '<div class="att-cal-head">' +
        '<h3>' + esc(state.studentName || "Attendance calendar") + '</h3>' +
        '<div class="att-cal-nav">' +
          '<button type="button" class="btn btn-outline btn-sm" id="wsPrevMonth">&#9664;</button>' +
          '<div class="att-cal-month" id="wsMonthLabel">' + esc(monthLabel(state.month)) + '</div>' +
          '<button type="button" class="btn btn-outline btn-sm" id="wsNextMonth">&#9654;</button>' +
        '</div>' +
      '</div>';

      html += '<div id="wsCalGrid">' + (state.studentId ? renderCalendarGrid(state.month, state.days, state.filter, !!state.studentId, null, (state.info && state.info.schedules) || []) : '<div class="empty-state">Select a student to view their attendance calendar.</div>') + '</div>';
      html += '<div class="att-legend"><span><i class="att-dot present"></i>Present</span><span><i class="att-dot late"></i>Late</span><span><i class="att-dot absent"></i>Absent</span><span><i class="att-dot excused"></i>Excused</span></div>';
      if (canEdit) html += '<div class="muted small">Click a day to edit this student\'s attendance status.</div>';
      if (!isStaff) html += '<div class="muted small">Legend: green = present, yellow = late, red = absent, blue = excused. Click a day to send an excuse letter for that date.</div>';

      pane.innerHTML = html;
      bindCalendarPane();
      renderStudentSelect();
    }

    function renderStudentSelect() {
      const sel = document.getElementById("wsStudentSelect");
      if (!sel) return;
      sel.innerHTML = '<option value="">Select a student…</option>' + state.students.map(function (s) {
        const active = String(s.id) === String(state.studentId) ? " selected" : "";
        const label = esc(s.full_name || s.username || "") + (s.username ? " (" + esc(s.username) + ")" : "");
        return '<option value="' + s.id + '"' + active + '>' + label + '</option>';
      }).join("");
    }

    function filterBtn(value, label) {
      const active = state.filter === value ? " active" : "";
      const fcls = value !== "all" ? " f-" + value : "";
      return '<button type="button" class="att-filter-btn' + fcls + active + '" data-filter="' + value + '">' + label + '</button>';
    }

    function renderStudentList(filterText) {
      const list = document.getElementById("wsStudentList");
      if (!list) return;
      const q = (filterText || "").toLowerCase().trim();
      const filtered = state.students.filter(function (s) {
        if (!q) return true;
        return (s.full_name || "").toLowerCase().indexOf(q) >= 0 || (s.username || "").toLowerCase().indexOf(q) >= 0 || (s.gmail || "").toLowerCase().indexOf(q) >= 0;
      });
      if (filtered.length === 0) {
        list.innerHTML = '<div class="empty-state" style="padding:14px">No students found.</div>';
        return;
      }
      list.innerHTML = filtered.map(function (s) {
        const active = s.id === state.studentId ? " active" : "";
        return '<div class="att-student-row' + active + '" data-student-id="' + s.id + '">' +
          '<div><div class="name">' + esc(s.full_name) + '</div><div class="sub">' + esc(s.username) + (s.section ? " &middot; " + esc(s.section) : "") + '</div></div>' +
          '<span class="pill">' + (s.has_face ? "Face OK" : "No face") + '</span>' +
        '</div>';
      }).join("");
      list.querySelectorAll("[data-student-id]").forEach(function (row) {
        row.addEventListener("click", async function () {
          state.studentId = parseInt(row.getAttribute("data-student-id"), 10);
          const st = state.students.find(function (x) { return x.id === state.studentId; });
          state.studentName = st ? st.full_name : "";
          await loadCalendar();
          renderCalendarPane();
          if (state.tab === "excuses") { await loadExcuses(); renderExcusesPane(); }
        });
      });
    }

    function bindCalendarPane() {
      const prev = document.getElementById("wsPrevMonth");
      const next = document.getElementById("wsNextMonth");
      if (prev) prev.addEventListener("click", async function () { state.month = shiftMonth(state.month, -1); await loadCalendar(); renderCalendarPane(); });
      if (next) next.addEventListener("click", async function () { state.month = shiftMonth(state.month, 1); await loadCalendar(); renderCalendarPane(); });

      document.querySelectorAll("#wsFilters [data-filter]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.filter = btn.getAttribute("data-filter");
          renderCalendarPane();
        });
      });

      const search = document.getElementById("wsStudentSearch");
      if (search) {
        search.addEventListener("input", function () { renderStudentList(search.value); });
        renderStudentList("");
      }

      const studentSel = document.getElementById("wsStudentSelect");
      if (studentSel) {
        studentSel.addEventListener("change", async function () {
          if (!studentSel.value) {
            state.studentId = null; state.studentName = "";
            await loadCalendar(); renderCalendarPane();
            if (state.tab === "excuses") { await loadExcuses(); renderExcusesPane(); }
            return;
          }
          state.studentId = parseInt(studentSel.value, 10);
          const st = state.students.find(function (x) { return String(x.id) === String(state.studentId); });
          state.studentName = st ? (st.full_name || st.username) : "";
          await loadCalendar();
          renderCalendarPane();
          if (state.tab === "excuses") { await loadExcuses(); renderExcusesPane(); }
        });
      }

      document.querySelectorAll("#wsCalGrid [data-cal-date]").forEach(function (cell) {
        cell.addEventListener("click", function () {
          if (cell.classList.contains("void") || cell.classList.contains("no-sched")) return;
          const ymd = cell.getAttribute("data-cal-date");
          const current = cell.getAttribute("data-cal-status") || "";
          if (isStaff) {
            if (!state.studentId) return;
            openEditDay(ymd, current);
          } else {
            openSubmitExcuse(ymd, current);
          }
        });
      });
    }

    function openEditDay(ymd, current) {
      const opts = ["present", "late", "absent", "excused", "clear"];
      const body = '<div class="field"><label>Date</label><div class="input-shell"><input type="text" value="' + esc(ymd) + '" disabled></div></div>' +
        '<div class="field"><label for="wsStatusSel">Status</label><div class="input-shell"><select id="wsStatusSel">' +
        opts.map(function (o) { const sel = (o === current) || (!current && o === "clear"); return '<option value="' + o + '"' + (sel ? " selected" : "") + '>' + (o === "clear" ? "Clear / No record" : o.charAt(0).toUpperCase() + o.slice(1)) + '</option>'; }).join("") +
        '</select></div></div>';
      App.openModal({
        title: "Edit attendance - " + esc(state.studentName),
        body: body,
        actions: [
          { label: "Cancel", className: "btn-outline", close: false, onClick: function () { showClassModal(info, state); } },
          { label: "Save", className: "btn-primary", close: false, onClick: async function () {
            const status = document.getElementById("wsStatusSel").value;
            const res = await App.api("/api/classes/" + state.classId + "/attendance/calendar", {
              method: "PUT",
              body: { student_id: state.studentId, date: ymd, status: status }
            });
            if (res.ok) { App.toast(res.data.message || "Updated.", "success"); App.closeModal(); showClassModal(info, state); }
            else { App.toast((res.data && res.data.error) || "Could not update.", "error"); }
          } }
        ],
        size: "wide"
      });
      // restore context by reopening main modal on cancel/save - simple approach
    }

    function openSubmitExcuse(ymd, current) {
      const existing = state.excuses.find(function (e) { return e.date === ymd; });
      const noteVal = existing ? existing.note : "";
      const statusMsg = existing ? '<div class="muted small">Current excuse status: <span class="excuse-status ' + esc(existing.status) + '">' + esc(existing.status) + '</span></div>' : '';
      const body = '<div class="field"><label>Date</label><div class="input-shell"><input type="text" value="' + esc(ymd) + '" disabled></div></div>' +
        statusMsg +
        '<div class="field"><label for="wsExcuseNote">Excuse letter / reason</label><div class="input-shell"><textarea id="wsExcuseNote" rows="5" placeholder="Explain why you were absent/late...">' + esc(noteVal) + '</textarea></div></div>' +
        '<div class="muted small">Your excuse will be marked as <strong>Waiting for approval</strong> until your instructor reviews it.</div>';
      App.openModal({
        title: "Submit excuse letter",
        body: body,
        actions: [
          { label: "Cancel", className: "btn-outline", close: false, onClick: function () { showClassModal(info, state); } },
          { label: "Submit excuse", className: "btn-primary", close: false, onClick: async function (btn) {
            const note = document.getElementById("wsExcuseNote").value.trim();
            if (!note) { App.toast("Please write your excuse letter.", "error"); return; }
            if (btn) { btn.disabled = true; btn.textContent = "Sending..."; }
            const res = await App.api("/api/classes/" + state.classId + "/excuses", {
              method: "POST",
              body: { date: ymd, note: note }
            });
            if (res.ok) { App.toast(res.data.message || "Excuse submitted.", "success"); App.closeModal(); showClassModal(info, state); }
            else { if (btn) { btn.disabled = false; btn.textContent = "Submit excuse"; } App.toast((res.data && (res.data.error || res.data.detail)) || "Could not submit excuse.", "error"); }
          } }
        ],
        size: "wide"
      });
    }

    async function renderExcusesPane() {
      const pane = document.getElementById("wsExcusesPane");
      if (!pane) return;
      await loadExcuses();
      let html = "";
      if (isStaff) {
        html += '<div class="muted small">' + (state.studentId ? 'Excuse letters for <strong>' + esc(state.studentName) + '</strong>.' : 'Showing excuse letters for all students in this class. Select a student in the Calendar tab to filter.') + '</div>';
      } else {
        html += '<div class="muted small">Your excuse letters for this class. Status shows whether your instructor approved them.</div>';
      }
      if (!state.excuses.length) {
        html += '<div class="empty-state">No excuse letters yet.</div>';
      } else {
        html += '<div class="excuse-list">';
        state.excuses.forEach(function (ex) {
          const st = ex.status || "pending";
          const stLabel = st === "pending" ? "Waiting for approval" : (st.charAt(0).toUpperCase() + st.slice(1));
          html += '<div class="excuse-card">' +
            '<div class="excuse-head"><div><div class="excuse-date">' + esc(ex.date) + (isStaff ? ' &middot; ' + esc(ex.student_name || '') : '') + '</div></div>' +
            '<span class="excuse-status ' + esc(st) + '">' + esc(stLabel) + '</span></div>' +
            '<div class="excuse-note">' + esc(ex.note) + '</div>' +
            '<div class="excuse-meta">Submitted ' + esc((ex.created_at || '').slice(0, 10)) + '</div>';
          if (isStaff && st === "pending") {
            html += '<div class="excuse-actions">' +
              '<button type="button" class="btn btn-primary btn-sm" data-excuse-action="approve" data-excuse-id="' + ex.id + '">Approve</button>' +
              '<button type="button" class="btn btn-danger-outline btn-sm" data-excuse-action="deny" data-excuse-id="' + ex.id + '">Deny</button>' +
            '</div>';
          }
          html += '</div>';
        });
        html += '</div>';
      }
      pane.innerHTML = html;
      pane.querySelectorAll("[data-excuse-action]").forEach(function (btn) {
        btn.addEventListener("click", async function () {
          const id = btn.getAttribute("data-excuse-id");
          const action = btn.getAttribute("data-excuse-action");
          const oldText = btn.textContent;
          btn.disabled = true;
          btn.textContent = action === "approve" ? "Approving..." : "Denying...";
          const res = await App.api("/api/classes/" + state.classId + "/excuses/" + id, { method: "PUT", body: { action: action } });
          if (res.ok) { App.toast(res.data.message || "Updated.", "success"); await renderExcusesPane(); await loadCalendar(); renderCalendarPane(); }
          else { App.toast((res.data && (res.data.error || res.data.detail)) || "Could not update.", "error"); btn.disabled = false; btn.textContent = oldText; }
        });
      });
    }

    function annDate(v) {
      if (v == null || v === "") return "";
      // Backend sends created_at as epoch seconds (number); also tolerate ISO strings.
      if (typeof v === "number" || /^\d+(\.\d+)?$/.test(String(v))) {
        const d = new Date(Number(v) * 1000);
        if (!isNaN(d.getTime())) return d.toLocaleDateString();
      }
      return String(v).slice(0, 10);
    }

    async function loadAnnouncements() {
      const res = await App.api("/api/classes/" + state.classId + "/announcements");
      // @classes_router.get("/{cid}/announcements") returns a list; also accept {announcements:[...]}.
      const arr = Array.isArray(res.data) ? res.data : (res.data && Array.isArray(res.data.announcements) ? res.data.announcements : []);
      if (res.ok) state.announcements = arr; else state.announcements = [];
    }

    async function renderAnnouncementsPane() {
      const pane = document.getElementById("wsAnnouncementsPane");
      if (!pane) return;
      await loadAnnouncements();
      const canPost = user.role === "admin" || user.role === "instructor";
      let html = '<div class="muted small">Class announcements and updates.</div>';
      if (canPost) {
        html += '<div class="section-card" style="padding:14px;margin:10px 0">' +
          '<div class="field"><label for="wsAnnTitle">Title</label><div class="input-shell"><input id="wsAnnTitle" type="text" placeholder="Announcement title"></div></div>' +
          '<div class="field"><label for="wsAnnBody">Message</label><div class="input-shell"><textarea id="wsAnnBody" rows="4" placeholder="Write an announcement for this class..."></textarea></div></div>' +
          '<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn btn-primary btn-sm" id="wsAnnPostBtn">Post announcement</button></div>' +
        '</div>';
      }
      if (!state.announcements.length) {
        html += '<div class="empty-state">No announcements yet.</div>';
      } else {
        html += '<div class="excuse-list">';
        state.announcements.forEach(function (a) {
          html += '<div class="excuse-card">' +
            '<div class="excuse-head"><div><div class="excuse-date">' + esc(a.title || "Announcement") + '</div>' +
            '<div class="muted small">' + esc(a.instructor_name || "Instructor") + ' &middot; ' + esc(annDate(a.created_at)) + '</div></div>' +
            (canPost ? '<button type="button" class="btn btn-danger-outline btn-sm" data-ann-del="' + a.id + '">Delete</button>' : '') +
            '</div>' +
            '<div class="excuse-note">' + esc(a.body || "") + '</div>' +
          '</div>';
        });
        html += '</div>';
      }
      pane.innerHTML = html;
      const postBtn = document.getElementById("wsAnnPostBtn");
      if (postBtn) {
        postBtn.addEventListener("click", async function () {
          const title = (document.getElementById("wsAnnTitle").value || "").trim();
          const bodyText = (document.getElementById("wsAnnBody").value || "").trim();
          if (!title || !bodyText) { App.toast("Title and message are required.", "error"); return; }
          postBtn.disabled = true;
          const oldText = postBtn.textContent;
          postBtn.textContent = "Posting...";
          const res = await App.api("/api/classes/" + state.classId + "/announcements", { method: "POST", body: { title: title, body: bodyText } });
          postBtn.disabled = false;
          postBtn.textContent = oldText;
          if (res.ok) { App.toast("Announcement posted.", "success"); await renderAnnouncementsPane(); }
          else { App.toast((res.data && (res.data.error || res.data.detail)) || "Could not post announcement.", "error"); }
        });
      }
      pane.querySelectorAll("[data-ann-del]").forEach(function (btn) {
        btn.addEventListener("click", async function () {
          if (!window.confirm("Delete this announcement?")) return;
          const id = btn.getAttribute("data-ann-del");
          btn.disabled = true;
          const res = await App.api("/api/classes/" + state.classId + "/announcements/" + id, { method: "DELETE" });
          if (res.ok) { App.toast("Announcement deleted.", "success"); await renderAnnouncementsPane(); }
          else { App.toast((res.data && (res.data.error || res.data.detail)) || "Could not delete.", "error"); btn.disabled = false; }
        });
      });
    }

    // init
    if (isStaff) await loadStudents();
    if (isStaff && !state.studentId && state.students.length) {
      state.studentId = state.students[0].id;
      state.studentName = state.students[0].full_name || state.students[0].username;
    }
    if (state.studentId) await loadCalendar();
    renderCalendarPane();
    loadExcuses();

    const tabWrap = document.getElementById("classWsTabs");
    function showWsTab(t) {
      state.tab = t;
      if (tabWrap) tabWrap.querySelectorAll("[data-ws-tab]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-ws-tab") === t); });
      const ann = document.getElementById("wsAnnouncementsPane");
      const cal = document.getElementById("wsCalendarPane");
      const exc = document.getElementById("wsExcusesPane");
      if (ann) ann.hidden = t !== "announcements";
      if (cal) cal.hidden = t !== "calendar";
      if (exc) exc.hidden = t !== "excuses";
      if (t === "announcements") renderAnnouncementsPane();
      if (t === "excuses") renderExcusesPane();
    }
    if (tabWrap) {
      tabWrap.querySelectorAll("[data-ws-tab]").forEach(function (btn) {
        btn.addEventListener("click", function () { showWsTab(btn.getAttribute("data-ws-tab")); });
      });
    }
    // initial render
    renderCalendarPane();
    loadExcuses();
    showWsTab(state.tab || "announcements");
  }

  function showEditClass(info) {
    if (!info) return;
    const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
    const schedules = Array.isArray(info.schedules) && info.schedules.length ? info.schedules : [
      { day_of_week: 1, present_time: info.present_time || "08:00", late_time: info.late_time || "08:15", end_time: info.end_time || "09:00" }
    ];
    const schedRowsHtml = schedules.map(function (s, idx) {
      const dayOpts = DAYS.map(function (d, i) { return '<option value="' + i + '"' + (Number(s.day_of_week) === i ? ' selected' : '') + '>' + d + '</option>'; }).join('');
      return '<div class="schedule-row" data-sched-row>' +
        '<div><label>Day</label><div class="input-shell"><select data-sch="day">' + dayOpts + '</select></div></div>' +
        '<div><label>Present</label><div class="input-shell"><input type="time" data-sch="present" value="' + esc(s.present_time || '08:00') + '"></div></div>' +
        '<div><label>Late</label><div class="input-shell"><input type="time" data-sch="late" value="' + esc(s.late_time || '08:15') + '"></div></div>' +
        '<div><label>End</label><div class="input-shell"><input type="time" data-sch="end" value="' + esc(s.end_time || '09:00') + '"></div></div>' +
        '<button type="button" class="btn btn-danger-outline btn-sm" data-sch-remove title="Remove">&times;</button>' +
      '</div>';
    }).join('');

    const body =
      '<div class="field"><label for="editClassName">Class name</label><div class="input-shell">' +
      '<input id="editClassName" type="text" value="' + esc(info.name) + '"></div></div>' +
      '<div class="field"><label for="editClassSection">Section</label><div class="input-shell">' +
      '<input id="editClassSection" type="text" value="' + esc(info.section || "General") + '"></div></div>' +
      '<div class="field"><label for="editClassDescription">Description</label><div class="input-shell">' +
      '<textarea id="editClassDescription">' + esc(info.description || "") + "</textarea></div></div>" +
      '<div class="field"><label>Attendance schedule</label><div id="editScheduleList" class="schedule-list">' + schedRowsHtml + '</div>' +
      '<button type="button" class="btn btn-outline btn-sm" id="editAddScheduleBtn" style="margin-top:8px">Add day &amp; time</button></div>';

    App.openModal({
      title: "Edit class",
      body: body,
      size: "wide",
      actions: [
        { label: "Cancel", className: "btn-outline" },
        {
          label: "Save changes",
          className: "btn-primary",
          close: false,
          onClick: async function (btn) {
            if (btn) { btn.disabled = true; btn.textContent = "Saving..."; }
            const scheds = Array.from(document.querySelectorAll('#editScheduleList [data-sched-row]')).map(function (row) {
              return {
                day_of_week: parseInt(row.querySelector('[data-sch="day"]').value, 10),
                present_time: row.querySelector('[data-sch="present"]').value,
                late_time: row.querySelector('[data-sch="late"]').value,
                end_time: row.querySelector('[data-sch="end"]').value
              };
            });
            const result = await App.api("/api/classes/" + info.id, {
              method: "PUT",
              body: {
                name: document.getElementById("editClassName").value.trim(),
                section: document.getElementById("editClassSection").value.trim(),
                description: document.getElementById("editClassDescription").value.trim(),
                present_time: scheds[0] ? scheds[0].present_time : (info.present_time || '08:00'),
                late_time: scheds[0] ? scheds[0].late_time : (info.late_time || '08:15'),
                end_time: scheds[0] ? scheds[0].end_time : (info.end_time || '09:00'),
                schedules: scheds
              }
            });
            if (result.ok) {
              App.toast("Class updated.", "success");
              setTimeout(function () { window.location.reload(); }, 350);
            } else {
              if (btn) { btn.disabled = false; btn.textContent = "Save changes"; }
              App.toast((result.data && result.data.error) || "Could not update the class.", "error");
            }
          }
        }
      ]
    });

    function bindEditSchedRows() {
      document.querySelectorAll('#editScheduleList [data-sch-remove]').forEach(function (btn) {
        btn.onclick = function () { btn.closest('[data-sched-row]').remove(); };
      });
    }
    bindEditSchedRows();
    const addBtn = document.getElementById('editAddScheduleBtn');
    if (addBtn) addBtn.addEventListener('click', function () {
      const wrap = document.getElementById('editScheduleList');
      const dayOpts = DAYS.map(function (d, i) { return '<option value="' + i + '">' + d + '</option>'; }).join('');
      const div = document.createElement('div');
      div.className = 'schedule-row';
      div.setAttribute('data-sched-row', '');
      div.innerHTML = '<div><label>Day</label><div class="input-shell"><select data-sch="day">' + dayOpts + '</select></div></div>' +
        '<div><label>Present</label><div class="input-shell"><input type="time" data-sch="present" value="08:00"></div></div>' +
        '<div><label>Late</label><div class="input-shell"><input type="time" data-sch="late" value="08:15"></div></div>' +
        '<div><label>End</label><div class="input-shell"><input type="time" data-sch="end" value="09:00"></div></div>' +
        '<button type="button" class="btn btn-danger-outline btn-sm" data-sch-remove title="Remove">&times;</button>';
      wrap.appendChild(div);
      bindEditSchedRows();
    });
  }

  async function deleteClass(id) {
    if (!window.confirm("Delete this class? Its announcements and attendance records will also be removed.")) return;
    const result = await App.api("/api/classes/" + id, { method: "DELETE" });
    if (result.ok) {
      App.toast("Class deleted.", "success");
      setTimeout(function () { window.location.reload(); }, 350);
    } else {
      App.toast((result.data && result.data.error) || "Could not delete the class.", "error");
    }
  }

  /* ---------------------------------------------------------
     Attendance session + table
     --------------------------------------------------------- */
  function showAttendanceState(state) {
    const label = document.getElementById("attendanceStatus");
    if (!label) return;
    label.textContent = state.message || "";
    label.className = "camera-status " + (state.active ? "success-banner" : "info-banner");
    const start = document.getElementById("startAttendanceBtn");
    const stop = document.getElementById("stopAttendanceBtn");
    const dot = document.getElementById("liveDot");
    if (start) start.disabled = !!state.active;
    if (stop) stop.disabled = !state.active;
    if (dot) dot.className = "live-dot " + (state.active ? "" : "off");
    syncCameraLoop();
  }

  function selectedAttendanceClassId() {
    const sel = document.getElementById("attendanceClassSelect");
    return sel && sel.value ? sel.value : "";
  }

  async function loadAttendanceClasses() {
    const sel = document.getElementById("attendanceClassSelect");
    if (!sel) return;
    const res = await App.api("/api/classes");
    if (!res.ok || !Array.isArray(res.data)) {
      sel.innerHTML = '<option value="">Could not load classes</option>';
      return;
    }
    const classes = res.data;
    if (!classes.length) {
      sel.innerHTML = '<option value="">No classes available</option>';
      return;
    }
    sel.innerHTML = '<option value="">Select a class...</option>' + classes.map(function (c) {
      return '<option value="' + c.id + '">' + esc(c.name) + ' (' + esc(c.code) + ')</option>';
    }).join("");
  }

  async function loadSession() {
    if (!document.getElementById("attendanceStatus")) return;
    const result = await App.api("/api/attendance/session");
    if (result.ok) {
      showAttendanceState(result.data);
      const sel = document.getElementById("attendanceClassSelect");
      const cid = result.data.class_id || (result.data.session && result.data.session.class_id);
      if (sel && cid) sel.value = String(cid);
    }
  }

  async function setAttendance(action) {
    const btn = document.getElementById(action === "start" ? "startAttendanceBtn" : "stopAttendanceBtn");
    const oldHtml = btn ? btn.innerHTML : "";
    if (btn) { btn.disabled = true; btn.textContent = action === "start" ? "Starting..." : "Stopping..."; }
    const body = { action: action };
    if (action === "start") {
      const classId = selectedAttendanceClassId();
      if (!classId) { App.toast("Select a class before starting attendance.", "error"); if (btn) { btn.disabled = false; btn.innerHTML = oldHtml; } return; }
      body.class_id = classId; // classes.id is TEXT (uuid), not a number
    }
    const result = await App.api("/api/attendance/session", { method: "POST", body: body });
    if (btn) { btn.innerHTML = oldHtml; }
    if (result.ok) {
      showAttendanceState(Object.assign({ active: action === "start" }, result.data));
      App.toast(action === "start" ? "Attendance started." : "Attendance stopped.", "info");
      loadAttendance();
    } else {
      if (btn) btn.disabled = false;
      App.toast((result.data && (result.data.error || result.data.detail)) || "Could not change the session.", "error");
    }
  }

  async function clearAttendance() {
    const classId = selectedAttendanceClassId();
    const msg = classId ? "Clear today's attendance records for the selected class?" : "Clear all of today's attendance records?";
    if (!window.confirm(msg)) return;
    const btn = document.getElementById("clearAttendanceBtn");
    const oldHtml = btn ? btn.innerHTML : "";
    if (btn) { btn.disabled = true; btn.textContent = "Clearing..."; }
    const url = classId ? "/api/attendance/clear?class_id=" + encodeURIComponent(classId) : "/api/attendance/clear";
    const result = await App.api(url, { method: "POST" });
    if (btn) { btn.disabled = false; btn.innerHTML = oldHtml; }
    if (result.ok) {
      App.toast("Today's attendance cleared.", "success");
      loadSession();
      loadAttendance();
    } else {
      App.toast((result.data && result.data.error) || "Could not clear attendance.", "error");
    }
  }

  async function loadAttendance() {
    const body = document.getElementById("attendanceTableBody");
    if (!body) return;
    // GET /api/attendance/status returns { active, roster:[{id,name,section,status,time}], count }.
    const result = await App.api("/api/attendance/status");
    if (!result.ok || !result.data || !Array.isArray(result.data.roster)) {
      body.innerHTML = '<tr><td colspan="4" class="empty-cell">Could not load attendance.</td></tr>';
      return;
    }
    const roster = result.data.roster;
    if (roster.length === 0) {
      body.innerHTML = '<tr><td colspan="4" class="empty-cell">No students found.</td></tr>';
      return;
    }
    body.innerHTML = roster.map(function (row) {
      const name = row.full_name || row.name || row.username || "Student";
      let status;
      const present = (typeof row.present === "boolean") ? row.present : (row.status && row.status !== "absent");
      const timeIn = esc(row.time_in || row.time || "");
      if (!present) {
        status = '<span class="pill pill-danger">Absent</span>';
      } else if (row.status === "late") {
        status = '<span class="pill pill-warning">Late</span> <span class="small muted">' + timeIn + "</span>";
      } else if (row.status === "excused") {
        status = '<span class="pill pill-gold">Excused</span>';
      } else {
        status = '<span class="pill pill-ok">Present</span> <span class="small muted">' + timeIn + "</span>";
      }
      return "<tr>" +
        '<td><div class="identity">' + avatar(name) + '<div class="identity-text"><div class="identity-name">' + esc(name) + '</div><div class="identity-sub">' + esc(row.gmail) + "</div></div></div></td>" +
        "<td>" + esc(row.username) + "</td>" +
        "<td>" + (row.section ? '<span class="pill">' + esc(row.section) + "</span>" : '<span class="hint">&mdash;</span>') + "</td>" +
        "<td>" + status + "</td>" +
        "</tr>";
    }).join("");
  }

  let cameraStream = null;
  
  let meshLayout = null;
  let lastFaceLandmarks = [];
  let smoothedLandmarks = [];

  async function startClientCamera() {
    const video = document.getElementById("instructorCamera");
    if (!video || cameraStream) return;
    const errBox = document.getElementById("cameraError");
    const errText = document.getElementById("cameraErrorText");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (errText) errText.textContent = "Camera access is not supported in this browser/context. Use HTTPS or localhost.";
      if (errBox) errBox.hidden = false;
      return;
    }
    const constraintsList = [
      { video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
      { video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
      { video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
      { video: true, audio: false }
    ];
    let lastErr = null;
    for (const constraints of constraintsList) {
      try {
        cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = cameraStream;
        await video.play().catch(function () {});
        if (errBox) errBox.hidden = true;
        return;
      } catch (e) {
        lastErr = e;
        const name = e && e.name ? e.name : "";
        if (name !== "OverconstrainedError" && name !== "NotFoundError") break;
      }
    }
    const msg = lastErr ? (lastErr.message || String(lastErr)) : "Unknown error";
    const name = lastErr && lastErr.name ? lastErr.name : "";
    let friendly = "Could not access camera: " + msg;
    if (name === "NotFoundError" || /Requested device not found/i.test(msg)) {
      friendly = "No camera detected (" + (name || "error") + "). Check OS camera privacy for your browser, close other apps using the camera, then reload. On mobile, open over HTTPS.";
    } else if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
      friendly = "Camera permission blocked (" + (name || "error") + "). Allow camera access. On mobile, camera requires HTTPS (or localhost).";
    } else {
      friendly = "Could not access camera (" + (name || "error") + "): " + msg;
    }
    if (errText) errText.textContent = friendly;
    if (errBox) errBox.hidden = false;
  }

  function stopClientCamera() {
    stopRecognitionLoop();
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (cameraStream) {
      cameraStream.getTracks().forEach(function (t) { t.stop(); });
      cameraStream = null;
    }
    const video = document.getElementById("instructorCamera");
    const overlay = document.getElementById("attendanceOverlay");
    if (video) video.srcObject = null;
    if (overlay) { overlay.style.display = "none"; overlay.src = ""; }
  }

  // ---- Client-side MediaPipe FaceMesh (in-browser, no per-frame server round trip) ----
  let faceLandmarker = null;
  let rafId = null;
  let lastVideoTime = -1;
  let lastResult = null;
  const MP_VER = "0.10.21";
  const MP_WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@" + MP_VER + "/wasm";
  const MP_MODEL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
  const SMOOTH = 0.7; // local exponential moving average; ~0.5-0.7 smooth + snappy

  async function ensureLandmarker() {
    if (faceLandmarker) return faceLandmarker;
    const mod = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@" + MP_VER);
    const vision = await mod.FilesetResolver.forVisionTasks(MP_WASM);
    faceLandmarker = await mod.FaceLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: MP_MODEL, delegate: "GPU" },
      runningMode: "VIDEO",
      numFaces: 10,
      minFaceDetectionConfidence: 0.5,
      minFacePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5
    });
    // fetch mesh contour + iris indices ONCE from the backend (not per frame); backend no longer does per-frame landmarks
    try {
      const res = await fetch("/api/landmarks/mesh-layout");
      const j = await res.json();
      if (j && j.contours) meshLayout = j;
    } catch (e) { /* keep any meshLayout already set */ }
    return faceLandmarker;
  }

  function facesFromResult(result, fw, fh) {
    const out = [];
    const lms = (result && result.faceLandmarks) || [];
    for (let idx = 0; idx < lms.length; idx++) {
      const pts = lms[idx];
      if (!pts || pts.length < 10) continue;
      const lm = new Array(pts.length * 2);
      let minX = 1, minY = 1, maxX = 0, maxY = 0;
      for (let i = 0; i < pts.length; i++) {
        const x = pts[i].x, y = pts[i].y;
        lm[i * 2] = x; lm[i * 2 + 1] = y;
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
      // local EMA smoothing for live, stutter-free rendering
      const prev = smoothedLandmarks[idx];
      let smoothed = lm;
      if (prev && prev.length === lm.length) {
        smoothed = new Array(lm.length);
        for (let i = 0; i < lm.length; i++) smoothed[i] = prev[i] + (lm[i] - prev[i]) * SMOOTH;
      }
      smoothedLandmarks[idx] = smoothed.slice();
      out.push({ landmarks: smoothed, box: [minX, minY, maxX, maxY], state: "checking", name: "", label: "" });
    }
    smoothedLandmarks.length = out.length;
    return out;
  }

  function renderSmooth() {
    const video = document.getElementById("instructorCamera");
    const overlay = document.getElementById("attendanceOverlay");
    if (!video || !cameraStream || video.readyState < 2 || !faceLandmarker) {
      rafId = requestAnimationFrame(renderSmooth); return;
    }
    const fw = video.videoWidth || 640;
    const fh = video.videoHeight || 480;
    const now = performance.now();
    if (video.currentTime !== lastVideoTime) {
      lastVideoTime = video.currentTime;
      try { lastResult = faceLandmarker.detectForVideo(video, now); } catch (e) { /* skip frame */ }
    }
    const faces = facesFromResult(lastResult, fw, fh);
    if (overlay && overlay.getContext) {
      const ow = overlay.clientWidth || fw;
      const oh = overlay.clientHeight || fh;
      if (overlay.width !== ow) overlay.width = ow;
      if (overlay.height !== oh) overlay.height = oh;
      const octx = overlay.getContext("2d");
      octx.clearRect(0, 0, overlay.width, overlay.height);
      // object-fit: cover mapping
      const scale = Math.max(ow / fw, oh / fh);
      const dw = fw * scale, dh = fh * scale;
      const ox = (ow - dw) / 2, oy = (oh - dh) / 2;
      const sx = scale, sy = scale;
      faces.forEach(function (f) {
        const lm = f.landmarks || [];
        if (lm.length > 10 && meshLayout) {
          const drawEdges = function (edges, stroke, lw) {
            if (!edges) return;
            octx.strokeStyle = stroke; octx.lineWidth = lw; octx.beginPath();
            for (let i = 0; i + 1 < edges.length; i += 2) {
              const a = edges[i] * 2, b = edges[i + 1] * 2;
              if (a + 1 >= lm.length || b + 1 >= lm.length) continue;
              const ax = ox + (lm[a] * fw) * sx, ay = oy + (lm[a + 1] * fh) * sy;
              const bx = ox + (lm[b] * fw) * sx, by = oy + (lm[b + 1] * fh) * sy;
              octx.moveTo(ax, ay); octx.lineTo(bx, by);
            }
            octx.stroke();
          };
          drawEdges(meshLayout.contours, "rgba(155,199,203,0.7)", 1);
          drawEdges(meshLayout.irises, "rgba(44,112,196,0.9)", 1.2);
        }
        const box = f.box || [0, 0, 0, 0];
        const x = ox + box[0] * sx * fw, y = oy + box[1] * sy * fh;
        const bw = (box[2] - box[0]) * sx * fw, bh = (box[3] - box[1]) * sy * fh;
        // recognition status on square: unknown red, checking/blink yellow, present green
        const rec = lastRecog[0]; const st = (rec && rec.state) || "checking";
        const col = st === "present" ? "rgb(0,200,0)" : (st === "unknown" ? "rgb(255,0,0)" : "rgb(255,200,0)");
        octx.strokeStyle = col; octx.lineWidth = 2; octx.strokeRect(x, y, bw, bh);
        const label = st === "unknown" ? "Unknown" : (st === "present" ? ((rec && rec.name) || "Present") : (st === "blink" ? "Blink" : "Checking..."));
        octx.font = "14px sans-serif"; const tw = octx.measureText(label).width; const ly = Math.max(18, y - 8);
        octx.fillStyle = col; octx.fillRect(x, ly - 14, tw + 8, 18); octx.fillStyle = "#fff"; octx.fillText(label, x + 4, ly);
      });
      overlay.style.display = "block";
    }
    rafId = requestAnimationFrame(renderSmooth);
  }

  async function startRenderLoop() {
    if (rafId) return;
    try { await ensureLandmarker(); } catch (e) { /* fall back silently; no landmarks */ }
    if (!rafId) rafId = requestAnimationFrame(renderSmooth);
    startRecognitionLoop();
  }

  // ---- async SFace recognition + attendance, decoupled from smooth rendering ----
  let recogTimer = null; let lastRecog = []; let recogBusy = false;
  function attendanceActive() { const el = document.getElementById("attendanceStatus"); return !!(el && el.classList.contains("success-banner")); }
  async function sendRecognitionFrame() {
    if (recogBusy || !attendanceActive()) return;
    const video = document.getElementById("instructorCamera"); const canvas = document.getElementById("attendanceCapture");
    if (!video || !canvas || !cameraStream || video.readyState < 2) return;
    recogBusy = true;
    try {
      const srcW = video.videoWidth || 640, srcH = video.videoHeight || 480, maxW = 480, sc = srcW > maxW ? maxW / srcW : 1;
      const w = Math.round(srcW * sc), h = Math.round(srcH * sc); canvas.width = w; canvas.height = h;
      canvas.getContext("2d").drawImage(video, 0, 0, w, h);
      const image = canvas.toDataURL("image/jpeg", 0.6);
      const res = await App.api("/api/recognize", { method: "POST", body: { image: image } });
      if (!attendanceActive()) { stopRecognitionLoop(); }
      if (res.ok && res.data) {
        lastRecog = res.data.faces || [];
        if (res.data.announcements && res.data.announcements.length) window.dispatchEvent(new CustomEvent("attendance:refresh"));
      }
    } catch (e) { /* recognition best-effort; landmarks keep rendering */ }
    finally { recogBusy = false; }
  }
  function startRecognitionLoop() { if (recogTimer) return; recogTimer = setInterval(sendRecognitionFrame, 400); sendRecognitionFrame(); }
  function stopRecognitionLoop() { if (recogTimer) { clearInterval(recogTimer); recogTimer = null; } }

  function syncCameraLoop() {
    const statusEl = document.getElementById("attendanceStatus");
    const active = !!(statusEl && statusEl.classList.contains("success-banner"));
    const overlay = document.getElementById("attendanceOverlay");
    if (active) {
      startClientCamera().then(function () { startRenderLoop(); });
    } else {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (overlay) { overlay.style.display = "none"; }
      // keep camera preview running if on camera page
    }
  }

  function initAttendance() {
    if (!document.getElementById("attendanceStatus")) return;
    document.getElementById("startAttendanceBtn").addEventListener("click", function () { setAttendance("start"); });
    document.getElementById("stopAttendanceBtn").addEventListener("click", function () { setAttendance("stop"); });
    const clear = document.getElementById("clearAttendanceBtn");
    if (clear) clear.addEventListener("click", clearAttendance);
    const sel = document.getElementById("attendanceClassSelect");
    if (sel) sel.addEventListener("change", function () { loadAttendance(); });
    document.querySelectorAll('[data-page-target="camera"]').forEach(function (btn) {
      btn.addEventListener("click", function () { startClientCamera(); });
    });
    loadAttendanceClasses().then(function () { loadSession(); loadAttendance(); });
    const camPage = document.querySelector('[data-page="camera"]');
    if (camPage && !camPage.hidden) startClientCamera();
    window.addEventListener("attendance:refresh", function () { loadSession(); loadAttendance(); });
    window.setInterval(function () {
      loadSession();
      loadAttendance();
    }, 3000);
  }

  /* ---------------------------------------------------------
     Global click handlers
     --------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    document.addEventListener("click", function (event) {
      const open = event.target.closest("[data-open-class]");
      if (open) {
        event.preventDefault();
        showClassModal(parseData(open, "open-class"));
        return;
      }
      const edit = event.target.closest("[data-edit-class]");
      if (edit) {
        event.preventDefault();
        showEditClass(parseData(edit, "edit-class"));
        return;
      }
      const remove = event.target.closest("[data-delete-class]");
      if (remove) {
        event.preventDefault();
        deleteClass(remove.getAttribute("data-delete-class"));
      }
    });
    initAttendance();
  });
})();
