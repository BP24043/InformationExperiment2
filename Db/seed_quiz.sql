-- ==========================================
-- 大イベント（7・14週目）クイズ初期データ（3択・総ポイント配分型）
-- ==========================================

-- Q1: DNS（正引き）
INSERT INTO quizzes (question, correct_choice_no, reward_points)
VALUES ('DNSにおいて、ホスト名（ドメイン名）からIPアドレスを解決することを何と呼ぶか？', 1, 15);
SET @q = LAST_INSERT_ID();
INSERT INTO quiz_choices (quiz_id, choice_no, choice_text) VALUES
(@q, 1, '正引き'),
(@q, 2, '逆引き'),
(@q, 3, 'フラッディング');

-- Q2: 堅牢性原則
INSERT INTO quizzes (question, correct_choice_no, reward_points)
VALUES ('「送信するものに関しては厳密に、受信するものに関しては寛容に」という設計原則はどれか？', 2, 15);
SET @q = LAST_INSERT_ID();
INSERT INTO quiz_choices (quiz_id, choice_no, choice_text) VALUES
(@q, 1, 'エンドツーエンド原理'),
(@q, 2, '堅牢性原則（Robustness Principle）'),
(@q, 3, 'ベストエフォート原則');

-- Q3: プッシュ型通信
INSERT INTO quizzes (question, correct_choice_no, reward_points)
VALUES ('サーバ側のタイミングで能動的にクライアントへデータを送信する通信モデルはどれか？', 3, 15);
SET @q = LAST_INSERT_ID();
INSERT INTO quiz_choices (quiz_id, choice_no, choice_text) VALUES
(@q, 1, 'プル型通信モデル'),
(@q, 2, 'バッチ型通信モデル'),
(@q, 3, 'プッシュ型通信モデル');

-- Q4: ステートレス
INSERT INTO quizzes (question, correct_choice_no, reward_points)
VALUES ('通信制御が単一ペアで完結し、プロトコルが内部状態を持たない性質はどれか？', 1, 15);
SET @q = LAST_INSERT_ID();
INSERT INTO quiz_choices (quiz_id, choice_no, choice_text) VALUES
(@q, 1, 'ステートレス'),
(@q, 2, 'ステートフル'),
(@q, 3, 'オーバレイ');

-- Q5: 静的割当ポート
INSERT INTO quizzes (question, correct_choice_no, reward_points)
VALUES ('サーバプログラムがクライアントからの通信を待ち受けるために固定的に使うポート区分はどれか？', 2, 15);
SET @q = LAST_INSERT_ID();
INSERT INTO quiz_choices (quiz_id, choice_no, choice_text) VALUES
(@q, 1, '動的割当ポート（Ephemeral Port）'),
(@q, 2, '静的割当ポート（Well-known / Registered Port）'),
(@q, 3, 'プライベートポート（49152〜65535）');

-- Q6: NAPT
INSERT INTO quizzes (question, correct_choice_no, reward_points)
VALUES ('ポート番号も利用して、グローバルIPアドレスと複数のプライベートIPアドレスを1対Nで変換する技術はどれか？', 3, 15);
SET @q = LAST_INSERT_ID();
INSERT INTO quiz_choices (quiz_id, choice_no, choice_text) VALUES
(@q, 1, 'Basic NAT'),
(@q, 2, 'DNSラウンドロビン'),
(@q, 3, 'NAPT');

-- Q7: TURN
INSERT INTO quizzes (question, correct_choice_no, reward_points)
VALUES ('NAT越え技術のうち、グローバルIPを持つサーバが通信を中継する方式はどれか？', 2, 15);
SET @q = LAST_INSERT_ID();
INSERT INTO quiz_choices (quiz_id, choice_no, choice_text) VALUES
(@q, 1, 'STUN'),
(@q, 2, 'TURN'),
(@q, 3, 'ARP');

-- Q8: HTML
INSERT INTO quizzes (question, correct_choice_no, reward_points)
VALUES ('ウェブブラウザ上で文書の論理構造や相互関係を定義するマークアップ言語はどれか？', 1, 15);
SET @q = LAST_INSERT_ID();
INSERT INTO quiz_choices (quiz_id, choice_no, choice_text) VALUES
(@q, 1, 'HTML'),
(@q, 2, 'CSS'),
(@q, 3, 'SQL');