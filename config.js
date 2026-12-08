// Edit the names in quotes to rename an advisory. Keep 12 per grade and keep the order:
// votes are stored by position (for example "9-3" is the third advisory in grade 9),
// so renaming here updates the voting page and the tallies page right away.
window.ADVISORIES = {
  9: [
    "Advisory 1", "Advisory 2", "Advisory 3", "Advisory 4",
    "Advisory 5", "Advisory 6", "Advisory 7", "Advisory 8",
    "Advisory 9", "Advisory 10", "Advisory 11", "Advisory 12",
  ],
  10: [
    "Advisory 1", "Advisory 2", "Advisory 3", "Advisory 4",
    "Advisory 5", "Advisory 6", "Advisory 7", "Advisory 8",
    "Advisory 9", "Advisory 10", "Advisory 11", "Advisory 12",
  ],
  11: [
    "Advisory 1", "Advisory 2", "Advisory 3", "Advisory 4",
    "Advisory 5", "Advisory 6", "Advisory 7", "Advisory 8",
    "Advisory 9", "Advisory 10", "Advisory 11", "Advisory 12",
  ],
  12: [
    "Advisory 1", "Advisory 2", "Advisory 3", "Advisory 4",
    "Advisory 5", "Advisory 6", "Advisory 7", "Advisory 8",
    "Advisory 9", "Advisory 10", "Advisory 11", "Advisory 12",
  ],
};

window.GRADES = [9, 10, 11, 12];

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
