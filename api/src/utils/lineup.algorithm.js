"use strict";

const FORMATIONS_7 = {
  "2-3-1": [1, 2, 3, 1],
  "3-2-1": [1, 3, 2, 1],
  "2-2-2": [1, 2, 2, 2],
  "1-3-2": [1, 1, 3, 2],
  "3-3-0": [1, 3, 3, 0]
};

function serpentineSplit(players) {
  var sorted = players.slice().sort(function(a, b) { return b.rating - a.rating; });
  var teamA = [], teamB = [];
  sorted.forEach(function(p, i) {
    var round = Math.floor(i / 2);
    var pick  = i % 2;
    if (round % 2 === 0) { pick === 0 ? teamA.push(p) : teamB.push(p); }
    else                 { pick === 0 ? teamB.push(p) : teamA.push(p); }
  });
  return { teamA: teamA, teamB: teamB };
}

function calcPositions(players, formation, flip, width, height) {
  flip   = flip   || false;
  width  = width  || 400;
  height = height || 560;
  var rows  = FORMATIONS_7[formation] || FORMATIONS_7["2-3-1"];
  var total = rows.length;
  var padX  = 40, padY = 30;
  var result = [], idx = 0;
  rows.forEach(function(count, ri) {
    var topPct = ri / (total - 1);
    var rawY   = padY + topPct * (height - padY * 2);
    var y      = flip ? height - rawY : rawY;
    for (var ci = 0; ci < count; ci++) {
      if (!players[idx]) break;
      var x = padX + (ci / Math.max(count - 1, 1)) * (width - padX * 2);
      result.push({ x: Math.round(x), y: Math.round(y), player: players[idx++] });
    }
  });
  return result;
}

function totalRating(players) {
  return players.reduce(function(sum, p) { return sum + (p.rating || 0); }, 0);
}

function validateFormation(players, formation) {
  var rows     = FORMATIONS_7[formation] || [];
  var required = rows.reduce(function(s, n) { return s + n; }, 0);
  return {
    valid:    players.length >= required,
    required: required,
    actual:   players.length,
    shortage: Math.max(0, required - players.length)
  };
}

module.exports = {
  serpentineSplit:  serpentineSplit,
  calcPositions:    calcPositions,
  totalRating:      totalRating,
  validateFormation: validateFormation
};
