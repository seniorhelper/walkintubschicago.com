/* Quote forms (home form and every inner page).
   Posts straight to the Eye To Ad lead server (clients.eyetoad.com/lead/send.php), which saves the
   lead first and then emails the alert. No third-party form service is used.
   Spam guards: honeypots (_honey, _honey2) and a minimum time on page. Success is shown only when the
   lead server answers {ok:true}; anything else shows the phone number. Details travel in the
   POST body only, never in the URL. */
(function () {
  "use strict";
  var LEAD = "https://clients.eyetoad.com/lead/send.php";
  var PHONE = "1-888-779-2284";
  var shown = Date.now();
  var SITE = location.hostname.replace(/^www\./, "");

  function post(fd) {
    return fetch(LEAD, { method: "POST", body: fd, headers: { "Accept": "application/json" }, credentials: "omit", referrerPolicy: "strict-origin-when-cross-origin" })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (r.ok && j && j.ok) { return j; }
          throw new Error("lead-server " + r.status);
        });
      });
  }

  function wire(form) {
    if (!form || form.__leadWired) { return; }
    form.__leadWired = true;
    var status = form.querySelector(".formStatus,#formStatus");
    if (!status) { status = document.createElement("div"); status.className = "formStatus"; form.appendChild(status); }
    var legacy = status.id === "formStatus" && !status.classList.contains("formStatus");
    var btn = form.querySelector('button[type="submit"],.btnSubmit');
    var btnText = btn ? btn.textContent : "";
    function say(text, kind) {
      status.textContent = text;
      status.className = legacy ? (kind || "") : "formStatus" + (kind ? " " + kind : "");
    }
    var f1 = form.elements["form_loaded_at"], f2 = form.elements["source_page"];
    if (f1) { f1.value = String(shown); }
    if (f2) { f2.value = location.pathname; }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var hp = form.querySelector('input[name="_honey"],input[name="_honey2"]');
      var hp2 = form.querySelector('input[name="_honey2"]');
      if ((hp && hp.value.trim()) || (hp2 && hp2.value.trim())) { say("Thank you. Your request was sent.", "success"); form.reset(); return; }
      if (Date.now() - shown < 3000) { say("Please take a moment to check your details, then press send again.", "error"); return; }
      var name = form.elements["user_name"], phone = form.elements["user_phone"], zip = form.elements["user_zip"];
      if (!name.value.trim() || !phone.value.trim() || !zip.value.trim()) { say("Please fill in your name, phone number and ZIP code.", "error"); return; }
      var digits = phone.value.replace(/\D/g, "");
      if (digits.length < 10 || /^(\d)\1{9,}$/.test(digits)) { say("Please enter a phone number with area code so a specialist can call you back.", "error"); phone.focus(); return; }
      if (!/^\d{5}(-\d{4})?$/.test(zip.value.trim())) { say("Please enter a 5-digit ZIP code for the home.", "error"); zip.focus(); return; }
      var fd = new FormData(form);
      fd.delete("_honey");
      fd.delete("_honey2");
      fd.append("site", SITE);
      fd.append("page", location.pathname.slice(0, 300));
      fd.append("_t", String(shown));
      fd.append("_subject", "New lead - " + SITE);
      try {
        var q = new URLSearchParams(location.search);
        ["utm_source", "utm_medium", "utm_campaign", "gclid"].forEach(function (k) {
          var v = q.get(k); if (v) { fd.append("lead_" + k, v.slice(0, 120)); }
        });
        var ref = document.referrer && document.referrer.indexOf(location.host) === -1 ? document.referrer.slice(0, 200) : "";
        if (ref) { fd.append("lead_referrer", ref); }
      } catch (err) { /* ignore */ }
      fd.append("lead_device", window.innerWidth < 760 ? "phone" : "desktop");
      if (btn) { btn.disabled = true; btn.textContent = "Sending..."; }
      say("", "");
      // One retry, so a brief network blip does not lose a lead.
      post(fd).catch(function () { return new Promise(function (res) { setTimeout(res, 1200); }).then(function () { return post(fd); }); })
        .then(function () {
          say("Thank you. Your request was sent. A specialist will contact you, usually within one business day. Need us sooner? Call " + PHONE + ".", "success");
          form.reset();
          if (f1) { f1.value = String(shown); }
          if (f2) { f2.value = location.pathname; }
          if (window.gtag) { try { window.gtag("event", "generate_lead", { form_id: form.id || "quoteForm" }); } catch (err) { /* ignore */ } }
        })
        .catch(function () { say("Sorry, that did not go through. Please call " + PHONE + " and we will help you by phone.", "error"); })
        .then(function () { if (btn) { btn.disabled = false; btn.textContent = btnText; } });
    });
  }

  function init() {
    var list = document.querySelectorAll("form.quoteForm,form#quoteForm");
    for (var i = 0; i < list.length; i++) { wire(list[i]); }
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }
})();
