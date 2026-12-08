// Shared holiday decorations (inline SVG, flat colors only).
(function () {
  var sprites =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' +
    // Gingerbread person
    '<symbol id="gb-man" viewBox="0 0 100 120">' +
    '<path fill="#a8642f" d="M50 4c11 0 19 8 19 19 0 6-3 11-7 15h20c7 0 11 4 11 10s-4 9-11 9H68v13l13 27c3 7 1 12-4 14s-10 0-13-6L50 84 36 109c-3 6-8 8-13 6s-7-7-4-14l13-27V57H18c-7 0-11-3-11-9s4-10 11-10h20c-4-4-7-9-7-15C31 12 39 4 50 4z"/>' +
    '<path fill="none" stroke="#fffaf0" stroke-width="3" stroke-linecap="round" d="M14 44c3 3 0 6 3 9M86 44c-3 3 0 6-3 9M27 104c3-2 6 1 9-2M73 104c-3-2-6 1-9-2M42 31c5 4 11 4 16 0"/>' +
    '<circle cx="43" cy="20" r="3" fill="#fffaf0"/><circle cx="57" cy="20" r="3" fill="#fffaf0"/>' +
    '<circle cx="50" cy="50" r="4" fill="#c8102e"/><circle cx="50" cy="63" r="4" fill="#2e7d32"/><circle cx="50" cy="76" r="4" fill="#c8102e"/>' +
    '</symbol>' +
    // Candy cane
    '<symbol id="cane" viewBox="0 0 60 130">' +
    '<path fill="none" stroke="#fffaf0" stroke-width="14" stroke-linecap="round" d="M15 124V38c0-16 9-28 21-28s17 10 17 22"/>' +
    '<path fill="none" stroke="#c8102e" stroke-width="14" stroke-dasharray="9 11" stroke-linecap="butt" d="M15 124V38c0-16 9-28 21-28s17 10 17 22"/>' +
    '</symbol>' +
    // Peppermint
    '<symbol id="mint" viewBox="0 0 60 60">' +
    '<circle cx="30" cy="30" r="27" fill="#fffaf0" stroke="#c8102e" stroke-width="3"/>' +
    '<path fill="#c8102e" d="M30 30 30 5a25 25 0 0 1 17 7zM30 30 55 30a25 25 0 0 1-7 17zM30 30 30 55a25 25 0 0 1-17-7zM30 30 5 30a25 25 0 0 1 7-17z"/>' +
    '<circle cx="30" cy="30" r="5" fill="#fffaf0"/>' +
    '</symbol>' +
    // Holly
    '<symbol id="holly" viewBox="0 0 90 60">' +
    '<path fill="#2e7d32" d="M45 32C35 18 22 12 6 14c4 4 3 8 0 11 6 1 8 5 7 10 5-3 10-2 12 3 4-6 11-8 20-6z"/>' +
    '<path fill="#2e7d32" d="M45 32c10-14 23-20 39-18-4 4-3 8 0 11-6 1-8 5-7 10-5-3-10-2-12 3-4-6-11-8-20-6z"/>' +
    '<circle cx="39" cy="36" r="7" fill="#c8102e"/><circle cx="51" cy="36" r="7" fill="#c8102e"/><circle cx="45" cy="45" r="7" fill="#c8102e"/>' +
    '</symbol>' +
    // Gumdrop
    '<symbol id="gumdrop" viewBox="0 0 40 36">' +
    '<path d="M4 33c0-17 7-29 16-29s16 12 16 29z"/>' +
    '<circle cx="13" cy="20" r="1.6" fill="#fffaf0"/><circle cx="24" cy="14" r="1.6" fill="#fffaf0"/><circle cx="27" cy="25" r="1.6" fill="#fffaf0"/><circle cx="18" cy="28" r="1.6" fill="#fffaf0"/>' +
    '</symbol>' +
    // Star cookie
    '<symbol id="star" viewBox="0 0 60 60">' +
    '<path fill="#a8642f" d="M30 3l8 17 19 3-14 13 4 19-17-9-17 9 4-19L3 23l19-3z"/>' +
    '<path fill="none" stroke="#fffaf0" stroke-width="2.5" stroke-linejoin="round" d="M30 11l5 12 13 2-10 9 3 13-11-6-11 6 3-13-10-9 13-2z"/>' +
    '</symbol>' +
    '</svg>';

  function use(id, cls, extra) {
    return '<svg class="' + cls + '" ' + (extra || "") + ' aria-hidden="true"><use href="#' + id + '"/></svg>';
  }

  function dripPath() {
    // Wavy icing edge with drips of varying length.
    var lens = [34, 18, 52, 24, 40, 16, 58, 28, 22, 46, 20, 36, 54, 18, 30, 44, 24, 50, 16, 38];
    var w = 1200 / lens.length, d = "M0 0H1200V20";
    for (var i = lens.length - 1; i >= 0; i--) {
      var x1 = (i + 1) * w, x0 = i * w, mid = x0 + w / 2, L = lens[i];
      d += "C" + (x1 - 4) + " 20 " + (mid + 9) + " 22 " + (mid + 9) + " " + (L - 8) +
           "C" + (mid + 9) + " " + (L + 4) + " " + (mid - 9) + " " + (L + 4) + " " + (mid - 9) + " " + (L - 8) +
           "C" + (mid - 9) + " 22 " + (x0 + 4) + " 20 " + x0 + " 20";
    }
    return d + "Z";
  }

  document.body.insertAdjacentHTML("afterbegin", sprites);

  // Frosting drip across the top of the page.
  var drip =
    '<div class="frosting-top" aria-hidden="true">' +
    '<svg viewBox="0 0 1200 70" preserveAspectRatio="none">' +
    '<path fill="#fffaf0" d="' + dripPath() + '"/>' +
    '</svg>' +
    '<div class="sprinkles">' +
    use("gumdrop", "gum red", 'style="left:8%"') +
    use("gumdrop", "gum green", 'style="left:23%"') +
    use("gumdrop", "gum red", 'style="left:41%"') +
    use("gumdrop", "gum green", 'style="left:59%"') +
    use("gumdrop", "gum red", 'style="left:77%"') +
    use("gumdrop", "gum green", 'style="left:92%"') +
    '</div></div>';

  var sides =
    '<div class="side side-left" aria-hidden="true">' +
    use("cane", "deco cane") + use("gb-man", "deco man") + use("mint", "deco mint") + use("star", "deco star") + use("gb-man", "deco man tilt") +
    '</div>' +
    '<div class="side side-right" aria-hidden="true">' +
    use("mint", "deco mint") + use("gb-man", "deco man tilt-r") + use("star", "deco star") + use("cane", "deco cane flip") + use("gb-man", "deco man") +
    '</div>';

  document.body.insertAdjacentHTML("afterbegin", drip + sides);

  document.querySelectorAll("[data-holly]").forEach(function (el) {
    el.insertAdjacentHTML("afterbegin", use("holly", "holly"));
  });
  document.querySelectorAll("[data-man]").forEach(function (el) {
    el.insertAdjacentHTML("afterbegin", use("gb-man", "hero-man"));
  });
})();
