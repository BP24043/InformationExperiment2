-- ==========================================
-- マスタデータの初期投入（テスト用）
-- ==========================================

-- 1. 教授タイプ（育成開始時の選択用）
-- 1. 教授（固定の2人＝各1タイプ）
INSERT INTO professor_types (name, base_hp, base_attack, base_defense, base_speed, base_accuracy, base_critical_rate) VALUES
('山崎先生', 100, 35, 20, 25, 90, 15),
('三好先生', 130, 20, 35, 15, 85, 10);

-- 2. 技（スキル）マスタ
INSERT INTO skills (skill_name, max_uses, category, power, accuracy, heal_percentage, status_type, success_rate) VALUES
('レポート課題', 10, 'ATTACK', 40, 95, NULL, NULL, NULL),
('抜き打ち出席確認', 5, 'ATTACK', 70, 80, NULL, NULL, NULL),
('コーヒーブレイク', 3, 'HEAL', NULL, NULL, 30, NULL, NULL),
('休講アナウンス', 5, 'STATUS', NULL, NULL, NULL, 'STUN', 60);

-- 3. 小イベント
INSERT INTO events (name) VALUES
('学食でご飯'),
('ジムで運動'),
('講義に出る'),
('研究室のゼミ');


-- 4. イベント選択肢と結果（event_id は上の INSERT 順で 1, 2 になる）
INSERT INTO event_choices (event_id, button_label, gained_points, comment, up_hp, up_attack, up_defense, up_speed, up_accuracy, up_critical_rate) VALUES
(1, 'カレーを食べる', 10, '体力がみなぎった！', 10, 0, 5, 0, 0, 0),
(1, 'ランニングマシンで軽く体を動かした', 5, '午後の講義に集中できた。', 0, 0, 0, 5, 5, 0),
(2, '情報通信について力説した', 10, '講義に出ていた学生が自分の研究室に興味を持ってくれた', 0, 5, 0, 0, 5, 0),
(2, '学生の発表の矛盾を指摘した', 5, '学生の研究がさらに良くなった！。', 0, 0, 0, 5, 0, 5);

-- 5. 大イベント（7週目・14週目）のクイズ
INSERT INTO quizzes (week, question, choices, answer_index) VALUES
(7, 'WebSocketの特徴として正しいものはどれか？', '["単方向通信のみ", "双方向リアルタイム通信", "メール送信用", "画像圧縮用"]', 1),
(14, 'MySQLでテーブルを作成するSQL文はどれか？', '["INSERT TABLE", "MAKE TABLE", "CREATE TABLE", "ADD TABLE"]', 2);