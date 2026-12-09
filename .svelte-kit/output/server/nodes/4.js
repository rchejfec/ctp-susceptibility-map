import * as server from '../entries/pages/echarts-full/_page.server.js';

export const index = 4;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/echarts-full/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/echarts-full/+page.server.js";
export const imports = ["_app/immutable/nodes/4.CRzRqBQu.js","_app/immutable/chunks/BNfkSfs5.js","_app/immutable/chunks/B2cHuGxz.js","_app/immutable/chunks/DiUzFTXj.js","_app/immutable/chunks/DJz-wWgt.js","_app/immutable/chunks/DV_tBHdv.js","_app/immutable/chunks/CMzyQ4zk.js","_app/immutable/chunks/fByJQ8BW.js","_app/immutable/chunks/C9l6kaH1.js","_app/immutable/chunks/CFsGFeWb.js","_app/immutable/chunks/qVaEdLTn.js"];
export const stylesheets = ["_app/immutable/assets/ScatterPlot.CJ21P_Tj.css","_app/immutable/assets/MapPage.B5hNKX-L.css","_app/immutable/assets/4.B_l7VeZw.css"];
export const fonts = [];
