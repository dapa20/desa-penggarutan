/**
 * Data & Storage Layer (Simulasi Database MySQL dengan localStorage)
 * Mudah diganti dengan fetch() ke API PHP + MySQL di tahap selanjutnya.
 */
(function (global) {
  "use strict";

  var REPORTS_KEY = "penggarutan_laporan_v1";
  var ADMIN_SESSION_KEY = "penggarutan_admin_session_v1";

  var DEFAULT_REPORTS = [
    {
      id: 4,
      kode_tiket: "INF-2026-0014",
      nama_pelapor: "Budi Santoso",
      no_wa: "081228419920",
      kategori: "Jalan Rusak",
      lokasi: "Jl. Poros Dusun Krajan RT 02 / RW 01",
      deskripsi:
        "Aspal berlubang cukup dalam di sekitar tikungan dekat musala, membahayakan pengendara motor terutama saat hujan dan malam hari.",
      foto_bukti: "",
      status: "Diproses",
      catatan_admin:
        "Tim teknis desa sudah meninjau lokasi; pengurukan dan penambalan dijadwalkan pekan ini.",
      created_at: "2026-11-28T09:15:00"
    },
    {
      id: 3,
      kode_tiket: "INF-2026-0013",
      nama_pelapor: "Siti Aminah",
      no_wa: "085742103318",
      kategori: "Lampu Jalan (PJU)",
      lokasi: "Pertigaan Jl. Raya Penggarutan - Bumiayu",
      deskripsi:
        "Dua titik lampu penerangan jalan umum padam total sejak tiga hari terakhir sehingga area persimpangan gelap di malam hari.",
      foto_bukti: "",
      status: "Menunggu",
      catatan_admin:
        "Laporan telah diterima dan sedang menunggu pengecekan Kasi Pelayanan.",
      created_at: "2026-11-27T19:40:00"
    },
    {
      id: 2,
      kode_tiket: "INF-2026-0012",
      nama_pelapor: "Heri Purnomo",
      no_wa: "081390224511",
      kategori: "Drainase / Saluran Air",
      lokasi: "Dusun Dukuhwringin RT 04 / RW 02",
      deskripsi:
        "Saluran drainase pinggir jalan tersumbat endapan lumpur dan ranting sehingga air meluap ke badan jalan saat hujan deras.",
      foto_bukti: "",
      status: "Selesai",
      catatan_admin:
        "Normalisasi saluran dan pembersihan sedimentasi telah selesai dilaksanakan bersama warga.",
      created_at: "2026-11-24T08:30:00"
    },
    {
      id: 1,
      kode_tiket: "INF-2026-0011",
      nama_pelapor: "Ratna Dewi",
      no_wa: "085291047732",
      kategori: "Fasilitas Umum",
      lokasi: "Area Posyandu Melati RW 03",
      deskripsi:
        "Pagar depan Posyandu mengalami korosi dan sebagian talang atap bocor sehingga teras tergenang saat hujan.",
      foto_bukti: "",
      status: "Diproses",
      catatan_admin:
        "Pengadaan material perbaikan pagar dan talang sedang diproses oleh Kaur Umum.",
      created_at: "2026-11-21T10:10:00"
    }
  ];

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(DEFAULT_REPORTS));
  }

  function getReports() {
    try {
      var raw = localStorage.getItem(REPORTS_KEY);
      if (!raw) {
        var initial = cloneDefaults();
        localStorage.setItem(REPORTS_KEY, JSON.stringify(initial));
        return initial;
      }
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : cloneDefaults();
    } catch (e) {
      return cloneDefaults();
    }
  }

  function saveReports(list) {
    localStorage.setItem(REPORTS_KEY, JSON.stringify(list));
  }

  function addReport(payload) {
    var list = getReports();
    var maxId = list.reduce(function (acc, item) {
      return Math.max(acc, Number(item.id) || 0);
    }, 0);
    var nextId = maxId + 1;
    var seqNumber = String(nextId + 10).padStart(4, "0");
    var year = new Date().getFullYear();

    var record = {
      id: nextId,
      kode_tiket: "INF-" + year + "-" + seqNumber,
      nama_pelapor: payload.nama_pelapor,
      no_wa: payload.no_wa,
      kategori: payload.kategori,
      lokasi: payload.lokasi,
      deskripsi: payload.deskripsi,
      foto_bukti: payload.foto_bukti || "",
      status: "Menunggu",
      catatan_admin: "Laporan baru masuk, menunggu verifikasi perangkat desa.",
      created_at: new Date().toISOString()
    };

    list.unshift(record);
    saveReports(list);
    return record;
  }

  function updateReport(id, status, catatan) {
    var list = getReports();
    var updated = null;
    for (var i = 0; i < list.length; i++) {
      if (Number(list[i].id) === Number(id)) {
        list[i].status = status;
        list[i].catatan_admin = catatan;
        list[i].updated_at = new Date().toISOString();
        updated = list[i];
        break;
      }
    }
    saveReports(list);
    return updated;
  }

  function deleteReport(id) {
    var list = getReports().filter(function (item) {
      return Number(item.id) !== Number(id);
    });
    saveReports(list);
    return list;
  }

  function resetDemoData() {
    var fresh = cloneDefaults();
    saveReports(fresh);
    return fresh;
  }

  function getStats() {
    var list = getReports();
    var stats = { total: list.length, menunggu: 0, diproses: 0, selesai: 0 };
    list.forEach(function (item) {
      if (item.status === "Menunggu") stats.menunggu++;
      else if (item.status === "Diproses") stats.diproses++;
      else if (item.status === "Selesai") stats.selesai++;
    });
    return stats;
  }

  function maskPhone(phone) {
    var digits = String(phone || "").replace(/\D/g, "");
    if (digits.length < 7) return "***";
    return digits.slice(0, 4) + "-****-" + digits.slice(-4);
  }

  function toWaNumber(phone) {
    var digits = String(phone || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.indexOf("0") === 0) return "62" + digits.slice(1);
    return digits;
  }

  function formatDate(isoStr) {
    try {
      var d = new Date(isoStr);
      return d.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      });
    } catch (e) {
      return isoStr;
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getStatusClass(status) {
    if (status === "Diproses") return "badge-diproses";
    if (status === "Selesai") return "badge-selesai";
    return "badge-menunggu";
  }

  function loginAdmin(username, password) {
    if (username === "admin_penggarutan" && password === "penggarutan2026") {
      var session = {
        username: "admin_penggarutan",
        nama: "Kasi Pelayanan Desa Penggarutan",
        loggedInAt: new Date().toISOString()
      };
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
      return session;
    }
    return null;
  }

  function getAdminSession() {
    try {
      var raw = localStorage.getItem(ADMIN_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function logoutAdmin() {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  }

  global.DesaStorage = {
    getReports: getReports,
    addReport: addReport,
    updateReport: updateReport,
    deleteReport: deleteReport,
    resetDemoData: resetDemoData,
    getStats: getStats,
    maskPhone: maskPhone,
    toWaNumber: toWaNumber,
    formatDate: formatDate,
    escapeHtml: escapeHtml,
    getStatusClass: getStatusClass,
    loginAdmin: loginAdmin,
    getAdminSession: getAdminSession,
    logoutAdmin: logoutAdmin
  };
})(window);
