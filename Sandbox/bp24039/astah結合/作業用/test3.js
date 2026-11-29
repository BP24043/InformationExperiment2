var OUT = [];
var tm = astah.getTransactionManager();
var sde = astah.getDiagramEditorFactory().getSequenceDiagramEditor();
function y0(lk) { var pts = lk.getPoints(); return Math.round(pts[0].getY()); }
function act(lk) { var t = lk.getTarget(); return 'y=' + Math.round(t.getLocation().getY()) + ' h=' + Math.round(t.getHeight()); }
var st = '';
try {
  astah.create();
  tm.beginTransaction();
  var d = sde.createSequenceDiagram(astah.getProject(), 'T10');
  var a = sde.createLifeline('A', 0), b = sde.createLifeline('B', 240), c = sde.createLifeline('C', 480);
  var m1 = sde.createMessage('m1', a, b, 100);
  tm.endTransaction();
  st = 'setHeight';
  tm.beginTransaction(); m1.getTarget().setHeight(150); tm.endTransaction();
  OUT.push('after setHeight act1 ' + act(m1));
  st = 'children';
  tm.beginTransaction();
  var m2 = sde.createMessage('m2', b, c, 130);
  var r2 = sde.createReturnMessage('r2', m2);
  var m3 = sde.createMessage('m3', b, c, 190);
  var r3 = sde.createReturnMessage('r3', m3);
  var r1 = sde.createReturnMessage('r1', m1);
  tm.endTransaction();
  OUT.push('m2 ' + y0(m2) + ' r2 ' + y0(r2) + ' m3 ' + y0(m3) + ' r3 ' + y0(r3) + ' r1 ' + y0(r1) + ' act1 ' + act(m1));
  OUT.push('idx m1=' + m1.getModel().getIndex() + ' m2=' + m2.getModel().getIndex() + ' m3=' + m3.getModel().getIndex() + ' act=' + m1.getModel().getActivator());
  OUT.push('m2 activator=' + (m2.getModel().getActivator() ? m2.getModel().getActivator().getName() : null));
} catch (ex) { OUT.push('ERR at ' + st + ': ' + ex); try { tm.abortTransaction(); } catch (e3) {} }
print(OUT.join('\n'));
