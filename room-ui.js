/* Room learning logic. Works on its own, even if 3D cannot load. */
(function () {
  'use strict';
  var A = window.CWAcademy;
  var id = new URLSearchParams(location.search).get('room') || 'a1';
  if (!window.ACADEMY_ROOMS[id]) id = 'a1';
  var room = window.ACADEMY_ROOMS[id], num = (id.charAt(0) === 'b' ? 10 : 0) + +id.slice(1);
  var $ = function (x) { return document.getElementById(x); };
  $('roomName').textContent = room.name;
  $('roomKicker').textContent = 'Module ' + A.code(num) + ' • 3D room';
  $('modLink').href = 'module.html?m=' + id;
  $('modLink').textContent = 'Module ' + A.code(num);

  if (!A.summary(localStorage, window.PARTA_MODULES, window.ACADEMY_LABS).modules[num - 1].unlocked) {
    $('roomRoot').innerHTML = '<div class="ac-card"><h2>This room is locked</h2><p>' + A.lockText(num) + '</p><a class="ac-btn primary" href="part-a.html">Back to the Academy</a></div>';
    return;
  }

  var state = A.read(localStorage, A.ROOM_KEY)[id] || { seen: [], challenge: false };
  var quiz = null;
  var ui = window.CWRoom = { id: id, room: room, pick: pick, highlight: function () {}, mark: function () {}, hideLabels: function () {} };

  function chips() {
    $('itemList').innerHTML = '';
    room.items.forEach(function (it, i) {
      var b = document.createElement('button');
      b.type = 'button';
      var seen = state.seen.indexOf(it[0]) >= 0;
      b.className = 'ac-chip' + (seen && !quiz ? ' ok' : '');
      b.textContent = it[1] + (seen && !quiz ? ' ✓' : '');
      b.onclick = function () { pick(i); };
      $('itemList').appendChild(b);
    });
    $('roomCount').textContent = state.seen.length + ' / ' + room.items.length + ' inspected' + (state.challenge ? ' • challenge passed' : '');
    $('challengeBtn').disabled = state.seen.length < room.items.length;
    $('challengeBtn').textContent = state.challenge ? 'Replay Find It challenge' : 'Start Find It challenge';
  }

  function info(title, text) {
    $('info').innerHTML = '';
    var h = document.createElement('h3'), p = document.createElement('p');
    h.textContent = title; p.textContent = text;
    $('info').appendChild(h); $('info').appendChild(p);
  }

  function ask() {
    var it = room.items[quiz.order[quiz.at]];
    info('Find it (' + (quiz.at + 1) + ' of ' + quiz.order.length + ')', it[2] + ' — tap the model that matches, or choose its name below.');
  }

  function pick(i) {
    var it = room.items[i];
    ui.highlight(i);
    if (!quiz) {
      state = A.saveRoom(id, { seen: it[0] });
      info(it[1], it[2]);
      ui.mark(i);
      chips();
      return;
    }
    if (i !== quiz.order[quiz.at]) {
      quiz.wrong++;
      info('Not that one', 'That is the ' + it[1] + '. Look for: ' + room.items[quiz.order[quiz.at]][2]);
      return;
    }
    quiz.at++;
    if (quiz.at < quiz.order.length) { ask(); return; }
    var passed = quiz.wrong <= 1, wrong = quiz.wrong;
    var first = !state.challenge;
    if (passed) state = A.saveRoom(id, { challenge: true });
    quiz = null; chips();
    ui.hideLabels(false);
    info(passed ? 'Challenge passed' : 'Try again', passed
      ? (first ? '+50 XP. ' : 'Well done. ') + 'Next: the lessons of this module.'
      : 'You made ' + wrong + ' wrong picks. Only 1 is allowed.');
    if (passed) {
      var a = document.createElement('a');
      a.className = 'ac-btn primary'; a.href = 'module.html?m=' + id; a.textContent = 'Go to lessons and labs';
      $('info').appendChild(a);
    }
  }

  $('challengeBtn').onclick = function () {
    var order = room.items.map(function (_, i) { return i; }).sort(function () { return Math.random() - 0.5; }).slice(0, 5);
    quiz = { order: order, at: 0, wrong: 0 };
    ui.highlight(-1);
    ui.hideLabels(true); /* no name tags while finding */
    chips(); ask();
    $('info').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  ui.seen = function (i) { return state.seen.indexOf(room.items[i][0]) >= 0; };
  chips();
})();
