//基本的にDBAccesorでデータを持ってきて収納する感じをイメージしてます
export class Event {
    constructor(eventId, name, choices) {
        this.eventId = eventId;
        this.name = name;
        this.choices = choices; // EventChoiceの配列
    }
    // クライアントに送る内容（結果は含めない）
    toView() {
        return { name: this.name, choices: this.choices.map((c) => c.buttonLabel) };
    }
}
