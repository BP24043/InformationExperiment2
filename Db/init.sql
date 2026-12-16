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
    week INT NOT NULL,
    question TEXT NOT NULL,
    choices JSON NOT NULL,
    answer_index INT NOT NULL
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
