function baseAnalyze({state,tenant,query}){
  if(!tenant||!Object.prototype.hasOwnProperty.call(state,tenant))return {tenant,total:0,matched:0,duplicates:[],records:[]};
  const records=state[tenant].map(String),counts=new Map();
  for(const value of records){const key=value.toLowerCase().trim();counts.set(key,(counts.get(key)||0)+1);}
  const filtered=records.filter(v=>v.toLowerCase().includes(query.toLowerCase().trim()));
  return {tenant,total:records.length,matched:filtered.length,duplicates:[...counts].filter(([,n])=>n>1).map(([value,count])=>({value,count})),records:filtered};
}
function analyze(data) {
  const inspect = typeof module !== "undefined" ? require("./tenant_audit.js").inspect : globalThis.projectInsight;
  return {...baseAnalyze(data), engineeringAnalysis: inspect(data)};
}
function readData(){return {state:JSON.parse(localStorage.getItem("tenant-demo")||"{}"),tenant:document.getElementById("tenant").value,query:document.getElementById("advanced-value").value};}

if(typeof module!=="undefined") module.exports={analyze};
if(typeof document!=="undefined"){
  const output=document.getElementById("advanced-report");
  const status=document.getElementById("advanced-status");
  const generate=document.getElementById("advanced-run");
  const download=document.getElementById("advanced-export");
  const history = typeof globalThis.ReportHistory === "function" ? new globalThis.ReportHistory() : null;
  let report=null;
  generate.addEventListener("click",()=>{
    try{
      report=analyze(readData());
      output.textContent=JSON.stringify(report,null,2);
      if (history) {
        history.record(report);
        document.getElementById("report-changes").textContent=history.entries.length<2?"Generate another report to compare.":JSON.stringify(history.latestChanges(),null,2);
      }
      status.textContent="Report generated locally.";
      download.disabled=false;
    }catch(error){
      status.textContent=error.message;
      output.textContent="";
      report=null;
      download.disabled=true;
    }
  });
  download.addEventListener("click",()=>{
    if(!report)return;
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));
    const link=document.createElement("a");
    link.href=url;
    link.download="analysis-report.json";
    link.click();
    URL.revokeObjectURL(url);
  });
}
