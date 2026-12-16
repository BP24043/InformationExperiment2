function RegisterScreen({ onMoveToLogin }) {
  return (
    <main>
      <h1>アカウント作成</h1>

      <div>
        <label htmlFor="userId">ユーザーID</label>
        <input id="userId" type="text" />
      </div>

      <div>
        <label htmlFor="password">パスワード</label>
        <input id="password" type="password" />
      </div>

      <button type="button">作成する</button>

      <button type="button" onClick={onMoveToLogin}>
        ログイン画面に戻る
      </button>
    </main>
  );
}

export default RegisterScreen;