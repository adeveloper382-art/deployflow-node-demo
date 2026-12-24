# deployflow-node-demo

A BMI calculator: a dependency-free Node.js app for testing DeployFlow one-click deploys.

- `GET /` BMI calculator (metric and imperial)
- `GET /health` health check (returns HTTP 200)
- `GET /api/hello?name=you` small JSON API

```bash
npm test     # node:test suite
npm start    # http://localhost:3000 (respects PORT)
```

There is no Dockerfile on purpose: import it in DeployFlow with the **Node.js** runtime and DeployFlow builds it with a generated Dockerfile.
