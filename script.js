"use strict";

var items = [
  {id: "cursor", name: "Cursor", base: 15, cps: 0.1},
  {id: "grandma", name: "Oma", base: 100, cps: 1},
  {id: "farm", name: "Farm", base: 1100, cps: 8},
  {id: "mine", name: "Mine", base: 12000, cps: 47},
  {id: "factory", name: "Fabrik", base: 130000, cps: 260}
];
var state = {cookies: 0, total: 0, click: 1, owned: {}, clickUp: 0};
var KEY = "cookie-clicker-v1";
var active = 0;
var last = Date.now();
var fallAcc = 0;

function load() {
  try {
    var s = localStorage.getItem(KEY);
    if (s) {
      var o = JSON.parse(s);
      if (o && typeof o.cookies === "number") state = Object.assign(state, o);
    }
  } catch (e) {}
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
}

function cost(it) { return Math.ceil(it.base * Math.pow(1.15, state.owned[it.id] || 0)); }
function upCost() { return Math.ceil(100 * Math.pow(3, state.clickUp)); }
function cps() { return items.reduce(function (a, it) { return a + (state.owned[it.id] || 0) * it.cps; }, 0); }

function fmt(n) {
  if (n >= 1e9) return (n / 1e9).toFixed(2) + " Mrd.";
  if (n >= 1e6) return (n / 1e6).toFixed(2) + " Mio.";
  return Math.floor(n).toLocaleString("de-DE");
}

function spawn(n) {
  for (var i = 0; i < n && active < 80; i++) {
    var f = document.createElement("div");
    f.className = "fall";
    f.textContent = "🍪";
    f.style.left = (Math.random() * 94) + "vw";
    f.style.fontSize = (16 + Math.random() * 16) + "px";
    f.style.animationDuration = (2 + Math.random() * 1.5) + "s";
    document.body.appendChild(f);
    active++;
    (function (el) {
      setTimeout(function () { el.remove(); active--; }, 3800);
    })(f);
  }
}

function render() {
  document.getElementById("count").textContent = fmt(state.cookies) + " Kekse";
  document.getElementById("cps").textContent = cps().toFixed(1).replace(".", ",") + " pro Sekunde";
  var h = "";
  h += '<button class="row" data-up="1"' + (state.cookies < upCost() ? " disabled" : "") + '><span><span class="name">Stärkerer Klick</span><br><span class="sub">+1 pro Klick · aktuell ' + state.click + '</span></span><span>' + fmt(upCost()) + '</span></button>';
  items.forEach(function (it) {
    var c = cost(it);
    h += '<button class="row" data-id="' + it.id + '"' + (state.cookies < c ? " disabled" : "") + '><span><span class="name">' + it.name + ' (' + (state.owned[it.id] || 0) + ')</span><br><span class="sub">+' + String(it.cps).replace(".", ",") + ' pro Sekunde</span></span><span>' + fmt(c) + '</span></button>';
  });
  document.getElementById("shop").innerHTML = h;
}

document.getElementById("cookie").addEventListener("click", function (e) {
  state.cookies += state.click;
  state.total += state.click;
  spawn(state.click);
  var p = document.createElement("div");
  p.className = "pop";
  p.textContent = "+" + state.click;
  p.style.left = (e.clientX || window.innerWidth / 2) + "px";
  p.style.top = (e.clientY || 200) + "px";
  document.body.appendChild(p);
  setTimeout(function () { p.remove(); }, 800);
  render();
});

document.getElementById("shop").addEventListener("click", function (e) {
  var b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.up) {
    var uc = upCost();
    if (state.cookies >= uc) { state.cookies -= uc; state.click += 1; state.clickUp += 1; }
  } else {
    var it = items.filter(function (x) { return x.id === b.dataset.id; })[0];
    if (it) {
      var c = cost(it);
      if (state.cookies >= c) { state.cookies -= c; state.owned[it.id] = (state.owned[it.id] || 0) + 1; }
    }
  }
  render();
});

document.getElementById("save").addEventListener("click", save);
document.getElementById("reset").addEventListener("click", function () {
  if (confirm("Spielstand wirklich zurücksetzen?")) {
    state = {cookies: 0, total: 0, click: 1, owned: {}, clickUp: 0};
    save();
    render();
  }
});

setInterval(function () {
  var n = Date.now();
  var d = (n - last) / 1000;
  last = n;
  var g = cps() * d;
  state.cookies += g;
  state.total += g;
  fallAcc += g;
  var k = Math.floor(fallAcc);
  fallAcc -= k;
  spawn(k);
  render();
}, 250);

setInterval(save, 15000);
load();
render();
