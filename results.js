(function () {
  var podium = document.getElementById("podium");
  var rotator = document.getElementById("rotator");
  var dots = document.getElementById("dots");
  var judgeBox = document.getElementById("judge-winners");
  var updated = document.getElementById("updated");

  var gradeWinners = []; // [{ grade, names: [...], votes }]
  var rotIndex = 0;

  function fullName(id) {
    return advisoryName(id) + " · Grade " + id.split("-")[0];
  }

  // Groups rows by score (highest first), skipping rows with nothing yet. Ties share a group.
  function rank(rows, key) {
    var groups = [];
    rows
      .filter(function (r) { return Number(r[key]) > 0; })
      .sort(function (a, b) { return Number(b[key]) - Number(a[key]); })
      .forEach(function (r) {
        var last = groups[groups.length - 1];
        if (last && Number(last.value) === Number(r[key])) last.rows.push(r);
        else groups.push({ value: r[key], rows: [r] });
      });
    return groups;
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function renderPodium(tallies) {
    var groups = rank(tallies, "votes").slice(0, 3);
    podium.innerHTML = "";
    if (!groups.length) {
      podium.appendChild(el("p", "empty", "No votes yet."));
      return;
    }
    // Visual order: 2nd, 1st, 3rd.
    [1, 0, 2].forEach(function (i) {
      var g = groups[i];
      var place = el("div", "place p" + (i + 1));
      var names = el("div", "place-names");
      if (g) {
        g.rows.forEach(function (r) { names.appendChild(el("div", "place-name", fullName(r.advisory))); });
        place.appendChild(names);
        place.appendChild(el("div", "place-votes", g.value + " vote" + (Number(g.value) === 1 ? "" : "s")));
      } else {
        place.appendChild(names);
      }
      var block = el("div", "place-block", String(i + 1));
      place.appendChild(block);
      podium.appendChild(place);
    });
  }

  function renderRotator() {
    if (!gradeWinners.length) return;
    rotIndex = rotIndex % gradeWinners.length;
    var w = gradeWinners[rotIndex];
    var slide = el("div", "rot-slide");
    slide.appendChild(el("div", "rot-grade", "Grade " + w.grade));
    if (w.names.length) {
      w.names.forEach(function (n) { slide.appendChild(el("div", "rot-name", n)); });
      slide.appendChild(el("div", "rot-votes", (w.names.length > 1 ? "Tie · " : "") + w.votes + " vote" + (w.votes === 1 ? "" : "s")));
    } else {
      slide.appendChild(el("div", "rot-name muted", "No votes yet"));
    }
    var old = rotator.querySelector(".rot-slide");
    if (old) {
      old.classList.add("out");
      setTimeout(function () { old.remove(); }, 500);
    }
    rotator.appendChild(slide);
    dots.innerHTML = "";
    gradeWinners.forEach(function (_, i) {
      dots.appendChild(el("span", "dot" + (i === rotIndex ? " on" : "")));
    });
  }

  function renderGradeWinners(tallies) {
    gradeWinners = GRADES.map(function (g) {
      var top = rank(tallies.filter(function (r) { return Number(r.grade) === g; }), "votes")[0];
      return {
        grade: g,
        names: top ? top.rows.map(function (r) { return advisoryName(r.advisory); }) : [],
        votes: top ? Number(top.value) : 0,
      };
    });
    if (!rotator.querySelector(".rot-slide")) renderRotator();
  }

  function renderJudges(results) {
    judgeBox.innerHTML = "";
    ["people", "house"].forEach(function (key) {
      var rubric = RUBRICS[key];
      var rows = results.filter(function (r) { return rubric.grades.indexOf(Number(r.grade)) !== -1 && Number(r.judges) > 0; });
      var top = rank(rows, "avg_total")[0];
      var box = el("div", "judge-winner");
      box.appendChild(el("div", "jw-title", rubric.title));
      box.appendChild(el("div", "jw-grades", "Grades " + rubric.grades.join(" & ")));
      if (top) {
        top.rows.forEach(function (r) { box.appendChild(el("div", "jw-name", fullName(r.advisory))); });
        var r0 = top.rows[0];
        box.appendChild(el("div", "jw-score",
          (top.rows.length > 1 ? "Tie · " : "") + "Average " + Number(r0.avg_total).toFixed(1) + " / " + r0.max_total));
      } else {
        box.appendChild(el("div", "jw-name muted", "No scores yet"));
      }
      judgeBox.appendChild(box);
    });
  }

  function load() {
    Promise.all([rpc("get_tallies"), rpc("get_judge_results")])
      .then(function (res) {
        renderPodium(res[0]);
        renderGradeWinners(res[0]);
        renderJudges(res[1]);
        updated.textContent = "Updated at " + new Date().toLocaleTimeString() + ". Refreshes every 10 seconds.";
      })
      .catch(function () {
        updated.textContent = "Couldn't load the latest results. Trying again shortly.";
      });
  }

  load();
  setInterval(load, 10000);
  setInterval(function () {
    if (!gradeWinners.length) return;
    rotIndex += 1;
    renderRotator();
  }, 5000);
})();
