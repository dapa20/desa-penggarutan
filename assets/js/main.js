(function () {
  "use strict";

  var storage = window.DesaStorage;
  var activeFilter = "Semua";
  var uploadedPhotoDataUrl = "";
  var lastCreatedTicket = "";

  // DOM Elements
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");

  var statTotal = document.getElementById("statTotal");
  var statDiproses = document.getElementById("statDiproses");
  var statSelesai = document.getElementById("statSelesai");

  var chipAll = document.getElementById("chipAll");
  var chipWait = document.getElementById("chipWait");
  var chipProc = document.getElementById("chipProc");
  var chipDone = document.getElementById("chipDone");

  var reportForm = document.getElementById("reportForm");
  var formError = document.getElementById("formError");
  var fotoInput = document.getElementById("fotoInput");
  var uploadZone = document.getElementById("uploadZone");
  var uploadPreview = document.getElementById("uploadPreview");
  var uploadPreviewImg = document.getElementById("uploadPreviewImg");
  var uploadPreviewName = document.getElementById("uploadPreviewName");
  var removePhotoBtn = document.getElementById("removePhotoBtn");

  var searchInput = document.getElementById("searchInput");
  var filterChips = document.getElementById("filterChips");
  var reportsGrid = document.getElementById("reportsGrid");

  var ticketModal = document.getElementById("ticketModal");
  var modalTicketCode = document.getElementById("modalTicketCode");
  var copyTicketBtn = document.getElementById("copyTicketBtn");
  var trackTicketBtn = document.getElementById("trackTicketBtn");

  var photoModal = document.getElementById("photoModal");
  var photoModalTitle = document.getElementById("photoModalTitle");
  var photoModalImg = document.getElementById("photoModalImg");
  var closePhotoModalBtn = document.getElementById("closePhotoModalBtn");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      navLinks.classList.toggle("open");
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("open");
      });
    });
  }

  function showError(msg) {
    formError.textContent = msg;
    formError.style.display = "block";
    formError.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function clearError() {
    formError.textContent = "";
    formError.style.display = "none";
  }

  function clearPhoto() {
    uploadedPhotoDataUrl = "";
    fotoInput.value = "";
    uploadPreview.style.display = "none";
    uploadZone.style.display = "block";
  }

  function handleFile(file) {
    clearError();
    if (!file) return;
    if (!file.type || file.type.indexOf("image/") !== 0) {
      showError("Format file harus berupa gambar (JPG, PNG, atau WEBP).");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showError("Ukuran foto maksimal 2 MB.");
      return;
    }

    var reader = new FileReader();
    reader.onload = function (evt) {
      var img = new Image();
      img.onload = function () {
        // Perkecil gambar jika terlalu besar agar aman disimpan di localStorage
        var maxSide = 900;
        var w = img.width;
        var h = img.height;
        if (w > maxSide || h > maxSide) {
          if (w > h) {
            h = Math.round((h * maxSide) / w);
            w = maxSide;
          } else {
            w = Math.round((w * maxSide) / h);
            h = maxSide;
          }
        }
        var canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        uploadedPhotoDataUrl = canvas.toDataURL("image/jpeg", 0.78);

        uploadPreviewImg.src = uploadedPhotoDataUrl;
        uploadPreviewName.textContent = file.name;
        uploadZone.style.display = "none";
        uploadPreview.style.display = "flex";
      };
      img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
  }

  fotoInput.addEventListener("change", function (e) {
    handleFile(e.target.files[0]);
  });

  uploadZone.addEventListener("dragover", function (e) {
    e.preventDefault();
    uploadZone.classList.add("is-drag");
  });

  uploadZone.addEventListener("dragleave", function () {
    uploadZone.classList.remove("is-drag");
  });

  uploadZone.addEventListener("drop", function (e) {
    e.preventDefault();
    uploadZone.classList.remove("is-drag");
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  });

  removePhotoBtn.addEventListener("click", clearPhoto);

  function renderStats() {
    var stats = storage.getStats();
    statTotal.textContent = stats.total;
    statDiproses.textContent = stats.diproses;
    statSelesai.textContent = stats.selesai;

    chipAll.textContent = stats.total;
    chipWait.textContent = stats.menunggu;
    chipProc.textContent = stats.diproses;
    chipDone.textContent = stats.selesai;
  }

  function renderReports() {
    var keyword = (searchInput.value || "").trim().toLowerCase();
    var all = storage.getReports();

    var filtered = all.filter(function (item) {
      var matchStatus = activeFilter === "Semua" || item.status === activeFilter;
      if (!matchStatus) return false;
      if (!keyword) return true;
      var haystack = (
        item.kode_tiket +
        " " +
        item.kategori +
        " " +
        item.lokasi +
        " " +
        item.deskripsi
      ).toLowerCase();
      return haystack.indexOf(keyword) !== -1;
    });

    if (filtered.length === 0) {
      reportsGrid.innerHTML =
        '<div class="empty-state">' +
        "<strong>Belum ada laporan yang sesuai pencarian.</strong><br/>" +
        "Coba ubah kata kunci pencarian atau pilih filter status lainnya." +
        "</div>";
      return;
    }

    var html = filtered
      .map(function (item) {
        var badgeCls = storage.getStatusClass(item.status);
        var photoHtml = item.foto_bukti
          ? '<img class="report-thumb" src="' +
            item.foto_bukti +
            '" alt="Foto laporan ' +
            storage.escapeHtml(item.kode_tiket) +
            '" data-photo-title="' +
            storage.escapeHtml(item.kode_tiket + " — " + item.kategori) +
            '" />'
          : "";

        return (
          '<article class="card report-card">' +
          '<div class="report-top">' +
          '<span class="report-meta">' +
          storage.escapeHtml(item.kode_tiket) +
          " • " +
          storage.escapeHtml(storage.formatDate(item.created_at)) +
          "</span>" +
          '<span class="badge ' +
          badgeCls +
          '"><span class="badge-dot"></span>' +
          storage.escapeHtml(item.status) +
          "</span>" +
          "</div>" +
          '<h3 class="report-title">' +
          storage.escapeHtml(item.kategori) +
          " — " +
          storage.escapeHtml(item.lokasi) +
          "</h3>" +
          '<p class="report-desc">' +
          storage.escapeHtml(item.deskripsi) +
          "</p>" +
          '<div class="report-photo-row">' +
          photoHtml +
          '<span class="report-reporter">Pelapor: <strong>' +
          storage.escapeHtml(item.nama_pelapor) +
          "</strong> (" +
          storage.escapeHtml(storage.maskPhone(item.no_wa)) +
          ")</span>" +
          "</div>" +
          '<div class="admin-note">' +
          '<div class="admin-note-label">Tindak Lanjut Pemdes Penggarutan:</div>' +
          '<p class="admin-note-text">' +
          storage.escapeHtml(item.catatan_admin || "Menunggu tindak lanjut.") +
          "</p>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    reportsGrid.innerHTML = html;

    reportsGrid.querySelectorAll(".report-thumb").forEach(function (img) {
      img.addEventListener("click", function () {
        photoModalTitle.textContent = img.getAttribute("data-photo-title") || "Foto Bukti Laporan";
        photoModalImg.src = img.src;
        photoModal.classList.add("open");
      });
    });
  }

  reportForm.addEventListener("submit", function (e) {
    e.preventDefault();
    clearError();

    var nama = document.getElementById("namaPelapor").value.trim();
    var wa = document.getElementById("noWa").value.trim();
    var kategori = document.getElementById("kategori").value.trim();
    var lokasi = document.getElementById("lokasi").value.trim();
    var deskripsi = document.getElementById("deskripsi").value.trim();

    if (!nama || !wa || !kategori || !lokasi || !deskripsi) {
      showError("Mohon lengkapi semua kolom bertanda bintang (*) sebelum mengirim laporan.");
      return;
    }

    var created = storage.addReport({
      nama_pelapor: nama,
      no_wa: wa,
      kategori: kategori,
      lokasi: lokasi,
      deskripsi: deskripsi,
      foto_bukti: uploadedPhotoDataUrl
    });

    lastCreatedTicket = created.kode_tiket;
    modalTicketCode.textContent = created.kode_tiket;
    copyTicketBtn.textContent = "Salin Kode";
    ticketModal.classList.add("open");

    reportForm.reset();
    clearPhoto();
    renderStats();
    renderReports();
  });

  filterChips.addEventListener("click", function (e) {
    var btn = e.target.closest(".chip");
    if (!btn) return;
    activeFilter = btn.getAttribute("data-status") || "Semua";
    filterChips.querySelectorAll(".chip").forEach(function (c) {
      c.classList.toggle("active", c === btn);
    });
    renderReports();
  });

  searchInput.addEventListener("input", renderReports);

  copyTicketBtn.addEventListener("click", function () {
    if (!lastCreatedTicket) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastCreatedTicket).then(function () {
        copyTicketBtn.textContent = "Tersalin!";
      });
    } else {
      copyTicketBtn.textContent = lastCreatedTicket;
    }
  });

  trackTicketBtn.addEventListener("click", function () {
    ticketModal.classList.remove("open");
    activeFilter = "Semua";
    filterChips.querySelectorAll(".chip").forEach(function (c) {
      c.classList.toggle("active", c.getAttribute("data-status") === "Semua");
    });
    searchInput.value = lastCreatedTicket;
    renderReports();
    document.getElementById("pantau").scrollIntoView({ behavior: "smooth" });
  });

  ticketModal.addEventListener("click", function (e) {
    if (e.target === ticketModal) {
      ticketModal.classList.remove("open");
    }
  });

  closePhotoModalBtn.addEventListener("click", function () {
    photoModal.classList.remove("open");
  });

  photoModal.addEventListener("click", function (e) {
    if (e.target === photoModal) {
      photoModal.classList.remove("open");
    }
  });

  // Sinkronkan ulang jika tab admin mengubah data
  window.addEventListener("storage", function () {
    renderStats();
    renderReports();
  });

  // Slideshow foto latar bagian Hero
  function initHeroSlideshow() {
    var slides = document.querySelectorAll(".hero-slide");
    if (!slides.length) {
      return;
    }

    var dots = document.querySelectorAll(".hero-dot");
    var prevBtn = document.getElementById("heroPrevBtn");
    var nextBtn = document.getElementById("heroNextBtn");
    var currentIndex = 0;
    var autoTimer = null;
    var intervalMs = 5500;

    function goToSlide(targetIndex) {
      var total = slides.length;
      currentIndex = ((targetIndex % total) + total) % total;

      slides.forEach(function (slide, idx) {
        slide.classList.toggle("is-active", idx === currentIndex);
      });

      dots.forEach(function (dot, idx) {
        var active = idx === currentIndex;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", active ? "true" : "false");
      });
    }

    function resetAutoplay() {
      if (autoTimer) {
        clearInterval(autoTimer);
      }
      autoTimer = setInterval(function () {
        goToSlide(currentIndex + 1);
      }, intervalMs);
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        var idx = parseInt(dot.getAttribute("data-slide"), 10);
        if (!isNaN(idx)) {
          goToSlide(idx);
          resetAutoplay();
        }
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goToSlide(currentIndex - 1);
        resetAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goToSlide(currentIndex + 1);
        resetAutoplay();
      });
    }

    goToSlide(0);
    resetAutoplay();
  }

  initHeroSlideshow();
  renderStats();
  renderReports();
})();
