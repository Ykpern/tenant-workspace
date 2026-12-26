// Scoped duplicate inventory and query audit without cross-tenant data.
(function () {
"use strict";
function inspect({state,tenant,query}) {
  if(!Object.prototype.hasOwnProperty.call(state,tenant)) return {count:0,matches:[],duplicates:[]};
  const items=state[tenant];
  if(!Array.isArray(items)) throw Error("Invalid workspace");
  const normalized=new Map();
  for (const item of items) {
    const key=String(item).trim().toLowerCase();
    normalized.set(key,(normalized.get(key)||0)+1);
  }
  return {count:items.length,matches:items.filter(x=>String(x).toLowerCase().includes(String(query).toLowerCase())),
    duplicates:[...normalized].filter(([,n])=>n>1).map(([value,count])=>({value,count}))};
}
if (typeof module !== "undefined") module.exports = { inspect };
else globalThis.projectInsight = inspect;
})();
