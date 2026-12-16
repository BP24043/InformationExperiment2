# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## 1216変更点_澤田

画面レイアウトを作成するにあたって以下の変更を画面に加えた

- [技選択画面（新規）: 教授を選んだあとに3つ選んで育成を始める画面。専用技は、選んだ教授のときだけ出ます。]
- [技の変更: 育成完了画面の「入れ替え」を外した。]
- [教授の登録上限: なくした。対戦の教授選択はスクロールで何人でも並ぶ。]
- [あいことば・称号: 画面とデータの両方から外しました。]
- [「技選択画面」を足した]
