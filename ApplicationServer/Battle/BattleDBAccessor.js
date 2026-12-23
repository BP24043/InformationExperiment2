const mysql = require('mysql2/promise');

async function main() {
    // データベースに接続
    const connection = await mysql.createConnection({
        host: 'sql.yamazaki.se.shibaura-it.ac.jp',
        port: 13309,
        user: 'group_d',
        password: 'group_d',
        database: 'db_group_d',
    });

    // SQLを実行
    const [rows] = await connection.execute(
        'SELECT * FROM proffesor_types',
    );

    // 結果を表示
    console.log(rows);

    // 接続を終了
    await connection.end();
}