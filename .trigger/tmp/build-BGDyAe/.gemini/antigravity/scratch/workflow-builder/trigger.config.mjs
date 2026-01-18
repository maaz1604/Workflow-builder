import {
  init_esm
} from "../../../../chunk-5A2LE32G.mjs";

// trigger.config.ts
init_esm();
var config = {
  // Replace with your actual project ID from Trigger.dev dashboard
  project: "proj_sqaeboqeuqyzzxghtikp",
  runtime: "node",
  logLevel: "log",
  // 5 minutes max duration for tasks
  maxDuration: 300,
  retries: {
    enabledInDev: true,
    default: {
      maxAttempts: 3,
      minTimeoutInMs: 1e3,
      maxTimeoutInMs: 1e4,
      factor: 2,
      randomize: true
    }
  },
  dirs: ["./trigger"],
  build: {}
};
var resolveEnvVars = void 0;
export {
  config,
  resolveEnvVars
};
//# sourceMappingURL=trigger.config.mjs.map
