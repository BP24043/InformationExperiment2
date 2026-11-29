var OUT = [];
var P = Java.type('java.awt.geom.Point2D.Double');
var tm = astah.getTransactionManager();
var sde = astah.getDiagramEditorFactory().getSequenceDiagramEditor();
function y0(lk) { var pts = lk.getPoints(); return Math.round(pts[0].getY()); }
try {
  astah.create();
  tm.beginTransaction();
  var d = sde.createSequenceDiagram(astah.getProject(), 'T7');
  var a = sde.createLifeline('A', 0), b = sde.createLifeline('B', 240), c = sde.createLifeline('C', 480), e = sde.createLifeline('E', 720);
  var m1 = sde.createMessage('m1', a, b, 120);
  var m2 = sde.createMessage('m2_async', b, c, 160); m2.getModel().setAsynchronous(true);
  var m3 = sde.createMessage('m3_child', c, e, 175);
  var r3 = sde.createReturnMessage('r3', m3);
  var m4 = sde.createMessage('m4_child', c, e, 250);
  var m5 = sde.createMessage('m5_back', c, b, 300); m5.getModel().setAsynchronous(true);
  var m6 = sde.createMessage('m6_after', b, a, 340);
  tm.endTransaction();
  var all = [['m1', m1], ['m2', m2], ['m3', m3], ['r3', r3], ['m4', m4], ['m5', m5], ['m6', m6]];
  for (var i = 0; i < all.length; i++) OUT.push(all[i][0] + ' y=' + y0(all[i][1]));
  tm.beginTransaction();
  var d2 = sde.createSequenceDiagram(astah.getProject(), 'T8');
  var a2 = sde.createLifeline('A', 0), b2 = sde.createLifeline('B', 240), c2 = sde.createLifeline('C', 480), e2 = sde.createLifeline('E', 720);
  var n1 = sde.createMessage('n1_async', a2, b2, 120); n1.getModel().setAsynchronous(true);
  var n2 = sde.createMessage('n2_sibling', b2, c2, 200);
  var n3 = sde.createMessage('n3_sibling', b2, e2, 260);
  tm.endTransaction();
  OUT.push('n1 y=' + y0(n1) + ' n2 y=' + y0(n2) + ' n3 y=' + y0(n3));
} catch (ex) { OUT.push('ERR ' + ex); try { tm.abortTransaction(); } catch (e3) {} }
print(OUT.join('\n'));
