const mysql = require('mysql2/promise');

class TrainingDBAccessor {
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

    async findSkill(skillId) {
        return this.pool.query('SELECT * FROM skills WHERE Skill_id = $1', [skillId]);
    }

    async findEvent(eventId) {
        return this.pool.query('SELECT * FROM event_choices WHERE Event_id = $1', [eventId]);
    }
}
