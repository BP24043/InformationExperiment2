const mysql = require('mysql2/promise');

export class TrainingDBAccessor {
    constructor() {
        this.pool = mysql.createPool({
            host: 'localhost',
            user: 'your_username',
            password: 'your_password',
            database: 'your_database',
            waitForConnections: true,
            connectionLimit: 10,
        });
    }

    /*
    技に紐づいたIDから特定の技情報を取得する
    */
    async findSkill(skillId) {
        return this.pool.query('SELECT * FROM skills WHERE skill_id = $1', [skillId]);
    }

    /*
    技の一覧を取得する
    */
    async findSkillList() {
        const result = await this.pool.query(
            'SELECT * FROM skills'
        );
        return result.rows;
    }

    /*
    イベントに紐づいたIDからイベント情報を取得する
    */
    async findEventByEventId(eventId) {
        return this.pool.query('SELECT * FROM event_choices WHERE event_id = $1', [eventId]);
    }

    async findQuiz(week) {
        return this.pool.query('SELECT * FROM quizzes WHERE week = $1', [week]);
    }

    /*
    教授のタイプから教授のデフォルトステータスを取得する
    */
    async findProfessorByType(professorName) {
        return this.pool.query('SELECT * FROM professor_type WHERE name = $1', [professorName]);
    }
    
    /*
    ユーザが所有する教授のリストを取得する
    */
    async findProfessorsByUserId(userId) {
        const result = await this.pool.query(
            'SELECT * FROM professors WHERE user_id = $1',
            [userId]
        );
    return result.rows; // 持っていなければ空の配列 []
    }

    /*
    教授のIDからユーザが所有する教授を取得する
    */
    async findProfessorByProfessorId(professorId) {
        const result = await this.pool.query(
            'SELECT * FROM professors WHERE professor_id = $1',
            [professorId]
        );
        return result.rows[0]; // 持っていなければ undefined
    }

}
