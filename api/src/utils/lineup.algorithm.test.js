"use strict";
const { serpentineSplit, totalRating, validateFormation, calcPositions } = require("./lineup.algorithm");

let pass = 0, fail = 0;
function assert(condition, msg) {
  if (condition) { console.log("✓", msg); pass++; }
  else { console.error("✗", msg); fail++; }
}

const players = [
  { id:"1",  name:"An",    rating:88, position:"FWD" },
  { id:"2",  name:"Binh",  rating:85, position:"MID" },
  { id:"3",  name:"Cuong", rating:82, position:"DEF" },
  { id:"4",  name:"Dung",  rating:79, position:"MID" },
  { id:"5",  name:"Em",    rating:76, position:"FWD" },
  { id:"6",  name:"Phat",  rating:73, position:"GK"  },
  { id:"7",  name:"Giang", rating:70, position:"DEF" },
  { id:"8",  name:"Hung",  rating:87, position:"MID" },
  { id:"9",  name:"Khoa",  rating:84, position:"FWD" },
  { id:"10", name:"Long",  rating:81, position:"DEF" },
  { id:"11", name:"Minh",  rating:78, position:"MID" },
  { id:"12", name:"Nam",   rating:75, position:"GK"  },
  { id:"13", name:"Quan",  rating:72, position:"DEF" },
  { id:"14", name:"Son",   rating:69, position:"MID" }
];

console.log("\n=== Test 1: Serpentine split 14 nguoi (7 vs 7) ===");
const { teamA, teamB } = serpentineSplit(players);
const rA = totalRating(teamA);
const rB = totalRating(teamB);
const diff = Math.abs(rA - rB);
console.log("Team A (" + teamA.length + "):", teamA.map(function(p){ return p.name+"("+p.rating+")"; }).join(", "));
console.log("Team B (" + teamB.length + "):", teamB.map(function(p){ return p.name+"("+p.rating+")"; }).join(", "));
console.log("Rating A:", rA, "| Rating B:", rB, "| Diff:", diff);
assert(teamA.length === 7,  "Team A dung 7 nguoi");
assert(teamB.length === 7,  "Team B dung 7 nguoi");
assert(diff <= 20,          "Chenh lech rating <= 20");

console.log("\n=== Test 2: So le 13 nguoi ===");
var odd = players.slice(0, 13);
var split2 = serpentineSplit(odd);
assert(Math.abs(split2.teamA.length - split2.teamB.length) <= 1, "Lech toi da 1 nguoi khi pool le");

console.log("\n=== Test 3: validateFormation san 7 ===");
var v1 = validateFormation(teamA, "2-3-1");
assert(v1.valid,           "Team A (7 nguoi) hop le voi 2-3-1");
assert(v1.required === 7,  "2-3-1 yeu cau dung 7 nguoi");
var v2 = validateFormation(teamA.slice(0,5), "2-3-1");
assert(!v2.valid,          "Team 5 nguoi khong hop le voi 2-3-1");
assert(v2.shortage === 2,  "Thieu dung 2 nguoi");

console.log("\n=== Test 4: calcPositions trong bounds SVG ===");
var formations = ["2-3-1","3-2-1","2-2-2","1-3-2"];
formations.forEach(function(f) {
  var pos = calcPositions(teamA, f, false, 400, 560);
  var ok = pos.every(function(p){ return p.x >= 0 && p.x <= 400 && p.y >= 0 && p.y <= 560; });
  assert(ok, "Formation " + f + " - tat ca vi tri trong bounds");
});
var posB = calcPositions(teamB, "2-3-1", true, 400, 560);
assert(posB.every(function(p){ return p.x >= 0 && p.x <= 400 && p.y >= 0 && p.y <= 560; }), "Doi B flip - trong bounds");

console.log("\n=== Test 5: Khong trung player giua 2 doi ===");
var idsA = new Set(teamA.map(function(p){ return p.id; }));
var idsB = new Set(teamB.map(function(p){ return p.id; }));
var overlap = Array.from(idsA).filter(function(id){ return idsB.has(id); });
assert(overlap.length === 0, "Khong co cau thu nao o ca 2 doi");
assert(idsA.size + idsB.size === players.length, "Tong = dung so nguoi trong pool");

console.log("\n" + "".repeat(40));
console.log("Ket qua:", pass, "pass /", (pass + fail), "tests");
console.log(fail === 0 ? " TAT CA PASS" : " " + fail + " FAILED");
