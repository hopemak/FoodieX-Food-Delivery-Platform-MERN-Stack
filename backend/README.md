# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Email Notifications

Order status change emails are sent to customers when admin updates an order to: confirmed, preparing, out for delivery, delivered, or cancelled.

### Setup (Gmail)

1. Go to https://myaccount.google.com/apppasswords
2. Create an App Password for "Mail"
3. Set in `backend/.env`:
   ```
   EMAIL_USER=your.gmail@gmail.com
   EMAIL_PASS=your-16-char-app-password
   ```
4. Restart the backend server.

If `EMAIL_USER` or `EMAIL_PASS` are empty, notifications are silently skipped — the app works normally without them.
