export class Quiz {
    constructor(quizId, question, choices, answerIndex) {
        this.quizId = quizId;
        this.question = question;
        this.choices = choices;         // 選択肢の文
        this.answerIndex = answerIndex; // 正解の番号（0から）
    }
    // クライアントに送る内容（正解番号は含めない）
    toView() {
        return { question: this.question, choices: this.choices };
    }
    judge(index) {
        if (!Number.isInteger(index) || index < 0 || index >= this.choices.length) {
            throw new Error('選択肢が不正です');
        }
        // 正解でも不正解でもポイントは同じ
        return new QuizResult(index === this.answerIndex, QUIZ_POINTS);
    }
}