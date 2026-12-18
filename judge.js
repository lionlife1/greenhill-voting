(function () {
  var pickCard = document.getElementById("pick-card");
  var nameSelect = document.getElementById("judge-name");
  var pickError = document.getElementById("pick-error");
  var startBtn = document.getElementById("start");
  var area = document.getElementById("judge-area");
  var stack = document.getElementById("stack");
  var who = document.getElementById("who");
  var progress = document.getElementById("progress");
  var endCard = document.getElementById("end-card");
  var endTitle = document.getElementById("end-title");
  var endText = document.getElementById("end-text");
  var goSkipped = document.getElementById("go-skipped");
  var toast = document.getElementById("toast");
  var jump = document.getElementById("jump");
  var jumpSelect = document.getElementById("jump-select");


  var judge = "";
  var queue = [];   // advisory ids still to show in this pass
  var skipped = []; // advisory ids skipped in this pass
  var scored = {};  // advisory id -> true
  var all = [];
  GRADES.forEach(function (g) {
    ADVISORIES[g].forEach(function (_, i) { all.push(g + "-" + (i + 1)); });
  });

  JUDGES.forEach(function (n) {
    var o = document.createElement("option");
    o.value = n;
    o.textContent = n;
    nameSelect.appendChild(o);
  });
  var saved = localStorage.getItem("judgeName");
  if (saved && JUDGES.indexOf(saved) !== -1) nameSelect.value = saved;

  var toastTimer;
  function showToast(msg, kind) {
    toast.textContent = msg;
    toast.className = "toast show " + (kind || "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.className = "toast"; }, 2200);
  }

  function label(id) {
    return advisoryName(id) + " (Grade " + id.split("-")[0] + ")";
  }

  function updateProgress() {
    var done = Object.keys(scored).length;
    progress.textContent = done + " of " + all.length + " scored";
    buildJump();
  }

  // Bottom-right picker: go straight to any advisory (scored ones can be re-scored).
  function buildJump() {
    jumpSelect.innerHTML = "";
    var first = document.createElement("option");
    first.value = "";
    first.textContent = "Choose an advisory";
    jumpSelect.appendChild(first);
    GRADES.forEach(function (g) {
      var grp = document.createElement("optgroup");
      grp.label = "Grade " + g;
      ADVISORIES[g].forEach(function (_, i) {
        var id = g + "-" + (i + 1);
        var o = document.createElement("option");
        o.value = id;
        o.textContent = advisoryName(id) + (scored[id] ? " ✓ scored" : "");
        grp.appendChild(o);
      });
      jumpSelect.appendChild(grp);
    });
  }

  function setJumpVisible(on) {
    jump.hidden = !on;
    var madeBy = document.getElementById("made-by");
    if (madeBy) madeBy.classList.toggle("raised", on);
    document.body.classList.toggle("has-jump", on);
  }

  jumpSelect.addEventListener("change", function () {
    var id = jumpSelect.value;
    jumpSelect.value = "";
    if (!id) return;
    queue = [id].concat(queue.filter(function (x) { return x !== id; }));
    skipped = skipped.filter(function (x) { return x !== id; });
    endCard.hidden = true;
    area.hidden = false;
    next();
    window.scrollTo(0, 0);
    if (scored[id]) showToast("Already scored. Submitting again replaces your score.");
  });

  startBtn.addEventListener("click", function () {
    if (!nameSelect.value) {
      pickError.textContent = "Please choose your name.";
      pickError.hidden = false;
      return;
    }
    pickError.hidden = true;
    judge = nameSelect.value;
    localStorage.setItem("judgeName", judge);
    startBtn.disabled = true;
    startBtn.textContent = "Loading...";
    rpc("get_judged", { p_judge: judge })
      .then(function (rows) {
        scored = {};
        rows.forEach(function (r) { scored[r.advisory] = true; });
        queue = all.filter(function (id) { return !scored[id]; });
        skipped = [];
        who.textContent = "Judge: " + judge;
        pickCard.hidden = true;
        area.hidden = false;
        setJumpVisible(true);
        updateProgress();
        next();
      })
      .catch(function () {
        pickError.textContent = "Couldn't connect. Please try again.";
        pickError.hidden = false;
      })
      .then(function () {
        startBtn.disabled = false;
        startBtn.textContent = "Start judging";
      });
  });

  document.getElementById("switch").addEventListener("click", function () {
    area.hidden = true;
    endCard.hidden = true;
    stack.innerHTML = "";
    pickCard.hidden = false;
    setJumpVisible(false);
  });

  goSkipped.addEventListener("click", function () {
    queue = skipped;
    skipped = [];
    endCard.hidden = true;
    area.hidden = false;
    next();
  });

  document.getElementById("finish").addEventListener("click", function () {
    skipped = [];
    showEnd();
  });

  function showEnd() {
    area.hidden = true;
    endCard.hidden = false;
    var left = all.length - Object.keys(scored).length;
    if (skipped.length) {
      endTitle.textContent = "Almost done!";
      endText.textContent = "You skipped " + skipped.length + " advisor" + (skipped.length === 1 ? "y" : "ies") +
        ". Do you want to go back to the skipped ones?";
      goSkipped.hidden = false;
      document.getElementById("finish").hidden = false;
    } else {
      endTitle.textContent = "Thank you for judging!";
      endText.textContent = left
        ? "You scored " + (all.length - left) + " of " + all.length + " advisories. You can come back to this page any time to score the rest."
        : "You scored every advisory.";
      goSkipped.hidden = true;
      document.getElementById("finish").hidden = true;
    }
  }

  function next() {
    stack.innerHTML = "";
    if (!queue.length) return showEnd();
    stack.appendChild(buildCard(queue[0]));
  }

  function buildCard(id) {
    var grade = Number(id.split("-")[0]);
    var rubric = rubricFor(grade);
    var max = rubric.categories.length * 5;
    var picks = [];

    var card = document.createElement("div");
    card.className = "card swipe-card";
    var inner = document.createElement("div");
    inner.className = "card-inner";
    card.appendChild(inner);

    var stampSkip = document.createElement("div");
    stampSkip.className = "stamp skip";
    stampSkip.textContent = "Skipped";
    var stampDone = document.createElement("div");
    stampDone.className = "stamp done";
    stampDone.textContent = "Scored";
    card.appendChild(stampSkip);
    card.appendChild(stampDone);

    var head = document.createElement("div");
    head.className = "judge-head";
    head.innerHTML = '<div class="kicker"></div><h2></h2>';
    head.querySelector(".kicker").textContent = rubric.title + " · Grade " + grade;
    head.querySelector("h2").textContent = advisoryName(id);
    inner.appendChild(head);

    var table = document.createElement("div");
    table.className = "rubric";
    rubric.categories.forEach(function (cat, ci) {
      var row = document.createElement("div");
      row.className = "rubric-row";
      var name = document.createElement("div");
      name.className = "rubric-cat";
      name.textContent = cat;
      var opts = document.createElement("div");
      opts.className = "rubric-opts";
      opts.setAttribute("role", "radiogroup");
      opts.setAttribute("aria-label", cat);
      for (var v = 1; v <= 5; v++) {
        (function (v) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "score-btn";
          b.textContent = v;
          b.setAttribute("role", "radio");
          b.setAttribute("aria-checked", "false");
          b.addEventListener("click", function () {
            picks[ci] = v;
            opts.querySelectorAll(".score-btn").forEach(function (x) {
              x.setAttribute("aria-checked", x === b ? "true" : "false");
            });
            row.classList.remove("missing");
            updateTotal();
          });
          opts.appendChild(b);
        })(v);
      }
      row.appendChild(name);
      row.appendChild(opts);
      table.appendChild(row);
    });
    inner.appendChild(table);

    var totalEl = document.createElement("div");
    totalEl.className = "rubric-total";
    inner.appendChild(totalEl);
    function updateTotal() {
      var sum = 0, n = 0;
      for (var i = 0; i < rubric.categories.length; i++) if (picks[i]) { sum += picks[i]; n++; }
      totalEl.innerHTML = "Total: <strong>" + (n ? sum : "__") + "</strong> / " + max;
    }
    updateTotal();

    var err = document.createElement("p");
    err.className = "error";
    err.hidden = true;
    inner.appendChild(err);

    var actions = document.createElement("div");
    actions.className = "judge-actions";
    var skipBtn = document.createElement("button");
    skipBtn.type = "button";
    skipBtn.className = "btn skip-btn";
    skipBtn.textContent = "Skip";
    var submitBtn = document.createElement("button");
    submitBtn.type = "button";
    submitBtn.className = "btn";
    submitBtn.textContent = "Submit score";
    actions.appendChild(skipBtn);
    actions.appendChild(submitBtn);
    inner.appendChild(actions);

    var busy = false;

    function fly(dir, then) {
      busy = true;
      card.classList.add("flying");
      if (dir === "up") {
        stampDone.style.opacity = 1;
        card.style.transform = "translateY(-120vh) rotate(-4deg)";
      } else {
        stampSkip.style.opacity = 1;
        card.style.transform = "translateX(" + (dir === "left" ? -130 : 130) + "vw) rotate(" + (dir === "left" ? -24 : 24) + "deg)";
      }
      card.style.opacity = 0;
      setTimeout(then, 380);
    }

    function skip(dir) {
      if (busy) return;
      queue.shift();
      skipped.push(id);
      showToast("Skipped " + label(id), "skip");
      fly(dir || "left", next);
    }

    skipBtn.addEventListener("click", function () { skip("left"); });

    submitBtn.addEventListener("click", function () {
      if (busy) return;
      var missing = false;
      table.querySelectorAll(".rubric-row").forEach(function (row, i) {
        if (!picks[i]) { row.classList.add("missing"); missing = true; }
      });
      if (missing) {
        err.textContent = "Please score every category, or skip this advisory.";
        err.hidden = false;
        return;
      }
      err.hidden = true;
      busy = true;
      submitBtn.disabled = true;
      submitBtn.textContent = "Saving...";
      rpc("submit_score", { p_judge: judge, p_advisory: id, p_scores: picks.slice(0, rubric.categories.length) })
        .then(function () {
          scored[id] = true;
          queue.shift();
          updateProgress();
          showToast("Saved " + label(id), "done");
          busy = false;
          fly("up", next);
        })
        .catch(function () {
          busy = false;
          submitBtn.disabled = false;
          submitBtn.textContent = "Submit score";
          err.textContent = "That score didn't save. Please try again.";
          err.hidden = false;
        });
    });

    // Swipe sideways to skip (touch or mouse). Taps on buttons are left alone.
    var startX = 0, startY = 0, dx = 0, dragging = false, decided = false, pid = null;
    card.addEventListener("pointerdown", function (e) {
      if (busy || e.target.closest("button, select, input")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      startX = e.clientX; startY = e.clientY; dx = 0;
      dragging = true; decided = false; pid = e.pointerId;
    });
    card.addEventListener("pointermove", function (e) {
      if (!dragging || e.pointerId !== pid) return;
      var mx = e.clientX - startX, my = e.clientY - startY;
      if (!decided) {
        if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
        decided = true;
        if (Math.abs(my) > Math.abs(mx)) { dragging = false; return; } // vertical: let the page scroll
        card.setPointerCapture(pid);
        card.classList.add("dragging");
      }
      dx = mx;
      card.style.transform = "translateX(" + dx + "px) rotate(" + dx / 18 + "deg)";
      stampSkip.style.opacity = Math.min(1, Math.abs(dx) / 120);
    });
    function end(e) {
      if (!dragging || e.pointerId !== pid) return;
      dragging = false;
      card.classList.remove("dragging");
      if (!decided) return;
      if (Math.abs(dx) > 110) {
        skip(dx < 0 ? "left" : "right");
      } else {
        card.style.transform = "";
        stampSkip.style.opacity = 0;
      }
    }
    card.addEventListener("pointerup", end);
    card.addEventListener("pointercancel", end);

    setTimeout(function () { pipeBorder(card); }, 0);
    return card;
  }
})();
