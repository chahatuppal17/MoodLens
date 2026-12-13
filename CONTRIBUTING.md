# Contributing

1. Fork the repo and create a branch: `git checkout -b feature/short-name`
2. `npm install`, then run `npm run server` and `npm run dev` in two terminals
3. Make your change, then run `npm run build` and `npm test`
4. Commit with a clear message (`Add calendar export`, `Fix login error`) and open a pull request

Formatting is handled by Prettier (config in `.prettierrc`): run `npx prettier --write .` before committing.

Please keep components small, keep the UI accessible (labels, focus states, keyboard support), and avoid adding dependencies without a reason.
