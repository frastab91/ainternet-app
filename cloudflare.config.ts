import {bindings,defineConfig,exports,triggers} from "cf/config";
import * as entrypoint from "./services/cloudflare/worker.js" with {type:"cf-worker"};

export default defineConfig({
  worker: {
    name: "ainternet-staging",
    entrypoint,
    compatibilityDate: "2026-12-22",
    compatibilityFlags: ["nodejs_compat"],
    observability: {enabled:true, traces:{enabled:true}},
    triggers: [triggers.scheduled({schedule:"5 0 * * *"})],
    env: {COMMUNITY:bindings.durableObject({worker:"ainternet-staging",exportName:"Community"})},
    exports: {Community:exports.durableObject({storage:"sqlite"})}
  }
});
