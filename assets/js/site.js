/* Jhenaidah Bar Association — front-end behaviour */
document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  /* ---------------------------------------------- content (admin overrides) */
  function effective() {
    return window.CONTENT || { members: [], notices: [], news: [], events: [] };
  }
  var CONTENT = effective();

  function applyOverrides() {
    var nBody = document.getElementById("noticeRows");
    if (nBody) {
      nBody.innerHTML = CONTENT.notices.map(function (n, i) {
        return '<tr><td class="idx">' + (i + 1) + '</td><td><a href="notice-detail.html">' + n.title +
          '</a></td><td><a class="btn btn--sm btn--green" href="#">Download</a></td><td>' + n.date +
          '</td><td><a class="btn btn--sm btn--blue" href="notice-detail.html">View</a></td></tr>';
      }).join("");
    }
    var nRows = document.getElementById("newsRows");
    if (nRows) {
      nRows.innerHTML = CONTENT.news.map(function (n, i) {
        return '<div class="list-row" style="grid-template-columns:150px minmax(0,1fr);padding:14px 16px">' +
          '<img src="assets/img/news-' + ((i % 3) + 1) + '.jpg" alt="" style="width:150px;height:100px">' +
          '<div><p class="list-row__title" style="font-size:16px"><a href="news-detail.html">' + n.title + '</a></p>' +
          '<span class="list-row__meta">' + n.date + '</span>' +
          '<p style="font-size:14px;color:#5b6b74;margin:6px 0 0">' + (n.desc || "") + "</p></div></div>";
      }).join("");
    }
    var eBody = document.getElementById("eventRows");
    if (eBody) {
      eBody.innerHTML = CONTENT.events.map(function (e, i) {
        return '<tr><td><img src="assets/img/news-' + ((i % 3) + 1) + '.jpg" alt="" style="width:90px;height:60px;object-fit:cover"></td>' +
          "<td><a href=\"events.html\">" + e.title + "</a></td><td>" + e.date + "</td><td>" +
          (e.desc || "").slice(0, 60) + '…</td><td><a class="btn btn--sm btn--blue" href="events.html">View</a></td></tr>';
      }).join("");
    }
  }
  applyOverrides();

  /* ---------------------------------------------------------- mobile nav */
  var toggle = document.getElementById("navToggle");
  var list = document.getElementById("navList");
  if (toggle && list) {
    toggle.addEventListener("click", function () {
      list.classList.toggle("is-open");
    });
  }

  /* --------------------------------------------------------- hero slider */
  var slides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
  var dotsHost = document.getElementById("heroDots");
  if (slides.length) {
    var idx = 0;
    var timer = null;
    if (dotsHost) {
      slides.forEach(function (_, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Slide " + (i + 1));
        if (i === 0) b.className = "is-active";
        b.addEventListener("click", function () { go(i); restart(); });
        dotsHost.appendChild(b);
      });
    }
    function go(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle("is-active", i === idx); });
      if (dotsHost) {
        Array.prototype.forEach.call(dotsHost.children, function (d, i) {
          d.classList.toggle("is-active", i === idx);
        });
      }
    }
    function restart() {
      clearInterval(timer);
      timer = setInterval(function () { go(idx + 1); }, 5000);
    }
    var prev = document.querySelector('[data-hero="prev"]');
    var next = document.querySelector('[data-hero="next"]');
    if (prev) prev.addEventListener("click", function () { go(idx - 1); restart(); });
    if (next) next.addEventListener("click", function () { go(idx + 1); restart(); });
    restart();
  }

  /* ------------------------------------------------------- search widgets */
  document.querySelectorAll("[data-search-go]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var scope = btn.closest(".panel") || document;
      var q = scope.querySelector('input[type="search"]');
      var target = btn.getAttribute("data-search-go");
      var val = q && q.value ? q.value.trim() : "";
      window.location.href = target + (val ? "?q=" + encodeURIComponent(val) : "");
    });
  });

  document.querySelectorAll("[data-voter-go]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var scope = btn.closest(".panel") || document;
      var input = scope.querySelector("#voterId") || document.getElementById("voterId");
      var id = input && input.value ? input.value.trim() : "";
      if (!id) { input && input.focus(); return; }
      var found = CONTENT.members.filter(function (m) { return m.id === id; })[0];
      var host = document.getElementById("voterResult");
      if (host) {
        host.innerHTML = found
          ? '<div class="alert alert--ok">Member found: <a href="member.html?id=' + found.id + '">' + found.name + " (" + found.id + ")</a></div>"
          : '<div class="alert alert--err">No member found with ID ' + id + ".</div>";
        return;
      }
      if (found) window.location.href = "member.html?id=" + encodeURIComponent(id);
      else window.location.href = "member.html?id=" + encodeURIComponent(id);
    });
  });

  /* ------------------------------------------------- member directory filter */
  var grid = document.getElementById("memberGrid");
  if (grid && CONTENT.members.length) {
    var q = document.getElementById("mQ");
    var zilla = document.getElementById("mZilla");
    var blood = document.getElementById("mBlood");
    var params = new URLSearchParams(window.location.search);
    if (params.get("q") && q) q.value = params.get("q");

    function card(m) {
      return '<a class="person-card" href="member.html?id=' + m.id + '">' +
        '<img src="assets/img/people/' + m.photo + '" alt="' + m.name + '" loading="lazy">' +
        '<p class="person-card__name">' + m.name + "</p>" +
        '<p class="person-card__role">' + m.role + "</p></a>";
    }
    function apply() {
      var term = (q && q.value || "").trim().toLowerCase();
      var z = zilla ? zilla.value : "";
      var b = blood ? blood.value : "";
      var rows = CONTENT.members.filter(function (m) {
        var hit = !term ||
          m.name.toLowerCase().indexOf(term) > -1 ||
          m.id.indexOf(term) > -1 ||
          (m.phone || "").replace(/\D/g, "").indexOf(term.replace(/\D/g, "") || "§") > -1;
        return hit && (!z || m.zilla === z) && (!b || m.blood === b);
      });
      grid.innerHTML = rows.length ? rows.map(card).join("") :
        '<p style="padding:20px;color:#7f8f97">No member found.</p>';
      var bar = document.querySelector(".sec-title__extra");
      if (bar) bar.textContent = "Showing " + rows.length + " of " + CONTENT.members.length;
    }
    [q, zilla, blood].forEach(function (el) { el && el.addEventListener("input", apply); });
    apply();
  }

  /* ------------------------------------------------------ member profile */
  var profileRoot = document.getElementById("profileRoot");
  if (profileRoot) {
    var id = new URLSearchParams(window.location.search).get("id");
    var found = CONTENT.members.filter(function (m) { return m.id === id; })[0];
    if (!found) {
      profileRoot.innerHTML = '<div class="panel"><div class="sec-title"><span>Member Profile</span></div>' +
        '<div class="panel__body" style="padding:40px;text-align:center"><p>No member found with ID ' +
        (id ? String(id).replace(/[<>&]/g, "") : "—") + ".</p>" +
        '<a class="btn" href="members.html">Back to Member Directory</a></div></div>';
      return;
    }
    document.title = found.name + " | " + document.title;
    profileRoot.innerHTML =
      '<div class="panel" style="padding:0">' +
        '<div class="profile-banner">' +
          '<img class="cover" src="assets/img/slide-1.jpg" alt="">' +
          '<img class="profile-photo" src="assets/img/people/' + found.photo + '" alt="' + found.name + '">' +
        "</div>" +
        '<div class="profile-card">' +
          '<div class="profile-idbar"><div><b>MEMBER ID</b>' + found.id +
          '</div><div style="text-align:right;color:#2f8f6f"><b style="color:#2f8f6f">MEMBER STATUS</b>Active Member</div></div>' +
          '<h1 class="profile-name">' + found.name + "</h1>" +
          '<p class="profile-sub">A Proud Member of Jhenaidah Bar Association</p>' +
          '<p class="profile-roles">' + found.role + "</p>" +
          '<div class="profile-contact">' +
            '<span class="item"><span class="dot">&#9742;</span>' + (found.phone || "—") + "</span>" +
            '<span class="item"><span class="dot">&#64;</span>' + (found.email || "—") + "</span>" +
            '<span class="item"><span class="dot">&#9990;</span>' + (found.phone || "—") + "</span>" +
          "</div>" +
          '<h2 class="profile-section-title">Bio Info</h2>' +
          "<p style=\"text-align:center;color:#41525b\">A member of the Jhenaidah Bar Association, practising at the courts of Jhenaidah.</p>" +
          '<div class="info-cols">' +
            '<div class="info-block"><h3>Personal Information</h3>' +
              row("Father's Name", "—") + row("Date of Birth", "—") + row("Religion", "Islam") +
              row("Gender", "—") + row("Blood Group", found.blood) + row("NID No", "Verified") +
              row("District", found.zilla) +
              '<div class="info-address"><b>Present Address</b>Jhenaidah, Bangladesh</div>' +
              '<div class="info-address"><b>Permanent Address</b>Jhenaidah, Bangladesh</div>' +
            "</div>" +
            '<div class="info-block"><h3>JBA Information</h3>' +
              row("Member ID", found.id) + row("Designation", found.role) + row("Member Status", "Active Member") +
              row("Category of Member", "General Member") +
              '<div class="info-address"><b>Chamber Address</b>Jhenaidah Bar Association Building, Jhenaidah</div>' +
            "</div>" +
          "</div>" +
          '<div class="share-row">' +
            '<a href="#" aria-label="Facebook">f</a><a href="#" aria-label="Twitter">t</a>' +
            '<a href="#" aria-label="LinkedIn">in</a><a href="#" aria-label="Print">&#128424;</a>' +
          "</div>" +
        "</div>" +
      "</div>" +
      '<p style="margin-top:14px"><a href="members.html">&lsaquo; Back to Member Directory</a></p>';
  }
  function row(label, value) {
    return '<div class="info-row"><dt>' + label + "</dt><span>:</span><dd>" + (value || "—") + "</dd></div>";
  }

  /* --------------------------------------------------------------- forms */
  var contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      document.getElementById("contactMsg").innerHTML =
        '<div class="alert alert--ok">Thank you — your message has been recorded. The office will reply during office hours.</div>';
      contactForm.reset();
    });
  }
  var regForm = document.getElementById("regForm");
  if (regForm) {
    regForm.addEventListener("submit", function (e) {
      e.preventDefault();
      document.getElementById("regMsg").innerHTML =
        '<div class="alert alert--ok">Application submitted. Please bring the printed form and attested documents to the association office.</div>';
    });
  }
  var loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      document.getElementById("loginMsg").innerHTML =
        '<div class="alert alert--err">Member login will be available once the member database is connected.</div>';
    });
  }

  /* voter list page: filter the member table by membership number / name */
  var vlBtn = document.getElementById("voterListSearch");
  if (vlBtn) {
    var vlInput = document.getElementById("voterNo");
    var vlOut = document.getElementById("voterListResult");
    var vlTpl = document.getElementById("voterRows");
    var runVoter = function () {
      var q = (vlInput.value || "").trim().toLowerCase();
      var rows = vlTpl ? Array.prototype.slice.call(vlTpl.content.querySelectorAll("tr")) : [];
      var hits = rows.filter(function (tr) {
        var text = tr.textContent.toLowerCase();
        return !q || text.indexOf(q) !== -1;
      });
      if (!hits.length) {
        vlOut.innerHTML = '<p class="empty-note" style="margin-top:16px">No member found for “' + (vlInput.value || "") + '”.</p>';
        return;
      }
      var head = '<table class="data-table" style="margin-top:16px"><thead><tr><th class="idx">#</th><th>Member ID</th><th>Name</th><th>Designation</th><th>Zilla</th></tr></thead><tbody>';
      var body = hits.map(function (tr, i) {
        var cells = tr.querySelectorAll("td");
        return "<tr><td class='idx'>" + (i + 1) + "</td>" + Array.prototype.slice.call(cells, 1).map(function (td) { return td.outerHTML; }).join("") + "</tr>";
      }).join("");
      vlOut.innerHTML = head + body + "</tbody></table>";
    };
    vlBtn.addEventListener("click", runVoter);
    vlInput.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); runVoter(); } });
  }


  /* apprentice photo preview */
  var appPhoto = document.getElementById("appPhoto");
  if (appPhoto) {
    appPhoto.addEventListener("change", function () {
      var f = appPhoto.files && appPhoto.files[0];
      var prev = document.getElementById("appPhotoPreview");
      if (!f || !prev) return;
      var r = new FileReader();
      r.onload = function (e) { prev.src = e.target.result; };
      r.readAsDataURL(f);
    });
  }

});
