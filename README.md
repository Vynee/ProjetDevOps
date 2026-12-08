# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Jenkins CI

The root `Jenkinsfile` runs automatically for discovered branches and pull requests. It polls the repository every five minutes, builds and lints the Docker image in parallel with Node.js 20 and 22, then starts the Node.js 22 image and runs `scripts/smoke_test.sh`. Build logs, smoke-test reports, and a pipeline summary are archived in Jenkins.

### One-time Jenkins setup

1. Create a **Multibranch Pipeline** job for `https://github.com/Vynee/ProjetDevOps`.
2. Configure its GitHub branch source to discover the branches and pull requests you want built. Add repository credentials in Jenkins if the repository is private.
3. Configure periodic multibranch scanning (for example, every five minutes) so Jenkins discovers new branches and pull requests. Existing branch jobs poll their SCM every five minutes as declared in the `Jenkinsfile`.
4. Ensure the Jenkins agent has Git, Docker access, and Bash (Git Bash on Windows). The agent must be able to build and run Docker images.

There are no manual approval or input steps in the pipeline. The Jenkins job and repository access must be configured once; after that, changes to discovered branches and pull requests trigger builds automatically.
