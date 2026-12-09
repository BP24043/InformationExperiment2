var OUT = [];
var base = 'C:/Users/yuuki/Desktop/\u5927\u5b66/\u60c5\u5831\u5b9f\u9a13/astah\u7d50\u5408/';
var work = base + '\u4f5c\u696d\u7528/';
new (Java.type('java.io.File'))(work).mkdirs();
var IDiagram = Java.type('com.change_vision.jude.api.inf.model.IDiagram');
var tm = astah.getTransactionManager();
var files = [
  ['01_bp24039_\u30b7\u30fc\u30b1\u30f3\u30b9\u56f3.asta', {}],
  ['02_bp24009_Auth.asta', {}],
  ['03_bp24009_MatchMaking_ID\u632f\u308a\u76f4\u3057.asta', {}],
  ['04_bp24009_MatchingSTM.asta', {}],
  ['05_bp24009_LoginSeq.asta', {}],
  ['06_bp24009_RegisterSeq_ID\u632f\u308a\u76f4\u3057.asta', {}],
  ['07_bp24009_VerifyTokenSeq.asta', {}],
  ['08_bp24009_MatchingSeq.asta', {}],
  ['09_bp24011_\u30a2\u30d7\u30ea\u30b1\u30fc\u30b7\u30e7\u30f3\u30b5\u30fc\u30d0_\u80b2\u6210_v43.asta', {'\u30af\u30e9\u30b9\u56f30': '\u30af\u30e9\u30b9\u56f30\uff08bp24011 \u80b2\u6210\uff09'}],
  ['10_bp24040_client\u7ba1\u7406\u30b5\u30fc\u30d0.asta', {'\u30af\u30e9\u30b9\u56f30': '\u30af\u30e9\u30b9\u56f30\uff08bp24040 \u30af\u30e9\u30a4\u30a2\u30f3\u30c8\u7ba1\u7406\u30b5\u30fc\u30d0\uff09'}],
  ['11_bp24040_\u30af\u30e9\u30b9\u56f3.asta', {'\u30af\u30e9\u30b9\u56f30': '\u30af\u30e9\u30b9\u56f30\uff08bp24040\uff09', '\u30af\u30e9\u30b9\u56f31': '\u30af\u30e9\u30b9\u56f31\uff08bp24040\uff09'}],
  ['12_bp24050_networkControl.asta', {'\u30af\u30e9\u30b9\u56f30': '\u30af\u30e9\u30b9\u56f30\uff08bp24050 \u30a2\u30d7\u30ea\uff09'}],
  ['13_bp24103_\u5bfe\u6226.asta', {}]
];
function log(s) { OUT.push(s); }
function flush() {
  var W = Java.type('java.io.OutputStreamWriter'); var FOS = Java.type('java.io.FileOutputStream');
  var w = new W(new FOS(work + 'merge_log.txt'), 'UTF-8'); w.write(OUT.join('\n')); w.close();
}
try {
  for (var i = 0; i < files.length; i++) {
    var f = files[i][0], ren = files[i][1];
    astah.open(base + f);
    var ds = astah.findElements(IDiagram.class);
    tm.beginTransaction();
    for (var k = 0; k < ds.length; k++) {
      var nn = ren[ds[k].getName()];
      if (nn) { ds[k].setName(nn); log('rename ' + f + ': ' + nn); }
    }
    tm.endTransaction();
    astah.saveAs(work + 'r_' + f);
  }
  astah.open(work + 'r_' + files[0][0]);
  astah.saveAs(base + 'D\u73ed_\u7d71\u5408.asta');
  for (var i = 1; i < files.length; i++) {
    astah.easyMerge(work + 'r_' + files[i][0], true);
    log('merged ' + files[i][0] + ' diagrams=' + astah.findElements(IDiagram.class).length);
  }
  tm.beginTransaction();
  astah.getProject().setName('D\u73ed_\u7d71\u5408');
  tm.endTransaction();
  astah.save();
  log('saved ' + astah.getProjectPath());
} catch (e) {
  log('ERROR ' + e);
  try { tm.abortTransaction(); } catch (e2) {}
}
flush();
print(OUT.join('\n'));
