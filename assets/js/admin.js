(function () {
  "use strict";

  var storage = window.DesaStorage;

  // ---------- LOGIN PAGE ----------
  var loginForm = document.getElementById("loginForm");
  if (loginForm) {
    if (storage.getAdminSession()) {
      window.location.href = "index.html";
      return;
    }

    var loginError = document.getElementById("loginError");
    var fillDemoBtn = document.getElementById("fillDemoBtn");
    var userInput = document.getElementById("username");
    var passInput = document.getElementById("password");

    if (fillDemoBtn) {
      fillDemoBtn.addEventListener("click", function () {
        userInput.value = "admin_penggarutan";
        passInput.value = "penggarutan2026";
        loginError.style.display = "none";
      });
    }

    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var u = userInput.value.trim();
      var p = passInput.value;
      var session = storage.loginAdmin(u, p);
      if (!session) {
        loginError.textContent = "Username atau kata sandi tidak sesuai. Gunakan akun demo di bawah.";
        loginError.style.display = "block";
        return;
      }
      window.location.href = "index.html";
    });
    return;
  }

  // ---------- DASHBOARD PAGE ----------
  var tableBody = document.getElementById("adminTableBody");
  if (!tableBody) return;

  var session = storage.getAdminSession();
  if (!session) {
    window.location.href = "login.html";
    return;
  }

  var adminUserLabel = document.getElementById("adminUserLabel");
  if (adminUserLabel && session.nama) {
    adminUserLabel.textContent = session.nama;
  }

  var admTotal = document.getElementById("admTotal");
  var admWait = document.getElementById("admWait");
  var admProc = document.getElementById("admProc");
  var admDone = document.getElementById("admDone");

  var admSearch = document.getElementById("admSearch");
  var admFilterStatus = document.getElementById("admFilterStatus");
  var admFilterKat = document.getElementById("admFilterKat");
  var resetDemoBtn = document.getElementById("resetDemoBtn");
  var logoutBtn = document.getElementById("logoutBtn");

  var editModal = document.getElementById("editModal");
  var editModalMeta = document.getElementById("editModalMeta");
  var editForm = document.getElementById("editForm");
  var editId = document.getElementById("editId");
  var editStatus = document.getElementById("editStatus");
  var editCatatan = document.getElementById("editCatatan");
  var cancelEditBtn = document.getElementById("cancelEditBtn");

  var admPhotoModal = document.getElementById("admPhotoModal");
  var admPhotoTitle = document.getElementById("admPhotoTitle");
  var admPhotoImg = document.getElementById("admPhotoImg");
  var admClosePhotoBtn = document.getElementById("admClosePhotoBtn");

  function renderAdminStats() {
    var st = storage.getStats();
    admTotal.textContent = st.total;
    admWait.textContent = st.menunggu;
    admProc.textContent = st.diproses;
    admDone.textContent = st.selesai;
  }

  function renderTable() {
    var kw = (admSearch.value || "").trim().toLowerCase();
    var stFilter = admFilterStatus.value;
    var katFilter = admFilterKat.value;

    var list = storage.getReports().filter(function (item) {
      if (stFilter !== "Semua" && item.status !== stFilter) return false;
      if (katFilter !== "Semua" && item.kategori !== katFilter) return false;
      if (!kw) return true;
      var text = (
        item.kode_tiket +
        " " +
        item.nama_pelapor +
        " " +
        item.lokasi +
        " " +
        item.kategori
      ).toLowerCase();
      return text.indexOf(kw) !== -1;
    });

    if (list.length === 0) {
      tableBody.innerHTML =
        '<tr><td colspan="6" style="text-align:center; padding:32px; color:var(--text-muted);">Tidak ada laporan yang cocok dengan filter saat ini.</td></tr>';
      return;
    }

    tableBody.innerHTML = list
      .map(function (item) {
        var badgeCls = storage.getStatusClass(item.status);
        var waNum = storage.toWaNumber(item.no_wa);
        var waText = encodeURIComponent(
          "Halo " +
            item.nama_pelapor +
            ", kami dari Pemerintah Desa Penggarutan menginformasikan laporan Anda (" +
            item.kode_tiket +
            ") saat ini berstatus: " +
            item.status +
            ". Catatan: " +
            (item.catatan_admin || "-")
        );
        var waHref = waNum ? "https://wa.me/" + waNum + "?text=" + waText : "#";
        var photoLink = item.foto_bukti
          ? '<div style="margin-top:6px;"><button type="button" class="btn btn-outline btn-sm view-photo-btn" data-id="' +
            item.id +
            '">Lihat Foto</button></div>'
          : "";

        return (
          "<tr>" +
          "<td>" +
          '<strong style="color:var(--brand-primary);">' +
          storage.escapeHtml(item.kode_tiket) +
          "</strong>" +
          '<div style="font-size:12px; color:var(--text-muted); margin-top:2px;">' +
          storage.escapeHtml(storage.formatDate(item.created_at)) +
          "</div>" +
          "</td>" +
          "<td>" +
          "<strong>" +
          storage.escapeHtml(item.nama_pelapor) +
          "</strong>" +
          '<div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">' +
          storage.escapeHtml(item.no_wa) +
          "</div>" +
          "</td>" +
          "<td>" +
          "<strong>" +
          storage.escapeHtml(item.kategori) +
          "</strong>" +
          '<div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">' +
          storage.escapeHtml(item.lokasi) +
          "</div>" +
          '<div style="font-size:12px; color:var(--text-muted); margin-top:4px;">' +
          storage.escapeHtml(item.deskripsi) +
          "</div>" +
          photoLink +
          "</td>" +
          '<td><span class="badge ' +
          badgeCls +
          '"><span class="badge-dot"></span>' +
          storage.escapeHtml(item.status) +
          "</span></td>" +
          '<td><div style="font-size:13px; color:var(--text-secondary);">' +
          storage.escapeHtml(item.catatan_admin || "-") +
          "</div></td>" +
          '<td><div class="action-cell">' +
          '<button type="button" class="btn btn-edit btn-sm edit-btn" data-id="' +
          item.id +
          '">Update</button>' +
          '<a class="btn btn-wa btn-sm" href="' +
          waHref +
          '" target="_blank" rel="noopener noreferrer">Chat WA</a>' +
          '<button type="button" class="btn btn-danger btn-sm delete-btn" data-id="' +
          item.id +
          '">Hapus</button>' +
          "</div></td>" +
          "</tr>"
        );
      })
      .join("");
  }

  tableBody.addEventListener("click", function (e) {
    var editBtn = e.target.closest(".edit-btn");
    if (editBtn) {
      var id = Number(editBtn.getAttribute("data-id"));
      var found = storage.getReports().find(function (r) {
        return Number(r.id) === id;
      });
      if (!found) return;
      editId.value = found.id;
      editStatus.value = found.status;
      editCatatan.value = found.catatan_admin || "";
      editModalMeta.textContent =
        found.kode_tiket + " • " + found.kategori + " (" + found.lokasi + ")";
      editModal.classList.add("open");
      return;
    }

    var delBtn = e.target.closest(".delete-btn");
    if (delBtn) {
      var delId = Number(delBtn.getAttribute("data-id"));
      if (window.confirm("Hapus laporan ini secara permanen dari daftar?")) {
        storage.deleteReport(delId);
        renderAdminStats();
        renderTable();
      }
      return;
    }

    var photoBtn = e.target.closest(".view-photo-btn");
    if (photoBtn) {
      var pid = Number(photoBtn.getAttribute("data-id"));
      var item = storage.getReports().find(function (r) {
        return Number(r.id) === pid;
      });
      if (item && item.foto_bukti) {
        admPhotoTitle.textContent = item.kode_tiket + " — " + item.kategori;
        admPhotoImg.src = item.foto_bukti;
        admPhotoModal.classList.add("open");
      }
    }
  });

  editForm.addEventListener("submit", function (e) {
    e.preventDefault();
    storage.updateReport(editId.value, editStatus.value, editCatatan.value.trim());
    editModal.classList.remove("open");
    renderAdminStats();
    renderTable();
  });

  cancelEditBtn.addEventListener("click", function () {
    editModal.classList.remove("open");
  });

  editModal.addEventListener("click", function (e) {
    if (e.target === editModal) {
      editModal.classList.remove("open");
    }
  });

  admClosePhotoBtn.addEventListener("click", function () {
    admPhotoModal.classList.remove("open");
  });

  admPhotoModal.addEventListener("click", function (e) {
    if (e.target === admPhotoModal) {
      admPhotoModal.classList.remove("open");
    }
  });

  admSearch.addEventListener("input", renderTable);
  admFilterStatus.addEventListener("change", renderTable);
  admFilterKat.addEventListener("change", renderTable);

  resetDemoBtn.addEventListener("click", function () {
    if (window.confirm("Kembalikan daftar laporan ke 4 data contoh awal?")) {
      storage.resetDemoData();
      renderAdminStats();
      renderTable();
    }
  });

  logoutBtn.addEventListener("click", function () {
    storage.logoutAdmin();
    window.location.href = "login.html";
  });

  window.addEventListener("storage", function () {
    renderAdminStats();
    renderTable();
  });

  renderAdminStats();
  renderTable();
})();
