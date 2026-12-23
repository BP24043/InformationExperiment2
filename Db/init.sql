-- ==========================================
-- 1. 認証系テーブル
-- ==========================================

-- ユーザー情報
CREATE TABLE IF NOT EXISTS users (
    user_id VARCHAR(64) PRIMARY KEY,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 認証トークン
CREATE TABLE IF NOT EXISTS tokens (
    token VARCHAR(512) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    expire_at BIGINT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ==========================================
-- 2. マスタデータ系テーブル（ゲーム内の固定データ）
-- ==========================================

-- 育成開始時の教授タイプ
CREATE TABLE IF NOT EXISTS professor_types (
    type_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    base_hp INT NOT NULL,
    base_attack INT NOT NULL,
    base_defense INT NOT NULL,
    base_speed INT NOT NULL,
    base_accuracy INT NOT NULL,
    base_critical_rate INT NOT NULL
);

-- 技（スキル）マスタ（攻撃・回復・状態異常を統合）
CREATE TABLE IF NOT EXISTS skills (
    skill_id INT AUTO_INCREMENT PRIMARY KEY,
    skill_name VARCHAR(100) NOT NULL,
    max_uses INT NOT NULL,
    category ENUM('ATTACK', 'HEAL', 'STATUS') NOT NULL,
    power INT NULL,
    accuracy INT NULL,
    heal_percentage INT NULL,
    status_type VARCHAR(50) NULL,
    success_rate INT NULL
);

-- 小イベント
CREATE TABLE IF NOT EXISTS events (
    event_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

-- イベント選択肢と結果
CREATE TABLE IF NOT EXISTS event_choices (
    choice_id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    button_label VARCHAR(100) NOT NULL,
    gained_points INT NOT NULL DEFAULT 0,
    comment TEXT,
    up_hp INT NOT NULL DEFAULT 0,
    up_attack INT NOT NULL DEFAULT 0,
    up_defense INT NOT NULL DEFAULT 0,
    up_speed INT NOT NULL DEFAULT 0,
    up_accuracy INT NOT NULL DEFAULT 0,
    up_critical_rate INT NOT NULL DEFAULT 0,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE
);

-- 大イベント（7・14週目）のクイズ
CREATE TABLE IF NOT EXISTS quizzes (
    quiz_id INT AUTO_INCREMENT PRIMARY KEY,
    question VARCHAR(500) NOT NULL,
    correct_choice_no TINYINT NOT NULL,
    reward_points INT NOT NULL DEFAULT 15,
    CHECK (correct_choice_no IN (1, 2, 3))
);

-- クイズの選択肢（3択）
CREATE TABLE IF NOT EXISTS quiz_choices (
    choice_id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT NOT NULL,
    choice_no TINYINT NOT NULL,
    choice_text VARCHAR(255) NOT NULL,
    UNIQUE KEY uq_quiz_choice_no (quiz_id, choice_no),
    CONSTRAINT fk_quiz_choices_quiz
        FOREIGN KEY (quiz_id) REFERENCES quizzes(quiz_id) ON DELETE CASCADE,
    CHECK (choice_no IN (1, 2, 3))
);

-- ==========================================
-- 3. ユーザーデータ・戦績系テーブル
-- ==========================================

-- 育成完了した教授
CREATE TABLE IF NOT EXISTS professors (
    professor_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    type_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    hp INT NOT NULL,
    attack INT NOT NULL,
    defense INT NOT NULL,
    speed INT NOT NULL,
    accuracy INT NOT NULL,
    critical_rate INT NOT NULL,
    `rank` VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (type_id) REFERENCES professor_types(type_id)
);

-- 教授が所持する技
CREATE TABLE IF NOT EXISTS professor_skills (
    professor_id INT NOT NULL,
    skill_id INT NOT NULL,
    slot_order TINYINT NOT NULL,
    PRIMARY KEY (professor_id, skill_id),
    FOREIGN KEY (professor_id) REFERENCES professors(professor_id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skills(skill_id)
);

-- クイズ回答履歴
CREATE TABLE IF NOT EXISTS quiz_answers (
    answer_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    professor_id INT NULL,
    quiz_id INT NOT NULL,
    week TINYINT NOT NULL,
    selected_choice_no TINYINT NOT NULL,
    is_correct BOOLEAN NOT NULL,
    awarded_points INT NOT NULL DEFAULT 0,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_quiz_answers_user
        FOREIGN KEY (user_id) REFERENCES users(user_id),
    CONSTRAINT fk_quiz_answers_professor
        FOREIGN KEY (professor_id) REFERENCES professors(professor_id),
    CONSTRAINT fk_quiz_answers_quiz
        FOREIGN KEY (quiz_id) REFERENCES quizzes(quiz_id),
    CHECK (week IN (7, 14)),
    CHECK (selected_choice_no IN (1, 2, 3))
);

-- 対戦成績・ランキング用
CREATE TABLE IF NOT EXISTS battle_records (
    user_id VARCHAR(64) PRIMARY KEY,
    wins INT NOT NULL DEFAULT 0,
    losses INT NOT NULL DEFAULT 0,
    draws INT NOT NULL DEFAULT 0,
    current_streak INT NOT NULL DEFAULT 0,
    max_streak INT NOT NULL DEFAULT 0,
    rate INT NOT NULL DEFAULT 1500,
    title VARCHAR(100) NOT NULL DEFAULT '',
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);