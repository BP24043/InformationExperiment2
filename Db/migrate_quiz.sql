RENAME TABLE quizzes TO quizzes_legacy;

CREATE TABLE quizzes (
  quiz_id INT AUTO_INCREMENT PRIMARY KEY,
  question VARCHAR(500) NOT NULL,
  correct_choice_no TINYINT NOT NULL,
  correct_hp INT NOT NULL DEFAULT 0,
  correct_attack INT NOT NULL DEFAULT 0,
  correct_defense INT NOT NULL DEFAULT 0,
  correct_speed INT NOT NULL DEFAULT 0,
  correct_accuracy INT NOT NULL DEFAULT 0,
  correct_critical_rate INT NOT NULL DEFAULT 0,
  wrong_hp INT NOT NULL DEFAULT 0,
  wrong_attack INT NOT NULL DEFAULT 0,
  wrong_defense INT NOT NULL DEFAULT 0,
  wrong_speed INT NOT NULL DEFAULT 0,
  wrong_accuracy INT NOT NULL DEFAULT 0,
  wrong_critical_rate INT NOT NULL DEFAULT 0,
  CHECK (correct_choice_no IN (1, 2, 3))
);

CREATE TABLE quiz_choices (
  choice_id INT AUTO_INCREMENT PRIMARY KEY,
  quiz_id INT NOT NULL,
  choice_no TINYINT NOT NULL,
  choice_text VARCHAR(255) NOT NULL,
  UNIQUE KEY uq_quiz_choice_no (quiz_id, choice_no),
  CONSTRAINT fk_quiz_choices_quiz
    FOREIGN KEY (quiz_id) REFERENCES quizzes(quiz_id) ON DELETE CASCADE,
  CHECK (choice_no IN (1, 2, 3))
);

CREATE TABLE quiz_answers (
  answer_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  professor_id INT NULL,
  quiz_id INT NOT NULL,
  week TINYINT NOT NULL,
  selected_choice_no TINYINT NOT NULL,
  is_correct BOOLEAN NOT NULL,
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