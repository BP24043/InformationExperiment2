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
