var OUT = [];
var BASE = 'C:/Users/yuuki/Desktop/\u5927\u5b66/\u60c5\u5831\u5b9f\u9a13/astah\u7d50\u5408/';
var P = Java.type('java.awt.geom.Point2D.Double');
var IClass = Java.type('com.change_vision.jude.api.inf.model.IClass');
var ISeq = Java.type('com.change_vision.jude.api.inf.model.ISequenceDiagram');
var tm = astah.getTransactionManager();
var sde = astah.getDiagramEditorFactory().getSequenceDiagramEditor();
var bme = astah.getModelEditorFactory().getBasicModelEditor();
var DX = 250, Y0 = 130, DY = 46, SELF = 60, RET = 0;
var PKG_NAME = '\u30b7\u30fc\u30b1\u30f3\u30b9\u56f3\uff08\u4fee\u6b63\u7248\uff09';
function log(s) { OUT.push(s); }
function flush() {
  var W = Java.type('java.io.OutputStreamWriter'); var FOS = Java.type('java.io.FileOutputStream');
  var w = new W(new FOS(BASE + '\u4f5c\u696d\u7528/build_log.txt'), 'UTF-8'); w.write(OUT.join('\n')); w.close();
}
var classCache = {};
function findClass(n) {
  if (classCache.hasOwnProperty(n)) return classCache[n];
  var cs = astah.findElements(IClass.class, n);
  var best = null, bs = -1;
  for (var i = 0; i < cs.length; i++) {
    var sc = cs[i].getOperations().length + cs[i].getAttributes().length;
    if (sc > bs) { best = cs[i]; bs = sc; }
  }
  classCache[n] = best;
  return best;
}
var seqCache = {};
function findSeq(n) {
  if (seqCache[n]) return seqCache[n];
  var ds = astah.findElements(ISeq.class, n);
  return ds.length > 0 ? ds[0] : null;
}

function Ctx(def) {
  this.def = def; this.L = def.L; this.idx = {}; this.pres = {};
  this.frags = []; this.extras = []; this.ops = []; this.y = Y0; this.depth = 0; this.rangeStack = [];
}
Ctx.prototype.useRange = function (r, k) { var ii = this.idx[k]; if (ii < r.min) r.min = ii; if (ii > r.max) r.max = ii; };
Ctx.prototype.touch = function (k) { for (var q = 0; q < this.rangeStack.length; q++) this.useRange(this.rangeStack[q], k); };
Ctx.prototype.run = function (steps) { for (var s = 0; s < steps.length; s++) this.step(steps[s]); };
Ctx.prototype.step = function (st) {
  var t = st[0], pres = this.pres;
  if (t === 'm' || t === 'a') {
    var from = st[1], to = st[2], nm = st[3], args = st[4];
    var ret = (t === 'm') ? st[5] : null;
    var kids = (t === 'm') ? st[6] : st[5];
    if (pres[from] === undefined || pres[to] === undefined) throw 'unknown lifeline ' + from + '/' + to + ' in ' + nm;
    this.touch(from); this.touch(to);
    this.ops.push({ kind: 'msg', from: from, to: to, nm: nm, args: args, async: (t === 'a'), ret: ret, y: this.y });
    this.y += (from === to) ? SELF : DY;
    if (kids) this.run(kids);
  } else if (t === 'c') {
    this.touch(st[1]); this.touch(st[2]);
    this.ops.push({ kind: 'create', from: st[1], to: st[2], nm: st[3], args: st[4], y: this.y });
    this.y += 70;
  } else if (t === 'alt' || t === 'par' || t === 'loop' || t === 'opt') {
    var ops = (t === 'alt' || t === 'par') ? st[1] : [[st[1], st[2]]];
    var fr = { op: t, top: this.y, ends: [], guards: [], range: { min: 999, max: -1 }, depth: this.depth };
    this.frags.push(fr);
    this.rangeStack.push(fr.range);
    this.depth++;
    this.y += 46;
    for (var o = 0; o < ops.length; o++) {
      fr.guards.push(String(ops[o][0]).replace(/^\[/, '').replace(/\]$/, ''));
      this.run(ops[o][1]);
      this.y += 14;
      fr.ends.push(this.y);
      if (o < ops.length - 1) this.y += 44;
    }
    this.depth--;
    this.rangeStack.pop();
    if (fr.range.max < 0) { fr.range.min = 0; fr.range.max = this.L.length - 1; }
    this.touch(this.L[fr.range.min][0]); this.touch(this.L[fr.range.max][0]);
    this.y += 32;
  } else if (t === 'ref' || t === 'note') {
    var a = st[2] ? this.idx[st[2]] : 0, b = st[3] ? this.idx[st[3]] : this.L.length - 1;
    this.extras.push({ kind: t, text: st[1], target: st[4], y: this.y, a: a, b: b });
    this.touch(this.L[a][0]); this.touch(this.L[b][0]);
    this.y += (t === 'ref') ? 62 : 52;
  } else {
    throw 'unknown step ' + t;
  }
};

function buildDiagram(pkg, def) {
  var name = def.name, L = def.L;
  var c = new Ctx(def);
  c.xs = [];
  var prevW = 0;
  for (var i = 0; i < L.length; i++) {
    var lab = (L[i][1] ? L[i][1] + ' : ' : ': ') + (L[i][2] || '');
    var w = 0;
    for (var q = 0; q < lab.length; q++) w += (lab.charCodeAt(q) < 128) ? 7 : 12.5;
    w += 20;
    if (i === 0) c.xs.push(55);
    else c.xs.push(c.xs[i - 1] + Math.max(190, (prevW + w) / 2 + 35));
    prevW = w;
  }
  tm.beginTransaction();
  try {
    var d = sde.createSequenceDiagram(pkg, name);
    seqCache[name] = d;
    for (var i = 0; i < L.length; i++) {
      var key = L[i][0], role = L[i][1], cname = L[i][2];
      var cls = cname ? findClass(cname) : null;
      var label = role;
      if (!cls && cname) { label = role + ':' + cname; log('  no class ' + cname + ' (' + name + ')'); }
      var lp = sde.createLifeline(label, c.xs[i] - 55);
      if (cls) lp.getModel().setBase(cls);
      c.idx[key] = i; c.pres[key] = lp;
    }
    c.run(def.S);
    var dummies = [];
    for (var di = 1; di < L.length; di++) dummies.push(sde.createMessage('dummy', c.pres[L[0][0]], c.pres[L[di][0]], c.y + 20 + di * 14));
    tm.endTransaction();
  } catch (e) {
    try { tm.abortTransaction(); } catch (e2) {}
    log('ERROR(plan) ' + name + ': ' + e);
    return;
  }
  for (var f = 0; f < c.frags.length; f++) {
    var fr = c.frags[f];
    var inset = fr.depth * 10;
    var x0 = c.xs[fr.range.min] - 85 + inset;
    var x1 = c.xs[fr.range.max] + 80 - inset;
    var h = fr.ends[fr.ends.length - 1] - fr.top + 6;
    try {
      tm.beginTransaction();
      var cf = sde.createCombinedFragment('', fr.op, new P(x0, fr.top), x1 - x0, h);
      var m = cf.getModel();
      m.getInteractionOperands()[0].setGuard(fr.guards[0]);
      for (var g = 1; g < fr.guards.length; g++) m.addInteractionOperand('', fr.guards[g]);
      tm.endTransaction();
      if (fr.guards.length > 1) {
        var prev = fr.top;
        for (var g = 0; g < fr.ends.length; g++) {
          var endv = (g === fr.ends.length - 1) ? fr.ends[g] + 6 : fr.ends[g] + 13;
          tm.beginTransaction();
          cf.setProperty('operand.' + (g + 1) + '.length', '' + (endv - prev));
          tm.endTransaction();
          prev = endv;
        }
        var gotY = Math.round(cf.getLocation().getY());
        if (Math.abs(gotY - fr.top) > 2) log('  WARN fragment moved ' + name + ' ' + fr.guards[0] + ' expected ' + fr.top + ' got ' + gotY);
      }
    } catch (e) {
      try { tm.abortTransaction(); } catch (e2) {}
      log('ERROR(fragment) ' + name + ' #' + f + ': ' + e);
    }
  }
  try {
    tm.beginTransaction();
    for (var k = 0; k < c.ops.length; k++) {
      var op = c.ops[k];
      if (op.kind === 'msg') {
        var lk = sde.createMessage(op.nm, c.pres[op.from], c.pres[op.to], op.y);
        var mm = lk.getModel();
        if (op.args) mm.setArgument(op.args);
        if (op.async) mm.setAsynchronous(true);
        if (op.ret !== null && op.ret !== undefined) mm.setReturnValue(op.ret);
      } else {
        var ck = sde.createCreateMessage(op.nm, c.pres[op.from], c.pres[op.to], op.y);
        if (op.args) ck.getModel().setArgument(op.args);
      }
    }
    tm.endTransaction();
  } catch (e) {
    try { tm.abortTransaction(); } catch (e2) {}
    log('ERROR(messages) ' + name + ': ' + e);
  }
  for (var x = 0; x < c.extras.length; x++) {
    var ex = c.extras[x];
    try {
      tm.beginTransaction();
      var xa = c.xs[ex.a] - 75, xb = c.xs[ex.b] + 70;
      if (ex.kind === 'ref') {
        var target = ex.target ? findSeq(ex.target) : null;
        try { sde.createInteractionUse(ex.text, '', target, new P(xa, ex.y), xb - xa, 46); }
        catch (e4) { var np2 = sde.createNote('ref\uff1a' + ex.text, new P(xa, ex.y)); log('  ref as note: ' + ex.text + ' (' + e4 + ')'); }
      } else {
        var np = sde.createNote(ex.text, new P(xa, ex.y));
        try { np.setWidth(xb - xa); } catch (e3) {}
      }
      tm.endTransaction();
    } catch (e) {
      try { tm.abortTransaction(); } catch (e2) {}
      log('ERROR(extra) ' + name + ': ' + e);
    }
  }
  try { tm.beginTransaction(); for (var di = 0; di < dummies.length; di++) bme.delete(dummies[di].getModel()); tm.endTransaction(); }
  catch (e) { try { tm.abortTransaction(); } catch (e2) {} log('ERROR(dummy) ' + name + ': ' + e); }
  try {
    var dps = c.pres[L[0][0]].getDiagram().getPresentations();
    for (var pi = 0; pi < dps.length; pi++) {
      if (dps[pi].getType() === 'Frame') { tm.beginTransaction(); dps[pi].setHeight(c.y + 40 - dps[pi].getLocation().getY()); tm.endTransaction(); }
    }
  } catch (e) { try { tm.abortTransaction(); } catch (e2) {} log('  frame not resized: ' + name + ' ' + e); }
  log('built ' + name + ' (h=' + c.y + ')');
}

var U = ['u', '', '\u30e6\u30fc\u30b6'];
var GC = ['gc', '\u30a2\u30d7\u30ea\u5236\u5fa1', 'GameClient'];
var SM = ['sm', '\u753b\u9762\u9077\u79fb\u7ba1\u7406', 'ScreenManager'];
var PS = ['ps', '\u63a5\u7d9a\u30bb\u30c3\u30b7\u30e7\u30f3', 'PlayerSession'];
var CS = ['cs', '\u30af\u30e9\u30a4\u30a2\u30f3\u30c8\u30bb\u30c3\u30b7\u30e7\u30f3', 'ClientSession'];
var TSS = ['tss', '\u80b2\u6210\u30bb\u30c3\u30b7\u30e7\u30f3', 'TrainingSession'];
var TM = ['tm', '\u80b2\u6210\u7ba1\u7406', 'TrainingManager'];
var PR = ['pr', '\u6559\u6388', 'Professor'];
var DB = ['db', 'DB\u30a2\u30af\u30bb\u30b9', 'DBAccessor'];
var EXC = '[\u4f8b\u5916] \u901a\u4fe1\u304c\u5207\u65ad\u3055\u308c\u305f\u3089\u30bf\u30a4\u30c8\u30eb\u753b\u9762\u306b\u623b\u308a\uff0c\u80b2\u6210\u9014\u4e2d\u306e\u30c7\u30fc\u30bf\u306f\u4fdd\u5b58\u3057\u306a\u3044';

var DEFS = [];

DEFS.push({ name: '2.1 \u30e6\u30fc\u30b6\u767b\u9332', L: [U, ['rs', '\u767b\u9332\u753b\u9762', 'RegisterScreen'], GC, SM, CS, ['am', '\u8a8d\u8a3c\u7ba1\u7406', 'AuthManager'], DB, ['ti', '\u30c8\u30fc\u30af\u30f3\u767a\u884c', 'TokenIssuer']], S: [
  ['m', 'u', 'rs', 'register', 'userId, pw', null, [
    ['m', 'rs', 'gc', 'sendToManagementServer', 'msg=REGISTER(userId, pw)', null, [
      ['a', 'gc', 'cs', 'handleMessage', 'msg=REGISTER(userId, pw)']]]]],
  ['m', 'cs', 'am', 'register', 'userId, password', 'token\uff08\u5931\u6557\u6642\u306f null\uff09', [
    ['m', 'am', 'am', 'validateUserId', 'userId', 'boolean'],
    ['m', 'am', 'am', 'validatePassword', 'password', 'boolean'],
    ['m', 'am', 'db', 'existsUserId', 'userId', 'boolean'],
    ['opt', '[\u5f62\u5f0f\u304c\u6b63\u3057\u304f\uff0cID\u304c\u672a\u4f7f\u7528]', [
      ['m', 'am', 'db', 'insertUser', 'userId, password', 'User'],
      ['m', 'am', 'am', 'issueToken', 'userId', 'token', [
        ['m', 'am', 'ti', 'sign', 'userId', 'token']]]]]]],
  ['alt', [
    ['[token \u2260 null]', [
      ['a', 'cs', 'gc', 'onMessage', 'msg=REGISTER_OK(token)'],
      ['m', 'gc', 'sm', 'changeScreen', 'next=ModeSelectScreen']]],
    ['[token = null\uff08\u5f62\u5f0f\u4e0d\u6b63\u30fbID\u91cd\u8907\uff09]', [
      ['a', 'cs', 'gc', 'onMessage', 'msg=REGISTER_NG(\u7406\u7531)'],
      ['m', 'gc', 'rs', 'showError', 'msg']]]]]
]});

DEFS.push({ name: '2.2 \u30ed\u30b0\u30a4\u30f3\u3059\u308b', L: [U, ['ls', '\u30ed\u30b0\u30a4\u30f3\u753b\u9762', 'LoginScreen'], GC, SM, CS, ['am', '\u8a8d\u8a3c\u7ba1\u7406', 'AuthManager'], DB, ['ti', '\u30c8\u30fc\u30af\u30f3\u767a\u884c', 'TokenIssuer']], S: [
  ['m', 'u', 'ls', 'login', 'userId, pw', null, [
    ['m', 'ls', 'gc', 'sendToManagementServer', 'msg=LOGIN(userId, pw)', null, [
      ['a', 'gc', 'cs', 'handleMessage', 'msg=LOGIN(userId, pw)']]]]],
  ['m', 'cs', 'am', 'login', 'userId, password', 'token\uff08\u5931\u6557\u6642\u306f null\uff09', [
    ['m', 'am', 'db', 'findUser', 'userId', 'User'],
    ['m', 'am', 'am', 'verify', 'user, password', 'boolean'],
    ['opt', '[\u8a8d\u8a3c\u6210\u529f]', [
      ['m', 'am', 'am', 'issueToken', 'userId', 'token', [
        ['m', 'am', 'ti', 'sign', 'userId', 'token']]]]]]],
  ['alt', [
    ['[token \u2260 null]', [
      ['a', 'cs', 'gc', 'onMessage', 'msg=LOGIN_OK(token)'],
      ['m', 'gc', 'sm', 'changeScreen', 'next=ModeSelectScreen']]],
    ['[token = null]', [
      ['a', 'cs', 'gc', 'onMessage', 'msg=LOGIN_NG'],
      ['m', 'gc', 'ls', 'showError', 'msg']]]]]
]});

DEFS.push({ name: '2.3 \u80b2\u6210\u958b\u59cb', L: [U, ['mss', '\u30e2\u30fc\u30c9\u9078\u629e\u753b\u9762', 'ModeSelectScreen'], ['tps', '\u80b2\u6210\u6559\u6388\u9078\u629e\u753b\u9762', 'TrainProfessorSelectScreen'], GC, SM, PS, TM, TSS, PR, DB], S: [
  ['m', 'u', 'mss', 'selectTraining', '', null, [
    ['m', 'mss', 'gc', 'sendToApplicationServer', 'msg=GET_PROFESSOR_INFO', null, [
      ['a', 'gc', 'ps', 'handleMessage', 'msg=GET_PROFESSOR_INFO']]]]],
  ['m', 'ps', 'tm', 'getProfessorInfo', '', 'List<ProfessorInfo>', [
    ['m', 'tm', 'db', 'findProfessorInfo', '', 'List<ProfessorInfo>']]],
  ['a', 'ps', 'gc', 'onMessage', 'msg=PROFESSOR_INFO(\u4e00\u89a7)'],
  ['m', 'gc', 'sm', 'changeScreen', 'next=TrainProfessorSelectScreen'],
  ['alt', [
    ['[\u4e2d\u6b62]', [
      ['m', 'u', 'tps', 'cancel', '', null, [
        ['m', 'tps', 'sm', 'back', '']]]]],
    ['[\u6559\u6388\u3068\u6280\u3092\u9078\u3076]', [
      ['m', 'u', 'tps', 'selectType', 'typeId', null, [
        ['m', 'tps', 'gc', 'sendToApplicationServer', 'msg=GET_SKILL_LIST(typeId)', null, [
          ['a', 'gc', 'ps', 'handleMessage', 'msg=GET_SKILL_LIST(typeId)']]]]],
      ['m', 'ps', 'tm', 'getSkillList', 'typeId', 'List<Skill>', [
        ['m', 'tm', 'db', 'findSkills', 'typeId', 'List<Skill>']]],
      ['a', 'ps', 'gc', 'onMessage', 'msg=SKILL_LIST(\u4e00\u89a7)'],
      ['m', 'u', 'tps', 'startTraining', 'typeId, skillIds', null, [
        ['m', 'tps', 'gc', 'sendToApplicationServer', 'msg=START_TRAINING(typeId, skillIds)', null, [
          ['a', 'gc', 'ps', 'handleMessage', 'msg=START_TRAINING(typeId, skillIds)']]]]],
      ['m', 'ps', 'tm', 'startTraining', 'userId, typeId, skillIds', 'TrainingSession\uff08\u5931\u6557\u6642\u306f null\uff09', [
        ['m', 'tm', 'tm', 'validateSkills', 'skillIds', 'boolean'],
        ['opt', '[\u6280\u304c3\u3064\u3067\u91cd\u8907\u306a\u3057]', [
          ['m', 'tm', 'db', 'findProfessorInfo', 'typeId', 'ProfessorInfo'],
          ['c', 'tm', 'tss', 'makeTrainingSession', 'professorInfo'],
          ['m', 'tss', 'pr', 'setSkill', 'skill\uff083\u56de\uff09'],
          ['m', 'tm', 'tm', 'addSession', 'userId, sessionId']]]]],
      ['alt', [
        ['[\u958b\u59cb\u6210\u529f]', [
          ['a', 'ps', 'gc', 'onMessage', 'msg=TRAINING_START(\u521d\u671f\u80fd\u529b\u5024)'],
          ['m', 'gc', 'sm', 'changeScreen', 'next=TrainingScreen']]],
        ['[\u5931\u6557]', [
          ['a', 'ps', 'gc', 'onMessage', 'msg=ERROR(\u7406\u7531)'],
          ['m', 'gc', 'tps', 'showError', 'msg']]]]]]]]],
  ['ref', '2.4 \u9031\u3054\u3068\u306e\u6d41\u308c', 'gc', 'pr', '2.4 \u9031\u3054\u3068\u306e\u6d41\u308c']
]});

DEFS.push({ name: '2.6 \u30a4\u30d9\u30f3\u30c8', L: [U, ['trs', '\u80b2\u6210\u753b\u9762', 'TrainingScreen'], ['es', '\u30a4\u30d9\u30f3\u30c8\u753b\u9762', 'EventScreen'], GC, SM, PS, TSS, PR, DB], S: [
  ['note', 'WEEK_INFO \u3067 SMALL_EVENT \u3092\u53d7\u3051\u53d6\u3063\u305f\u9031\u306e\u6d41\u308c\uff082.4 \u53c2\u7167\uff09', 'u', 'db'],
  ['m', 'u', 'trs', 'selectEvent', 'eventId', null, [
    ['m', 'trs', 'gc', 'sendToApplicationServer', 'msg=START_EVENT(eventId)', null, [
      ['a', 'gc', 'ps', 'handleMessage', 'msg=START_EVENT(eventId)']]]]],
  ['m', 'ps', 'tss', 'startEvent', 'eventId', 'Event', [
    ['m', 'tss', 'db', 'findEvent', 'eventId', 'Event\uff08\u9078\u629e\u80a2\u3092\u542b\u3080\uff09']]],
  ['a', 'ps', 'gc', 'onMessage', 'msg=EVENT_INFO(\u30a4\u30d9\u30f3\u30c8\u540d, \u9078\u629e\u80a2)'],
  ['m', 'gc', 'sm', 'changeScreen', 'next=EventScreen', null, [
    ['m', 'sm', 'es', 'show', '']]],
  ['m', 'u', 'es', 'selectChoice', 'index', null, [
    ['m', 'es', 'gc', 'sendToApplicationServer', 'msg=SELECT_CHOICE(index)', null, [
      ['a', 'gc', 'ps', 'handleMessage', 'msg=SELECT_CHOICE(index)']]]]],
  ['m', 'ps', 'tss', 'applyChoice', 'index', 'EventResult', [
    ['m', 'tss', 'tss', 'makeEventResult', 'choice'],
    ['m', 'tss', 'pr', 'addStatus', 'statusType, points'],
    ['m', 'tss', 'tss', 'addPoints', 'n']]],
  ['a', 'ps', 'gc', 'onMessage', 'msg=EVENT_RESULT(\u4e0a\u6607\u91cf, \u7372\u5f97\u30dd\u30a4\u30f3\u30c8, \u30b3\u30e1\u30f3\u30c8)'],
  ['m', 'gc', 'es', 'show', '\uff08\u7d50\u679c\u3092\u8868\u793a\uff09'],
  ['m', 'u', 'es', 'next', '', null, [
    ['m', 'es', 'sm', 'changeScreen', 'next=AllocationScreen']]],
  ['ref', '\u80fd\u529b\u5024\u30dd\u30a4\u30f3\u30c8\u3092\u5272\u308a\u632f\u308b\uff082.4 \u9031\u3054\u3068\u306e\u6d41\u308c\uff09', 'gc', 'db', '2.4 \u9031\u3054\u3068\u306e\u6d41\u308c'],
  ['note', EXC, 'u', 'db']
]});

DEFS.push({ name: '2.7 \u30af\u30a4\u30ba', L: [U, ['qs', '\u30af\u30a4\u30ba\u753b\u9762', 'QuizScreen'], GC, SM, PS, TSS, PR, DB], S: [
  ['note', 'WEEK_INFO \u3067 BIG_EVENT\uff087\u9031\u76ee\u30fb14\u9031\u76ee\uff09\u3092\u53d7\u3051\u53d6\u3063\u305f\u9031\u306e\u6d41\u308c\uff082.4 \u53c2\u7167\uff09', 'u', 'db'],
  ['a', 'gc', 'ps', 'handleMessage', 'msg=START_QUIZ\uff08BIG_EVENT \u3092\u53d7\u3051\u53d6\u3063\u305f\u3089\u81ea\u52d5\u3067\u9001\u308b\uff09'],
  ['m', 'ps', 'tss', 'startQuiz', '', 'Quiz', [
    ['m', 'tss', 'db', 'findQuiz', 'week', 'Quiz'],
    ['m', 'tss', 'tss', 'pickQuiz', 'quizId, question']]],
  ['a', 'ps', 'gc', 'onMessage', 'msg=QUIZ(\u554f\u984c\u6587, \u9078\u629e\u80a2)\u203b\u6b63\u89e3\u306f\u9001\u3089\u306a\u3044'],
  ['m', 'gc', 'sm', 'changeScreen', 'next=QuizScreen', null, [
    ['m', 'sm', 'qs', 'show', '']]],
  ['m', 'u', 'qs', 'answer', 'index', null, [
    ['m', 'qs', 'gc', 'sendToApplicationServer', 'msg=ANSWER_QUIZ(index)', null, [
      ['a', 'gc', 'ps', 'handleMessage', 'msg=ANSWER_QUIZ(index)']]]]],
  ['m', 'ps', 'tss', 'answerQuiz', 'index', 'boolean\uff08\u6b63\u8aa4\uff09', [
    ['m', 'tss', 'tss', 'judge', 'index', 'boolean'],
    ['alt', [
      ['[\u6b63\u89e3]', [
        ['m', 'tss', 'tss', 'addPoints', 'n=10']]],
      ['[\u4e0d\u6b63\u89e3]', [
        ['m', 'tss', 'tss', 'makeAutoAllocation', '', 'Map', [
          ['m', 'tss', 'tss', 'allocateRandom', 'n=10'],
          ['m', 'tss', 'pr', 'addStatus', 'statusType, points']]]]]]]]],
  ['alt', [
    ['[\u6b63\u89e3]', [
      ['a', 'ps', 'gc', 'onMessage', 'msg=QUIZ_RESULT(\u6b63\u89e3, 10pt\u7372\u5f97)'],
      ['m', 'gc', 'sm', 'changeScreen', 'next=AllocationScreen']]],
    ['[\u4e0d\u6b63\u89e3]', [
      ['a', 'ps', 'gc', 'onMessage', 'msg=QUIZ_RESULT(\u4e0d\u6b63\u89e3, \u81ea\u52d5\u914d\u5206\u306e\u7d50\u679c)'],
      ['m', 'gc', 'qs', 'show', '\uff08\u7d50\u679c\u3092\u8868\u793a\uff09']]]]],
  ['ref', '\u6b63\u89e3\u306e\u3068\u304d\uff1a\u80fd\u529b\u5024\u30dd\u30a4\u30f3\u30c8\u3092\u5272\u308a\u632f\u308b\uff082.4 \u9031\u3054\u3068\u306e\u6d41\u308c\uff09', 'gc', 'db', '2.4 \u9031\u3054\u3068\u306e\u6d41\u308c'],
  ['note', '[\u4f8b\u5916] \u30af\u30a4\u30ba\u3092\u53d6\u5f97\u3067\u304d\u306a\u3044\u5834\u5408\u306f\u30a8\u30e9\u30fc\u3092\u8868\u793a\u3059\u308b\u3002\u901a\u4fe1\u304c\u5207\u65ad\u3055\u308c\u305f\u3089\u30bf\u30a4\u30c8\u30eb\u753b\u9762\u306b\u623b\u308a\uff0c\u80b2\u6210\u9014\u4e2d\u306e\u30c7\u30fc\u30bf\u306f\u4fdd\u5b58\u3057\u306a\u3044', 'u', 'db']
]});

DEFS.push({ name: '2.4 \u9031\u3054\u3068\u306e\u6d41\u308c', L: [U, ['trs', '\u80b2\u6210\u753b\u9762', 'TrainingScreen'], ['als', '\u5272\u308a\u632f\u308a\u753b\u9762', 'AllocationScreen'], GC, SM, PS, TSS, PR], S: [
  ['loop', '[WeekType \u2260 FINISHED]', [
    ['m', 'ps', 'tss', 'nextweek', '', 'WeekType', [
      ['m', 'tss', 'tss', 'determineWeekType', '', 'WeekType']]],
    ['a', 'ps', 'gc', 'onMessage', 'msg=WEEK_INFO(\u9031, WeekType)'],
    ['m', 'gc', 'sm', 'changeScreen', 'next=TrainingScreen'],
    ['alt', [
      ['[SMALL_EVENT]', [
        ['ref', '\u30a4\u30d9\u30f3\u30c8\u3092\u5b9f\u884c\u3059\u308b', 'u', 'pr', '2.6 \u30a4\u30d9\u30f3\u30c8']]],
      ['[BIG_EVENT]', [
        ['ref', '\u30af\u30a4\u30ba\u306b\u56de\u7b54\u3059\u308b', 'u', 'pr', '2.7 \u30af\u30a4\u30ba']]]]],
    ['opt', '[\u7372\u5f97\u30dd\u30a4\u30f3\u30c8\u304c\u3042\u308b]', [
      ['m', 'u', 'als', 'allocate', 'allocation', null, [
        ['m', 'als', 'gc', 'sendToApplicationServer', 'msg=ALLOCATE(allocation)', null, [
          ['a', 'gc', 'ps', 'handleMessage', 'msg=ALLOCATE(allocation)']]]]],
      ['m', 'ps', 'tss', 'allocate', 'allocation', 'boolean', [
        ['m', 'tss', 'tss', 'validateAllocation', 'allocation', 'boolean'],
        ['opt', '[\u6b63\u3057\u3044\u914d\u5206]', [
          ['m', 'tss', 'pr', 'addStatus', 'statusType, points']]]]],
      ['alt', [
        ['[true]', [
          ['a', 'ps', 'gc', 'onMessage', 'msg=ALLOCATE_OK(\u80fd\u529b\u5024)'],
          ['m', 'gc', 'sm', 'changeScreen', 'next=TrainingScreen']]],
        ['[false\uff08\u30dd\u30a4\u30f3\u30c8\u8d85\u904e\u306a\u3069\uff09]', [
          ['a', 'ps', 'gc', 'onMessage', 'msg=ALLOCATE_NG(\u7406\u7531)'],
          ['m', 'gc', 'als', 'showError', 'msg']]]]]]]]],
  ['ref', '\u80b2\u6210\u5b8c\u4e86\u30fb\u9014\u4e2d\u5207\u65ad', 'u', 'pr', '2.5 \u80b2\u6210\u5b8c\u4e86\u30fb\u9014\u4e2d\u5207\u65ad']
]});

DEFS.push({ name: '2.5 \u80b2\u6210\u5b8c\u4e86\u30fb\u9014\u4e2d\u5207\u65ad', L: [U, ['trr', '\u80b2\u6210\u7d50\u679c\u753b\u9762', 'TrainResultScreen'], GC, SM, PS, TM, TSS, PR, ['pm', '\u6559\u6388\u7ba1\u7406', 'ProfessorManager'], DB], S: [
  ['alt', [
    ['[WeekType = FINISHED\uff08\u6700\u5f8c\u307e\u3067\u80b2\u6210\u3057\u305f\uff09]', [
      ['a', 'ps', 'gc', 'onMessage', 'msg=TRAINING_FINISHED(\u6700\u7d42\u80fd\u529b\u5024, \u6280)'],
      ['m', 'gc', 'sm', 'changeScreen', 'next=TrainResultScreen'],
      ['m', 'u', 'trr', 'saveProfessor', 'name', null, [
        ['m', 'trr', 'gc', 'sendToApplicationServer', 'msg=SAVE_PROFESSOR(name)', null, [
          ['a', 'gc', 'ps', 'handleMessage', 'msg=SAVE_PROFESSOR(name)']]]]],
      ['m', 'ps', 'tm', 'saveProfessor', 'userId, name', 'professorId\uff08\u5931\u6557\u6642\u306f -1\uff09', [
        ['m', 'tm', 'tss', 'finish', 'name', 'Professor', [
          ['m', 'tss', 'pr', 'setName', 'name']]],
        ['m', 'tm', 'pm', 'saveProfessor', 'userId, p', 'int', [
          ['m', 'pm', 'db', 'insertProfessor', 'userId, p', 'professorId']]],
        ['opt', '[\u4fdd\u5b58\u6210\u529f]', [
          ['m', 'tm', 'tm', 'removeSession', 'userId, sessionId']]]]],
      ['alt', [
        ['[\u4fdd\u5b58\u6210\u529f]', [
          ['a', 'ps', 'gc', 'onMessage', 'msg=SAVE_OK(professorId)'],
          ['m', 'gc', 'sm', 'changeScreen', 'next=ModeSelectScreen']]],
        ['[\u4fdd\u5b58\u5931\u6557]', [
          ['a', 'ps', 'gc', 'onMessage', 'msg=SAVE_NG'],
          ['m', 'gc', 'trr', 'showError', 'msg']]]]]]],
    ['[\u80b2\u6210\u3092\u4e2d\u65ad\u3057\u305f\uff0c\u307e\u305f\u306f\u901a\u4fe1\u304c\u5207\u65ad\u3055\u308c\u305f]', [
      ['a', 'gc', 'ps', 'handleMessage', 'msg=QUIT_TRAINING\uff08\u5207\u65ad\u6642\u306f onDisconnect()\uff09'],
      ['m', 'ps', 'tm', 'quitTraining', 'userId, sessionId', null, [
        ['m', 'tm', 'tm', 'removeSession', 'userId, sessionId']]],
      ['a', 'ps', 'gc', 'onMessage', 'msg=QUIT_OK'],
      ['m', 'gc', 'sm', 'changeScreen', 'next=ModeSelectScreen']]]]]
]});

DEFS.push({ name: '2.8 \u30de\u30c3\u30c1\u30e1\u30a4\u30ad\u30f3\u30b0', L: [U, ['lbs', '\u30ed\u30d3\u30fc\u753b\u9762', 'LobbyScreen'], ['mts', '\u30de\u30c3\u30c1\u30f3\u30b0\u753b\u9762', 'MatchingScreen'], GC, SM, ['cs', 'user', 'ClientSession'], ['co', 'opponent', 'ClientSession'], ['mm', '\u30de\u30c3\u30c1\u30f3\u30b0\u7ba1\u7406', 'MatchingManager'], ['room', 'room', 'Room']], S: [
  ['m', 'u', 'lbs', 'requestRandomMatch', '', null, [
    ['m', 'lbs', 'gc', 'sendToManagementServer', 'msg=MATCH_REQUEST(professorId)', null, [
      ['a', 'gc', 'cs', 'handleMessage', 'msg=MATCH_REQUEST(professorId)']]]]],
  ['m', 'cs', 'cs', 'requestMatching', '', 'boolean', [
    ['m', 'cs', 'mm', 'enqueue', 'user', 'boolean']]],
  ['a', 'cs', 'gc', 'onMessage', 'msg=MATCH_WAITING'],
  ['m', 'gc', 'sm', 'changeScreen', 'next=MatchingScreen'],
  ['alt', [
    ['[\u5f85\u6a5f\u4e2d\u306e\u76f8\u624b\u304c\u898b\u3064\u304b\u3063\u305f]', [
      ['m', 'mm', 'mm', 'dequeue', 'opponent', 'boolean'],
      ['m', 'mm', 'mm', 'dequeue', 'user', 'boolean'],
      ['m', 'mm', 'mm', 'createRoom', 'userA, userB', null, [
        ['c', 'mm', 'room', 'Room', 'roomId, userA, userB']]],
      ['m', 'mm', 'co', 'notifyMatched', 'room'],
      ['m', 'mm', 'cs', 'notifyMatched', 'room'],
      ['a', 'cs', 'gc', 'onMessage', 'msg=MATCHED(roomId)'],
      ['ref', '\u5bfe\u6226\u3059\u308b\uff08roomId \u3092 matchId \u3068\u3057\u3066 joinBattle\uff09', 'gc', 'room', '2.9 \u30d0\u30c8\u30eb']]],
    ['[\u30e6\u30fc\u30b6\u304c\u30ad\u30e3\u30f3\u30bb\u30eb\u3057\u305f]', [
      ['m', 'u', 'mts', 'cancelMatch', '', null, [
        ['m', 'mts', 'gc', 'sendToManagementServer', 'msg=MATCH_CANCEL', null, [
          ['a', 'gc', 'cs', 'handleMessage', 'msg=MATCH_CANCEL']]]]],
      ['m', 'cs', 'cs', 'cancelMatching', '', 'boolean', [
        ['m', 'cs', 'mm', 'dequeue', 'user', 'boolean']]],
      ['a', 'cs', 'gc', 'onMessage', 'msg=MATCH_CANCELED'],
      ['m', 'gc', 'sm', 'changeScreen', 'next=LobbyScreen']]]]]
]});

DEFS.push({ name: '2.9 \u30d0\u30c8\u30eb', L: [['u1', '\u30d7\u30ec\u30a4\u30e4\u30fc1', '\u30e6\u30fc\u30b6'], ['g1', 'p1', 'GameClient'], ['u2', '\u30d7\u30ec\u30a4\u30e4\u30fc2', '\u30e6\u30fc\u30b6'], ['g2', 'p2', 'GameClient'], ['ps', '\u63a5\u7d9a\u30bb\u30c3\u30b7\u30e7\u30f3', 'PlayerSession'], ['bm', '\u5bfe\u6226\u7ba1\u7406', 'BattleManager'], ['smm', '\u30e1\u30c3\u30bb\u30fc\u30b8\u7ba1\u7406', 'SystemMessageManager'], ['bt', '\u5bfe\u6226', 'Battle'], ['fa', 'A', 'Fighter'], ['fb', 'B', 'Fighter'], DB], S: [
  ['note', 'GameClient \u3068 BattleManager \u306e\u9593\u306f PlayerSession \u306e handleMessage\uff0fsend \u3092\u7d4c\u7531\u3059\u308b\u3002\u30b5\u30fc\u30d0\u304b\u3089\u306e\u901a\u77e5\u306f SystemMessageManager \u304c\u5404\u30d7\u30ec\u30a4\u30e4\u30fc\u306e PlayerSession.send() \u3067\u9001\u308b', 'u1', 'db'],
  ['a', 'g1', 'ps', 'handleMessage', 'msg=JOIN_BATTLE(roomId)'],
  ['m', 'ps', 'bm', 'joinBattle', 'matchId=roomId, userId'],
  ['a', 'g2', 'ps', 'handleMessage', 'msg=JOIN_BATTLE(roomId)'],
  ['m', 'ps', 'bm', 'joinBattle', 'matchId=roomId, userId', null, [
    ['opt', '[\u53c2\u52a0\u8005\u304c2\u4eba\u305d\u308d\u3063\u305f]', [
      ['c', 'bm', 'bt', 'createBattle', 'p1, p2'],
      ['m', 'bt', 'db', 'findProfessor', 'professorId\uff082\u4eba\u5206\uff09', 'Professor']]]]],
  ['m', 'bm', 'smm', 'sendToBoth', 'battle, BATTLE_START', null, [
    ['a', 'smm', 'g1', 'onMessage', 'msg=BATTLE_START'],
    ['a', 'smm', 'g2', 'onMessage', 'msg=BATTLE_START']]],
  ['loop', '[isFinished() = false]', [
    ['m', 'bm', 'smm', 'createTurnMessage', 'battle', 'String'],
    ['m', 'bm', 'smm', 'sendToBoth', 'battle, message', null, [
      ['a', 'smm', 'g1', 'onMessage', 'msg=TURN_START'],
      ['a', 'smm', 'g2', 'onMessage', 'msg=TURN_START']]],
    ['par', [
      ['[\u30d7\u30ec\u30a4\u30e4\u30fc1]', [
        ['m', 'u1', 'g1', 'selectSkill', 'skillId\uff08\u5bfe\u6226\u753b\u9762\uff09', null, [
          ['a', 'g1', 'ps', 'handleMessage', 'msg=ACTION(skillId)']]],
        ['m', 'ps', 'bm', 'receiveAction', 'userId, skillId', 'boolean', [
          ['m', 'bm', 'bt', 'setAction', 'userId, skillId', 'boolean']]]]],
      ['[\u30d7\u30ec\u30a4\u30e4\u30fc2]', [
        ['m', 'u2', 'g2', 'selectSkill', 'skillId\uff08\u5bfe\u6226\u753b\u9762\uff09', null, [
          ['a', 'g2', 'ps', 'handleMessage', 'msg=ACTION(skillId)']]],
        ['m', 'ps', 'bm', 'receiveAction', 'userId, skillId', 'boolean', [
          ['m', 'bm', 'bt', 'setAction', 'userId, skillId', 'boolean']]]]]]],
    ['opt', '[\u30ea\u30a2\u30af\u30b7\u30e7\u30f3\u304c\u9001\u3089\u308c\u305f]', [
      ['m', 'u1', 'g1', 'sendReaction', 'type\uff08\u5bfe\u6226\u753b\u9762\uff09', null, [
        ['a', 'g1', 'ps', 'handleMessage', 'msg=REACTION(type)']]],
      ['m', 'ps', 'bm', 'receiveReaction', 'userId, type', null, [
        ['m', 'bm', 'bt', 'setReaction', 'userId, type'],
        ['m', 'bm', 'smm', 'sendMessage', '\u76f8\u624b\u306euserId, message', null, [
          ['a', 'smm', 'g2', 'onMessage', 'msg=REACTION(type)']]]]]]],
    ['m', 'bm', 'bt', 'isReady', '', 'true'],
    ['m', 'bm', 'bt', 'resolveTurn', '', 'TurnResult', [
      ['m', 'bt', 'bt', 'decideOrder', '', 'List<Fighter>'],
      ['loop', '[\u884c\u52d5\u9806\u306b2\u56de]', [
        ['m', 'bt', 'fa', 'canUse', 'skillId', 'boolean'],
        ['alt', [
          ['[\u653b\u6483\u6280]', [
            ['m', 'bt', 'fb', 'takeDamage', 'n']]],
          ['[\u56de\u5fa9\u6280]', [
            ['m', 'bt', 'fa', 'heal', 'n']]]]]]]]],
    ['m', 'bm', 'smm', 'createResultMessage', 'battle', 'String'],
    ['m', 'bm', 'smm', 'sendToBoth', 'battle, message', null, [
      ['a', 'smm', 'g1', 'onMessage', 'msg=TURN_RESULT'],
      ['a', 'smm', 'g2', 'onMessage', 'msg=TURN_RESULT']]],
    ['m', 'bm', 'bt', 'isFinished', '', 'boolean']]],
  ['m', 'bm', 'bt', 'judge', '', 'BattleResult'],
  ['ref', '\u5bfe\u6226\u7d50\u679c\u3092\u8868\u793a\u3059\u308b', 'ps', 'db', '2.10 \u5bfe\u6226\u7d50\u679c\u8868\u793a'],
  ['opt', '[\u5207\u65ad\u3092\u691c\u77e5\u3057\u305f]', [
    ['m', 'ps', 'bm', 'handleDisconnect', 'userId', null, [
      ['m', 'bm', 'bt', 'forfeit', 'userId', 'BattleResult', [
        ['m', 'bt', 'bt', 'judge', '', 'BattleResult']]],
      ['m', 'bm', 'bm', 'finishBattle', 'battleId']]]]]
]});

DEFS.push({ name: '2.10 \u5bfe\u6226\u7d50\u679c\u8868\u793a', L: [U, ['brs', '\u5bfe\u6226\u7d50\u679c\u753b\u9762', 'BattleResultScreen'], GC, SM, ['smm', '\u30e1\u30c3\u30bb\u30fc\u30b8\u7ba1\u7406', 'SystemMessageManager'], ['bm', '\u5bfe\u6226\u7ba1\u7406', 'BattleManager'], ['rm', '\u6226\u7e3e\u7ba1\u7406', 'RecordManager'], ['br', '\u6226\u7e3e', 'BattleRecord'], DB], S: [
  ['m', 'bm', 'bm', 'finishBattle', 'battleId', null, [
    ['m', 'bm', 'rm', 'updateRecord', 'result', null, [
      ['loop', '[\u4e21\u30d7\u30ec\u30a4\u30e4\u30fc]', [
        ['m', 'rm', 'db', 'findBattleRecord', 'userId', 'BattleRecord'],
        ['m', 'rm', 'br', 'updateRecord', 'result', null, [
          ['m', 'br', 'br', 'updateRate', ''],
          ['m', 'br', 'br', 'updateTitle', '']]],
        ['m', 'rm', 'db', 'saveBattleRecord', 'record']]]]],
    ['m', 'bm', 'smm', 'sendToBoth', 'battle, BATTLE_RESULT', null, [
      ['a', 'smm', 'gc', 'onMessage', 'msg=BATTLE_RESULT(result)\uff08\u4e21\u30d7\u30ec\u30a4\u30e4\u30fc\u3078\uff09']]]]],
  ['m', 'gc', 'sm', 'changeScreen', 'next=BattleResultScreen'],
  ['m', 'gc', 'brs', 'showResult', 'result'],
  ['m', 'u', 'brs', 'returnToLobby', '', null, [
    ['m', 'brs', 'sm', 'changeScreen', 'next=LobbyScreen']]]
]});

DEFS.push({ name: '2.11 \u30e9\u30f3\u30ad\u30f3\u30b0\u8868\u793a', L: [U, ['mss', '\u30e2\u30fc\u30c9\u9078\u629e\u753b\u9762', 'ModeSelectScreen'], ['rks', '\u30e9\u30f3\u30ad\u30f3\u30b0\u753b\u9762', 'RankingScreen'], GC, SM, PS, ['rkm', '\u30e9\u30f3\u30ad\u30f3\u30b0\u7ba1\u7406', 'RankingManager'], ['rk', '\u30e9\u30f3\u30ad\u30f3\u30b0', 'Ranking'], DB], S: [
  ['m', 'u', 'mss', 'openRanking', '', null, [
    ['m', 'mss', 'sm', 'changeScreen', 'next=RankingScreen']]],
  ['m', 'u', 'rks', 'showRanking', 'type', null, [
    ['m', 'rks', 'gc', 'sendToApplicationServer', 'msg=GET_RANKING(type)', null, [
      ['a', 'gc', 'ps', 'handleMessage', 'msg=GET_RANKING(type)']]]]],
  ['m', 'ps', 'rkm', 'getRanking', 'type', 'Ranking', [
    ['m', 'rkm', 'db', 'findAllBattleRecords', '', 'List<BattleRecord>'],
    ['c', 'rkm', 'rk', 'Ranking', 'type'],
    ['m', 'rkm', 'rk', 'generateRanking', '', 'List<UserRankingEntry>']]],
  ['a', 'ps', 'gc', 'onMessage', 'msg=RANKING(\u4e00\u89a7)'],
  ['m', 'gc', 'rks', 'show', '\uff08\u4e00\u89a7\u3092\u8868\u793a\uff09']
]});

DEFS.push({ name: '2.12 \u30a2\u30d7\u30ea\u30b1\u30fc\u30b7\u30e7\u30f3\u30b5\u30fc\u30d0\u3078\u306e\u63a5\u7d9a\uff08\u30c8\u30fc\u30af\u30f3\u691c\u8a3c\uff09', L: [GC, ['as', '\u30a2\u30d7\u30ea\u30b1\u30fc\u30b7\u30e7\u30f3\u30b5\u30fc\u30d0', 'ApplicationServer'], PS, ['tv', '\u30c8\u30fc\u30af\u30f3\u691c\u8a3c', 'TokenVerifier']], S: [
  ['note', '\u30ed\u30b0\u30a4\u30f3\uff082.2\uff09\u3067\u53d7\u3051\u53d6\u3063\u305f token \u3092\uff0c\u30a2\u30d7\u30ea\u30b1\u30fc\u30b7\u30e7\u30f3\u30b5\u30fc\u30d0\u63a5\u7d9a\u6642\u306b\u691c\u8a3c\u3059\u308b', 'gc', 'tv'],
  ['a', 'gc', 'as', 'connect', '\uff08WebSocket \u63a5\u7d9a\uff09'],
  ['m', 'as', 'as', 'accept', '', 'PlayerSession', [
    ['c', 'as', 'ps', 'PlayerSession', 'socket']]],
  ['m', 'gc', 'gc', 'sendToken', '', null, [
    ['a', 'gc', 'ps', 'handleMessage', 'msg=TOKEN(token)']]],
  ['m', 'ps', 'as', 'verifyToken', 'token', 'userId\uff08\u5931\u6557\u6642\u306f null\uff09', [
    ['m', 'as', 'tv', 'verify', 'token', 'TokenPayload']]],
  ['alt', [
    ['[\u691c\u8a3c\u6210\u529f]', [
      ['a', 'ps', 'gc', 'onMessage', 'msg=AUTH_OK']]],
    ['[\u7f72\u540d\u4e0d\u6b63\u30fb\u671f\u9650\u5207\u308c]', [
      ['a', 'ps', 'gc', 'onMessage', 'msg=AUTH_NG'],
      ['m', 'ps', 'ps', 'onDisconnect', '']]]]]
]});

DEFS.push({ name: '2.13 \u6280\u306e\u5165\u308c\u66ff\u3048', L: [U, ['trs', '\u80b2\u6210\u753b\u9762', 'TrainingScreen'], ['scs', '\u6280\u5165\u308c\u66ff\u3048\u753b\u9762', 'SkillChangeScreen'], GC, SM, PS, TSS, PR], S: [
  ['m', 'u', 'trs', 'openSkillChange', '', null, [
    ['m', 'trs', 'sm', 'changeScreen', 'next=SkillChangeScreen']]],
  ['m', 'u', 'scs', 'swapSkill', 'outId, inId', null, [
    ['m', 'scs', 'gc', 'sendToApplicationServer', 'msg=SWAP_SKILL(outId, inId)', null, [
      ['a', 'gc', 'ps', 'handleMessage', 'msg=SWAP_SKILL(outId, inId)']]]]],
  ['m', 'ps', 'tss', 'swapSkill', 'outId, inId', 'boolean', [
    ['m', 'tss', 'tss', 'validateSkillSwap', 'outId, inId', 'boolean'],
    ['opt', '[\u7fd2\u5f97\u6e08\u307f\u30fb\u91cd\u8907\u306a\u3057\u30fb3\u3064\u4ee5\u5185]', [
      ['m', 'tss', 'pr', 'setSkill', 'skill']]]]],
  ['alt', [
    ['[true]', [
      ['a', 'ps', 'gc', 'onMessage', 'msg=SWAP_SKILL_OK(\u30bb\u30c3\u30c8\u4e2d\u306e\u6280)'],
      ['m', 'gc', 'scs', 'show', '']]],
    ['[false]', [
      ['a', 'ps', 'gc', 'onMessage', 'msg=SWAP_SKILL_NG(\u7406\u7531)'],
      ['m', 'gc', 'scs', 'showError', 'msg']]]]],
  ['m', 'u', 'scs', 'back', '', null, [
    ['m', 'scs', 'sm', 'back', '']]]
]});

DEFS.push({ name: '2.14 \u5bfe\u6226\u3059\u308b\u6559\u6388\u306e\u9078\u629e', L: [U, ['mss', '\u30e2\u30fc\u30c9\u9078\u629e\u753b\u9762', 'ModeSelectScreen'], ['bps', '\u5bfe\u6226\u6559\u6388\u9078\u629e\u753b\u9762', 'BattleProfessorSelectScreen'], GC, SM, PS, ['pm', '\u6559\u6388\u7ba1\u7406', 'ProfessorManager'], DB], S: [
  ['m', 'u', 'mss', 'selectBattle', '', null, [
    ['m', 'mss', 'gc', 'sendToApplicationServer', 'msg=GET_MY_PROFESSORS', null, [
      ['a', 'gc', 'ps', 'handleMessage', 'msg=GET_MY_PROFESSORS']]]]],
  ['m', 'ps', 'pm', 'getProfessorList', 'userId', 'List<Professor>', [
    ['m', 'pm', 'db', 'findProfessors', 'userId', 'List<Professor>']]],
  ['alt', [
    ['[\u80b2\u6210\u6e08\u307f\u306e\u6559\u6388\u304c1\u4eba\u4ee5\u4e0a\u3044\u308b]', [
      ['a', 'ps', 'gc', 'onMessage', 'msg=PROFESSOR_LIST(\u4e00\u89a7)'],
      ['m', 'gc', 'sm', 'changeScreen', 'next=BattleProfessorSelectScreen'],
      ['m', 'u', 'bps', 'selectProfessor', 'professorId', null, [
        ['m', 'bps', 'sm', 'changeScreen', 'next=LobbyScreen']]]]],
    ['[1\u4eba\u3082\u3044\u306a\u3044]', [
      ['a', 'ps', 'gc', 'onMessage', 'msg=PROFESSOR_LIST(\u7a7a)'],
      ['m', 'gc', 'mss', 'showError', 'msg\uff08\u5148\u306b\u6559\u6388\u3092\u80b2\u6210\u3059\u308b\uff09']]]]],
  ['ref', '\u30de\u30c3\u30c1\u30e1\u30a4\u30ad\u30f3\u30b0', 'u', 'db', '2.8 \u30de\u30c3\u30c1\u30e1\u30a4\u30ad\u30f3\u30b0']
]});

try {
  if (OPEN_FIRST) { astah.open(BASE + 'D\u73ed_\u7d71\u5408.asta'); astah.saveAs(BASE + 'D\u73ed_\u7d71\u5408_\u4fee\u6b63\u7248.asta'); log('opened and saved as \u4fee\u6b63\u7248'); }
  var root = astah.getProject();
  var IPackage = Java.type('com.change_vision.jude.api.inf.model.IPackage');
  var oldPkgs = astah.findElements(IPackage.class, PKG_NAME);
  for (var i = 0; i < oldPkgs.length; i++) { tm.beginTransaction(); bme.delete(oldPkgs[i]); tm.endTransaction(); log('deleted old package'); }
  tm.beginTransaction();
  var pkg = bme.createPackage(root, PKG_NAME);
  tm.endTransaction();
  var order = ['2.1 \u30e6\u30fc\u30b6\u767b\u9332', '2.2 \u30ed\u30b0\u30a4\u30f3\u3059\u308b', '2.12 \u30a2\u30d7\u30ea\u30b1\u30fc\u30b7\u30e7\u30f3\u30b5\u30fc\u30d0\u3078\u306e\u63a5\u7d9a\uff08\u30c8\u30fc\u30af\u30f3\u691c\u8a3c\uff09', '2.6 \u30a4\u30d9\u30f3\u30c8', '2.7 \u30af\u30a4\u30ba', '2.5 \u80b2\u6210\u5b8c\u4e86\u30fb\u9014\u4e2d\u5207\u65ad', '2.4 \u9031\u3054\u3068\u306e\u6d41\u308c', '2.3 \u80b2\u6210\u958b\u59cb', '2.13 \u6280\u306e\u5165\u308c\u66ff\u3048', '2.10 \u5bfe\u6226\u7d50\u679c\u8868\u793a', '2.9 \u30d0\u30c8\u30eb', '2.8 \u30de\u30c3\u30c1\u30e1\u30a4\u30ad\u30f3\u30b0', '2.11 \u30e9\u30f3\u30ad\u30f3\u30b0\u8868\u793a', '2.14 \u5bfe\u6226\u3059\u308b\u6559\u6388\u306e\u9078\u629e'];
  var byName = {};
  for (var i = 0; i < DEFS.length; i++) byName[DEFS[i].name] = DEFS[i];
  for (var i = 0; i < order.length; i++) buildDiagram(pkg, byName[order[i]]);
  var all = astah.findElements(ISeq.class);
  var olds = [];
  for (var i = 0; i < all.length; i++) {
    var ow = all[i].getOwner();
    if (!ow || ow.getName() !== PKG_NAME) olds.push(all[i]);
  }
  log('old sequence diagrams: ' + olds.length);
  if (DELETE_OLD) {
    for (var i = 0; i < olds.length; i++) {
      var nm = olds[i].getName();
      try { tm.beginTransaction(); sde.delete(olds[i]); tm.endTransaction(); log('deleted ' + nm); }
      catch (e) { try { tm.abortTransaction(); } catch (e2) {} log('ERROR delete ' + nm + ': ' + e); }
    }
  }
  astah.save();
  log('saved ' + astah.getProjectPath());
  var imgDir = BASE + '\u4fee\u6b63\u7248\u30b7\u30fc\u30b1\u30f3\u30b9\u56f3_\u753b\u50cf';
  new (Java.type('java.io.File'))(imgDir).mkdirs();
  var ds2 = astah.findElements(ISeq.class);
  for (var i = 0; i < ds2.length; i++) {
    try { ds2[i].exportImage(imgDir, 'png', 110); } catch (e) { log('ERROR export ' + ds2[i].getName() + ': ' + e); }
  }
  log('exported images');
} catch (e) {
  try { tm.abortTransaction(); } catch (e2) {}
  log('ERROR(main) ' + e);
}
flush();
print(OUT.join('\n'));
