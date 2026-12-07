(function () {
  var form = document.getElementById("vote-form");
  var first = document.getElementById("first");
  var last = document.getElementById("last");
  var mySelect = document.getElementById("my-advisory");
  var voteStep = document.getElementById("vote-step");
  var blocks = document.getElementById("grade-blocks");
  var showOther = document.getElementById("show-other");
  var otherGrade = document.getElementById("other-grade");
  var errorBox = document.getElementById("error");
  var submitBtn = document.getElementById("submit");

  var myAdvisory = "";
  var myGrade = null;
  var picks = {}; // grade -> advisory id, e.g. { "10": "10-4" }
  var shownGrades = [];

  // Fill the "your advisory" dropdown, grouped by grade.
  GRADES.forEach(function (g) {
    var group = document.createElement("optgroup");
    group.label = "Grade " + g;
    ADVISORIES[g].forEach(function (name, i) {
      var opt = document.createElement("option");
      opt.value = g + "-" + (i + 1);
      opt.textContent = name + " (Grade " + g + ")";
      group.appendChild(opt);
    });
    mySelect.appendChild(group);
  });

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.hidden = !msg;
  }

  function renderGrade(g) {
    var block = document.createElement("div");
    block.className = "grade-block";
    block.dataset.grade = g;

    var h = document.createElement("h3");
    h.textContent = "Grade " + g + (g === myGrade ? " (required)" : "");
    if (g !== myGrade) {
      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "link-btn";
      remove.textContent = "Remove";
      remove.addEventListener("click", function () {
        delete picks[g];
        shownGrades = shownGrades.filter(function (x) { return x !== g; });
        block.remove();
        refreshOtherGrades();
      });
      h.appendChild(remove);
    }
    block.appendChild(h);

    var grid = document.createElement("div");
    grid.className = "choices";
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", "Grade " + g + " advisories");
    ADVISORIES[g].forEach(function (name, i) {
      var id = g + "-" + (i + 1);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "choice";
      b.textContent = name;
      b.setAttribute("aria-pressed", "false");
      if (id === myAdvisory) {
        b.disabled = true;
        b.title = "This is your advisory.";
      }
      b.addEventListener("click", function () {
        picks[g] = id;
        grid.querySelectorAll(".choice").forEach(function (c) {
          c.setAttribute("aria-pressed", c === b ? "true" : "false");
        });
        showError("");
      });
      grid.appendChild(b);
    });
    block.appendChild(grid);
    blocks.appendChild(block);
    shownGrades.push(g);
  }

  function refreshOtherGrades() {
    otherGrade.innerHTML = '<option value="">Choose a grade</option>';
    var remaining = GRADES.filter(function (g) { return shownGrades.indexOf(g) === -1; });
    remaining.forEach(function (g) {
      var opt = document.createElement("option");
      opt.value = g;
      opt.textContent = "Grade " + g;
      otherGrade.appendChild(opt);
    });
    document.getElementById("add-grade").hidden = remaining.length === 0;
  }

  mySelect.addEventListener("change", function () {
    myAdvisory = mySelect.value;
    myGrade = myAdvisory ? Number(myAdvisory.split("-")[0]) : null;
    picks = {};
    shownGrades = [];
    blocks.innerHTML = "";
    otherGrade.hidden = true;
    showOther.hidden = false;
    showError("");
    if (!myAdvisory) {
      voteStep.hidden = true;
      return;
    }
    renderGrade(myGrade);
    refreshOtherGrades();
    voteStep.hidden = false;
  });

  showOther.addEventListener("click", function () {
    showOther.hidden = true;
    otherGrade.hidden = false;
    otherGrade.focus();
  });

  otherGrade.addEventListener("change", function () {
    var g = Number(otherGrade.value);
    if (!g) return;
    renderGrade(g);
    refreshOtherGrades();
    otherGrade.value = "";
  });

  var messages = {
    already_voted: "Someone with this name has already voted. Each person can vote once.",
    own_advisory: "You can't vote for your own advisory.",
    own_grade_required: "Please pick an advisory in your own grade.",
    invalid_name: "Please enter your first and last name.",
  };

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    showError("");
    if (!first.value.trim() || !last.value.trim()) {
      return showError("Please enter your first and last name.");
    }
    if (!myAdvisory) {
      return showError("Please choose your advisory.");
    }
    if (!picks[myGrade]) {
      return showError("Please pick an advisory in your own grade.");
    }
    var missing = shownGrades.filter(function (g) { return !picks[g]; });
    if (missing.length) {
      return showError("Please pick an advisory in Grade " + missing[0] + ", or remove that grade.");
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";
    rpc("cast_vote", {
      p_first: first.value,
      p_last: last.value,
      p_advisory: myAdvisory,
      p_picks: picks,
    })
      .then(function () {
        window.location.href = "/thanks";
      })
      .catch(function (err) {
        showError(messages[err.message] || "Your vote didn't go through. Please try again.");
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit vote";
      });
  });
})();
