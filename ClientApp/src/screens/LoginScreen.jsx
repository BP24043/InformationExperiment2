import { useState } from "react";

function LoginScreen({
  onLogin,
  onMoveToRegister,
  errorMessage,
}) {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    if (userId === "" || password === "") {
      return;
    }

    onLogin(userId, password);
  };

  const handleChenge = (event) => {
    setUserId(event.target.value);
  }

  return (
    <main>
      <h1>ログイン</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="userId">ユーザーID</label>
          <input
            id="userId"
            type="text"
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="password">パスワード</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        {/* エラーメッセージがある場合表示する */}
        {errorMessage && <p>{errorMessage}</p>}

        <button type="submit">ログイン</button>

        <button type="button" onClick={onMoveToRegister}>
          アカウントを作成
        </button>
      </form>
    </main>
  );
}

export default LoginScreen;