// Edit the names in quotes to rename an advisory. Keep the order: votes are stored by
// position (for example "9-3" is the third advisory in grade 9), so reordering or
// inserting a name after voting starts would move existing votes to a different advisory.
// The database accepts positions 1 to 11 per grade, so adding a 12th name also needs a migration.
window.ADVISORIES = {
  9: [
    "Allison", "Chambers", "Haskins", "Jarnagin",
    "Lytle", "Mariel", "Ornelas", "N. Park",
    "Ramos", "Woolley", "Zuffranieri",
  ],
  10: [
    "Almanza", "Cantu", "Fanning", "Fernandez",
    "Harkey", "Hearne", "Kingkaysone", "Lynch",
    "Ramirez", "Shubells", "Solonick",
  ],
  11: [
    "Colvin", "Cotton", "Craig", "Garza",
    "Harrison", "Hensen", "Khan", "E. Park",
    "Parker", "Thomas", "Warner",
  ],
  12: [
    "Battis", "Bresie", "Gajderowicz", "Gallegos",
    "Kendall", "Maegher", "Mercurio", "Myhre",
    "Parnell", "Sandler", "Vadnais",
  ],
};

window.GRADES = [9, 10, 11, 12];

// Faculty judges. If you change this list, change the same list in the submit_score
// database function too, or that judge's scores will be refused.
window.JUDGES = [
  "Dean Miller", "Mr. Worcester", "Mrs. Davis", "Mr. Turbyne", "Mrs. Fisher", "Mr. Mills",
  "Mr. Todd", "Mr. Olympia", "Mrs. Crockett", "Mr. Lopez", "Mr. Martinez",
];

// Judging rubrics, each category scored 1 to 5. The order here is the order the scores are stored in.
window.RUBRICS = {
  people: {
    title: "Gingerbread People",
    grades: [9, 10],
    categories: ["Following rules and guidelines", "Creativity", "Organization", "Cohesion/Stability", "WOW Factor"],
  },
  house: {
    title: "Gingerbread House",
    grades: [11, 12],
    categories: ["Following rules and guidelines", "Creativity", "Stability", "Height", "Aesthetics", "Holiday spirit"],
  },
};
window.rubricFor = function (grade) {
  return Number(grade) <= 10 ? window.RUBRICS.people : window.RUBRICS.house;
};

// Public (publishable) Supabase settings. The database only allows voting and reading totals.
window.SUPABASE_URL = "https://qwsunsiruvwzcgwbcxqs.supabase.co";
window.SUPABASE_KEY = "sb_publishable_vkx0ozuPucbOV2Cj2V2VPA_OInnemEM";

window.advisoryName = function (id) {
  var parts = String(id).split("-");
  var list = window.ADVISORIES[parts[0]] || [];
  return list[Number(parts[1]) - 1] || id;
};

window.rpc = function (fn, body) {
  return fetch(window.SUPABASE_URL + "/rest/v1/rpc/" + fn, {
    method: "POST",
    headers: {
      apikey: window.SUPABASE_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body || {}),
  }).then(function (res) {
    return res.json().then(function (data) {
      if (!res.ok) {
        var err = new Error((data && data.message) || "request_failed");
        throw err;
      }
      return data;
    });
  });
};
