INSERT INTO quizzes (
  question, correct_choice_no,
  correct_hp, correct_attack, correct_defense, correct_speed, correct_accuracy, correct_critical_rate,
  wrong_hp, wrong_attack, wrong_defense, wrong_speed, wrong_accuracy, wrong_critical_rate
) VALUES (
  'WebSocketの特徴として正しいものはどれか？', 2,
  10, 5, 0, 0, 0, 0,
  -5, 0, 0, -5, 0, 0
);
SET @q1 = LAST_INSERT_ID();

INSERT INTO quiz_choices (quiz_id, choice_no, choice_text) VALUES
(@q1, 1, '単方向通信のみ'),
(@q1, 2, '双方向リアルタイム通信'),
(@q1, 3, '画像圧縮専用');

INSERT INTO quizzes (
  question, correct_choice_no,
  correct_hp, correct_attack, correct_defense, correct_speed, correct_accuracy, correct_critical_rate,
  wrong_hp, wrong_attack, wrong_defense, wrong_speed, wrong_accuracy, wrong_critical_rate
) VALUES (
  'MySQLでテーブルを作成するSQL文はどれか？', 3,
  0, 5, 10, 0, 0, 0,
  0, -5, -5, 0, 0, 0
);
SET @q2 = LAST_INSERT_ID();

INSERT INTO quiz_choices (quiz_id, choice_no, choice_text) VALUES
(@q2, 1, 'INSERT TABLE'),
(@q2, 2, 'MAKE TABLE'),
(@q2, 3, 'CREATE TABLE');