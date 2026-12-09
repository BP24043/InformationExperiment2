var OUT = [];
var tm = astah.getTransactionManager();
var sde = astah.getDiagramEditorFactory().getSequenceDiagramEditor();
function y0(lk) { var pts = lk.getPoints(); return Math.round(pts[0].getY()); }
function act(lk) { var t = lk.getTarget(); return t.getType() + ' y=' + Math.round(t.getLocation().getY()) + ' h=' + Math.round(t.getHeight()); }
function bottom(lk) { var t = lk.getTarget(); return t.getLocation().getY() + t.getHeight(); }
try {
  astah.create();
  tm.beginTransaction();
  var d = sde.createSequenceDiagram(astah.getProject(), 'T9');
  var a = sde.createLifeline('A', 0), b = sde.createLifeline('B', 240), c = sde.createLifeline('C', 480);
  var m1 = sde.createMessage('m1', a, b, 100);
  OUT.push('m1 ' + y0(m1) + ' act ' + act(m1));
  var m2 = sde.createMessage('m2', b, c, 112);
  OUT.push('m2 ' + y0(m2) + ' act1 ' + act(m1) + ' act2 ' + act(m2));
  var r2 = sde.createReturnMessage('r2', m2);
  OUT.push('r2 ' + y0(r2) + ' act1 ' + act(m1));
  var yb = bottom(m1);
  var m3 = sde.createMessage('m3', b, c, yb - 6);
  OUT.push('m3 ' + y0(m3) + ' act1 ' + act(m1));
  var r3 = sde.createReturnMessage('r3', m3);
  OUT.push('r3 ' + y0(r3) + ' act1 ' + act(m1));
  var m4 = sde.createMessage('m4', b, c, bottom(m1) + 20);
  OUT.push('m4(outside+20) ' + y0(m4) + ' act1 ' + act(m1));
  var r1 = sde.createReturnMessage('r1', m1);
  OUT.push('r1 ' + y0(r1));
  var m5 = sde.createMessage('m5', a, b, y0(r1) + 30);
  var m6 = sde.createMessage('m6', b, c, y0(m5) + 40);
  OUT.push('m5 ' + y0(m5) + ' act5 ' + act(m5) + ' m6 ' + y0(m6));
  tm.endTransaction();
  OUT.push('idx m2=' + m2.getModel().getIndex() + ' m3=' + m3.getModel().getIndex() + ' m4=' + m4.getModel().getIndex() + ' m6=' + m6.getModel().getIndex());
} catch (ex) { OUT.push('ERR ' + ex); try { tm.abortTransaction(); } catch (e3) {} }
print(OUT.join('\n'));
