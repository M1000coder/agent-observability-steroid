const fs=require('fs'),path=require('path'),assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const m=html.match(/\/\*ENGINE_START\*\/([\s\S]*?)\/\*ENGINE_END\*\//);
assert(m,'engine block found');eval(m[1].replace(/^const ([A-Z_]+)=/gm,'var $1='));
assert(!/https?:\/\/(cdn|unpkg|jsdelivr)/i.test(html),'no CDN');
assert(!/<script[^>]+src=/i.test(html),'no external scripts');
assert(/localStorage/.test(html),'uses localStorage');
assert(/aria-live/.test(html)&&/<label/.test(html),'a11y basics');
let n=0;const t=(name,fn)=>{fn();n++;console.log('ok -',name);};

const sample=generateSampleTrace(42);
t('sample trace analyzes',()=>{const a=analyzeTraces(sample);
  assert(a.count>=8);assert(a.totalDuration>0);assert(a.totalTokens>0);assert(a.totalCost>0);});
t('parse JSON array',()=>{const r=parseTraces(JSON.stringify(sample));
  assert.strictEqual(r.format,'json');assert.strictEqual(r.spans.length,sample.length);});
t('parse JSONL + OTel names',()=>{const txt=[
  JSON.stringify({spanId:'a',name:'root',start:0,durationMs:100}),
  JSON.stringify({spanId:'b',parentSpanId:'a',name:'llm',start:10,durationMs:80,model:'m1',usage:{total_tokens:500}})].join('\n');
  const r=parseTraces(txt);assert.strictEqual(r.format,'jsonl');
  assert.strictEqual(r.spans[1].parentId,'a');assert.strictEqual(r.spans[1].tokens,500);});
t('parse plain logs',()=>{const txt='2026-01-01T10:00:00 INFO tool=search duration=300\n2026-01-01T10:00:01 ERROR tool=fetch duration=2000';
  const r=parseTraces(txt);assert.strictEqual(r.format,'log');assert.strictEqual(r.spans.length,2);
  assert.strictEqual(r.spans[1].status,'error');assert.strictEqual(r.spans[0].duration,300);});
t('percentiles',()=>{const s=latencyStats([10,20,30,40,50,60,70,80,90,100]);
  assert.strictEqual(s.p50,50);assert.strictEqual(s.p95,100);assert.strictEqual(s.mean,55);});
t('tree + critical path',()=>{const spans=[normalizeSpan({id:'r',name:'root',start:0,duration:100},0),
  normalizeSpan({id:'a',parentId:'r',name:'slow',start:0,duration:90},1),
  normalizeSpan({id:'b',parentId:'r',name:'fast',start:0,duration:10},2)];
  assert.deepStrictEqual(criticalPath(spans),['r','a']);
  assert.strictEqual(flattenTree(buildTree(spans)).length,3);});
t('anomaly + error detection',()=>{const spans=Array.from({length:20},(_,i)=>
  normalizeSpan({id:'s'+i,name:'op',start:i*10,duration:100},i));
  spans.push(normalizeSpan({id:'x',name:'op',start:0,duration:5000,status:'error',error:'boom'},99));
  const a=analyzeTraces(spans);assert(a.anomalies.some(x=>x.id==='x'));assert.strictEqual(a.errors,1);});
t('grouping by model/tool',()=>{const a=analyzeTraces(sample);
  assert(a.byModel.length>=2);assert(a.byTool.length>=3);
  assert(a.byModel[0].latency.p95>=a.byModel[a.byModel.length-1].latency.p95);});
t('filter spans',()=>{const errs=filterSpans(sample,{status:'error'});
  assert(errs.every(s=>s.status==='error'));
  assert(filterSpans(sample,{text:'llm'}).length>=3);
  assert(filterSpans(sample,{minDuration:4000}).every(s=>s.duration>=4000));});
t('empty input handled',()=>{assert.strictEqual(parseTraces('').spans.length,0);
  assert.strictEqual(analyzeTraces([]).count,0);});
t('waterfall rows have offsets',()=>{const a=analyzeTraces(sample);
  assert(a.rows.every(r=>r.offsetPct>=0&&r.widthPct>0));});

console.log(`\n${n} tests passed for agent-observability-steroid`);
