const $ = id => document.getElementById(id);
const factors = ['Electricity price','Outage duration','Building loss rate','Network facilities'];
const sources = [
 ['Industrial electricity price','EIA · 2024','Scored','We averaged 12 monthly industrial prices for each state, in cents per kilowatt-hour. Each month has equal weight. Lower prices improve the score. This statewide average gives a starting point for comparing operating costs. A specific customer’s negotiated tariff may differ.','EIA Electricity Retail Sales','https://www.eia.gov/electricity/data.php'],
 ['Power reliability','EIA · 2023–24','Scored','We averaged two years of the System Average Interruption Duration Index (SAIDI), including major events. It measures annual minutes without service per customer. Fewer minutes score higher. We also kept outage frequency and figures excluding major events for comparison.','EIA Electric Power Annual, Table 11.3','https://www.eia.gov/electricity/annual/html/epa_11_03.html'],
 ['Natural hazards','FEMA · Dec 2025','Scored','We took the published building expected annual loss rate (ALR_VALB) from the National Risk Index. Using a rate lets us compare states with different amounts of building stock. Lower expected loss earns a higher score. Assessing flood or fire exposure on a parcel requires a finer geographic scale.','FEMA National Risk Index','https://www.fema.gov/about/openfema/data-sets/national-risk-index-data'],
 ['Network interconnection','PeeringDB · Snapshot date unavailable','Scored','We grouped registered interconnection facilities by state. More facilities score higher because developers may have more connection options. Counting a network once at every site would measure network presence. Neither count establishes latency, route diversity or spare capacity.','PeeringDB facility directory','https://www.peeringdb.com/'],
 ['Data center tax incentives','NCSL · 2026','Screen','We coded the National Conference of State Legislatures inventory into a yes/no field for each state. A listed incentive put a state into our comparison. This was a developer preference. Eligibility depends on local rules and the project’s investment and employment commitments. The inventory lacks an exact effective date.','NCSL state incentive inventory','https://www.ncsl.org/fiscal/subsidizing-servers-how-states-are-competing-to-attract-data-centers'],
 ['Household energy burden','DOE LEAD · 2022','County analysis','The Low-Income Energy Affordability Data tool provides county estimates by household income group. We combined spending on all home energy sources and divided by total income for households below 60% of state median income. Counties with lower ratios rank first within their state. This measure stays separate from the developer score.','DOE LEAD Tool','https://www.energy.gov/cmei/scep/slsc/lead-tool'],
 ['Industrial natural gas price','EIA · 2024','Context','On-site generation could make fuel prices relevant. We kept annual industrial gas prices in dollars per thousand cubic feet. To estimate the cost of generating electricity we would also need plant efficiency, financing and utilization. We considered a 70/30 electricity–gas split and left it out because we lacked a basis for that trade-off and the cost signals could overlap.','EIA Natural Gas Annual','https://www.eia.gov/naturalgas/annual/']
];
$('sourceRows').innerHTML = sources.map(([name,year,role,description,label,url],i) =>
  '<details '+(i===0?'open':'')+'><summary><span class="sourceName">'+name+'</span><span class="sourceYear">'+year+'</span><span class="tag">'+role+'</span></summary><p>'+year+' · '+description+'</p><a class="link" target="_blank" rel="noopener" href="'+url+'">'+label+' ↗</a></details>'
).join('');
document.querySelectorAll('[data-topic]').forEach(button => {
  button.onclick = () => {
    document.querySelectorAll('[data-topic]').forEach(item => {
      item.setAttribute('aria-pressed', item === button);
      $(item.dataset.topic).hidden = item !== button;
    });
  };
});
const navLinks = [...$('nav').querySelectorAll('a')];
function highlightSection(){
  const current = navLinks.filter(a => $(a.hash.slice(1)).getBoundingClientRect().top <= 125).pop();
  const end = window.scrollY+innerHeight >= document.documentElement.scrollHeight-4;
  navLinks.forEach(a=>a.classList.toggle('active', a===(end ? navLinks.at(-1) : current || navLinks[0])));
}
window.addEventListener('scroll',highlightSection,{passive:true});
function menu(open){
  $('nav').classList.toggle('open',open);
  $('menu').setAttribute('aria-expanded',open);
}
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu')) menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

const scored=states.filter(s=>s.eligible && s.raw.every(x=>Number.isFinite(x)&&x>=0));
const bounds=factors.map((factor,i)=>{
  const values=scored.map(s=>s.raw[i]);
  return [Math.min(...values),Math.max(...values)];
});
scored.forEach(s=>{
  s.components=s.raw.map((value,i)=>{
    const [min,max]=bounds[i];
    if(min===max) return .5;
    const fraction=(value-min)/(max-min);
    return i===3 ? fraction : 1-fraction;
  });
});
let weights=[25,25,25,25];
let ordered=[], currentState, sortColumn=0, ascending=true;
const byID=new Map(states.map(s=>[s.id,s]));
const byRank=(a,b)=>b.score-a.score||a.name.localeCompare(b.name);
function computeScores(){
  for(const s of scored){
    s.score=s.components.reduce((sum,x,i)=>sum+x*weights[i]/100,0);
  }
  ordered=[...scored].sort(byRank);
  let rank=0,previous=null;
  for(const s of ordered){
    if(previous===null||Math.abs(previous-s.score)>1e-12)rank++;
    s.rank=rank;
    previous=s.score;
  }
}
function showWeights(open){
  $('weights').hidden=!open;
  $('adjust').setAttribute('aria-expanded',open);
}
$('adjust').onclick=()=>showWeights($('weights').hidden);
$('tryWeights').onclick=()=>{
  showWeights(true);
  location.hash='rankings';
  $('rankings').scrollIntoView();
};
$('sliders').innerHTML=factors.map((name,i)=>
  '<div><label for="weight'+i+'">'+name+'<output id="value'+i+'"></output></label><input type="range" min="0" max="100" step="1" id="weight'+i+'"></div>'
).join('');
// Take a stable copy for each drag so rounding cannot permanently erase a factor.
function redistribute(index,value,start){
  const rest=100-start[index];
  const others=[0,1,2,3].filter(i=>i!==index);
  const shares=others.map(i=>(100-value)*(rest===0?1/3:start[i]/rest));
  const rounded=shares.map(Math.floor);
  const remaining=100-value-rounded.reduce((a,b)=>a+b,0);
  const priority=[0,1,2].sort((a,b)=>(shares[b]-rounded[b])-(shares[a]-rounded[a]));
  for(const i of priority.slice(0,remaining))rounded[i]++;
  weights[index]=value;
  others.forEach((i,j)=>weights[i]=rounded[j]);
  refresh();
}
factors.forEach((name,i)=>{
  const slider=$('weight'+i);
  let start;
  slider.onpointerdown=()=>{start=[...weights]};
  slider.onchange=()=>{start=null};
  slider.oninput=()=>redistribute(i,Number(slider.value),start||[...weights]);
});
$('reset').onclick=()=>{weights=[25,25,25,25];refresh()};
$('texasCase').onclick=()=>{
  weights=[40,20,20,20];
  viewTable(false);
  refresh();
  $('tryWeights').click();
};
function viewTable(show){
  $('mapMode').setAttribute('aria-pressed',!show);
  $('tableMode').setAttribute('aria-pressed',show);
  $('mapPanel').hidden=show;
  $('tablePanel').hidden=!show;
  $('hint').hidden=true;
  if(show)drawTable();
}
$('tableMode').onclick=()=>viewTable(true);
$('mapMode').onclick=()=>viewTable(false);
$('allStates').onclick=()=>{
  $('scope').value='all';$('search').value='';
  ascending=true;sortColumn=0;
  viewTable(true);$('rankings').scrollIntoView();
};
const svgNS='http://www.w3.org/2000/svg';
const labelPosition={AK:[119,514],HI:[286,557],CA:[74,267],ID:[184,156],NV:[132,243],NY:[838,157],TX:[464,469],FL:[784,536],LA:[564,474],MI:[688,190],MN:[518,143],WI:[604,180],IL:[613,269],MO:[554,317],KY:[698,319],AL:[667,427],WV:[763,277],NC:[809,342],OK:[481,386],VA:[805,299],TN:[666,364],WA:[125,61],MD:[828,253],NJ:[854,228],MA:[891,165],PA:[803,222],OR:[93,130],AR:[564,396],SC:[769,388],GA:[734,426],VT:[870,135],ME:[925,99]};
const tiny=new Set(['RI','DE','CT','NJ','MD','MA','NH','VT','HI']);
function svgNode(type,attrs){
  const node=document.createElementNS(svgNS,type);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
  return node;
}
const statePaths=new Map(), labels=new Map();
function showHint(s,x,y){
  const hint=$('hint');
  hint.textContent=s.name+(s.rank?' · #'+s.rank+' · '+s.score.toFixed(4):' · No listed incentive');
  hint.hidden=false;
  hint.style.left=Math.max(6,Math.min(innerWidth-hint.offsetWidth-8,x+12))+'px';
  hint.style.top=Math.max(6,y-hint.offsetHeight-10)+'px';
}
for(const s of states){
  const shape=svgNode('path',{d:s.path,tabindex:0,role:'button','data-state':s.id,'fill-rule':'evenodd'});
  statePaths.set(s.id,shape);
  $('map').append(shape);
  shape.onpointermove=e=>{if(e.pointerType!=='touch')showHint(s,e.clientX,e.clientY)};
  shape.onfocus=()=>{
    const box=shape.getBoundingClientRect();
    showHint(s,box.x+box.width/2,box.y+box.height/2);
  };
  shape.onpointerleave=shape.onblur=()=>{$('hint').hidden=true};
  shape.onclick=()=>openState(s);
  shape.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();openState(s)}
  };
}
for(const s of states){
  if(tiny.has(s.id))continue;
  const [x,y]=labelPosition[s.id]||s.center;
  const label=svgNode('text',{x,y,'text-anchor':'middle','dominant-baseline':'central','aria-hidden':'true'});
  label.textContent=s.id;
  labels.set(s.id,label);
  $('map').append(label);
}
function paintMap(){
  const low=ordered.at(-1).score, high=ordered[0].score;
  for(const s of states){
    const intensity=s.rank?(s.score-low)/(high-low||1):0;
    const rgb=[190,220,247].map((c,i)=>Math.round(c+([16,61,116][i]-c)*intensity));
    const path=statePaths.get(s.id);
    path.setAttribute('fill',!s.rank?'#e1e6ea':s.rank===1?'#ff783b':'rgb('+rgb.join(',')+')');
    path.setAttribute('aria-label',s.name+(s.rank?', rank '+s.rank+', score '+s.score.toFixed(4):', no incentive listed'));
    labels.get(s.id)?.setAttribute('fill',s.rank!==1&&intensity>.47?'white':'#18344e');
  }
}
function renderLeaders(){
  $('leaders').innerHTML=ordered.slice(0,5).map(s=>
    '<button class="leader" data-open="'+s.id+'"><span class="index">'+String(s.rank).padStart(2,'0')+'</span><span>'+s.name+'</span><span class="value">'+s.score.toFixed(4)+'</span><svg class="icon"><use href="#chev"/></svg><span class="track"><i style="width:'+s.score*100+'%"></i></span></button>'
  ).join('');
  $('leaders').querySelectorAll('button').forEach(btn=>{
    const path=statePaths.get(btn.dataset.open);
    btn.onpointerenter=()=>path.classList.add('hot');
    btn.onpointerleave=()=>path.classList.remove('hot');
  });
}
const colNames=['Rank','State','Score','Price ¢/kWh','Outage min','Loss rate','Facilities'];
$('columns').innerHTML=colNames.map((name,i)=>'<th><button data-col="'+i+'">'+name+'</button></th>').join('');
$('columns').onclick=e=>{
  const head=e.target.closest('button');
  if(!head)return;
  const i=Number(head.dataset.col);
  ascending=sortColumn===i?!ascending:![2,6].includes(i);
  sortColumn=i;drawTable();
};
function sortValue(s){return [s.rank,s.name,s.score,...s.raw][sortColumn]}
function drawTable(){
  $('columns').querySelectorAll('button').forEach((button,i)=>{
    button.textContent=colNames[i]+(sortColumn===i?(ascending?' ↑':' ↓'):'');
    button.parentElement.setAttribute('aria-sort',sortColumn!==i?'none':ascending?'ascending':'descending');
  });
  const query=$('search').value.toLowerCase().trim();
  const scope=$('scope').value;
  const filtered=states.filter(s=>(s.name.toLowerCase().includes(query)||s.id.toLowerCase()===query)
    && (scope==='all'||(scope==='scored')===!!s.rank));
  filtered.sort((a,b)=>{
    const x=sortValue(a),y=sortValue(b);
    if(x==null||y==null)return Number(x==null)-Number(y==null);
    return (ascending?1:-1)*(typeof x==='string'?x.localeCompare(y):x-y);
  });
  $('count').textContent=filtered.length+' of 50 states';
  $('results').innerHTML=filtered.map(s=>'<tr><td>'+(s.rank||'—')+'</td><td><button class="stateLink" data-open="'+s.id+'">'+s.name+'</button></td><td>'+(s.rank?s.score.toFixed(6):'Unscored')+'</td><td>'+s.raw[0].toFixed(2)+'</td><td>'+s.raw[1].toFixed(2)+'</td><td>'+(100*s.raw[2]).toFixed(4)+'%</td><td>'+s.raw[3]+'</td></tr>').join('')||'<tr><td colspan="7">No matching states. Try another name or status.</td></tr>';
  $('results').closest('.scroll').scrollTop=0;
}
$('search').oninput=drawTable;
$('scope').onchange=drawTable;
function refresh(){
  computeScores();
  weights.forEach((w,i)=>{
    $('weight'+i).value=w;
    $('weight'+i).setAttribute('aria-valuetext',w+' percent');
    $('value'+i).textContent=w+'%';
  });
  const custom=weights.some(w=>w!==25);
  $('summary').textContent=custom?'Custom weights · '+weights.map(w=>w+'%').join(' / ')+' · 38 scored states':'38 states scored · 12 without a listed tax incentive';
  const winners=ordered.filter(s=>s.rank===1);
  $('scenario').textContent=(custom?'Scenario':'Baseline')+' leader'+(winners.length>1?'s':'')+' · '+winners.map(s=>s.name).join(', ')+' ('+ordered[0].score.toFixed(4)+'). New York ranks #'+byID.get('NY').rank+' of 38.';
  paintMap();
  renderLeaders();
  if(!$('tablePanel').hidden)drawTable();
}
function openState(s){
  currentState=s;
  $('hint').hidden=true;
  $('stateName').textContent=s.name;
  $('detailSummary').textContent=s.rank?'Rank '+s.rank+' of 38 · Score '+s.score.toFixed(6)+' · Equal-weight rank '+s.originalRank:'Unscored because the team’s inventory lists no tax incentive. We retained the raw measures for comparison.';
  const metrics=[s.raw[0].toFixed(2)+' ¢/kWh',s.raw[1].toFixed(2)+' min',(s.raw[2]*100).toFixed(4)+'%',s.raw[3]];
  $('detailGrid').innerHTML=factors.map((label,i)=>
    '<div class="metric">'+label+'<strong>'+metrics[i]+'</strong><span>'+(s.rank?s.components[i].toFixed(3)+' × '+weights[i]+'% = '+(s.components[i]*weights[i]/100).toFixed(4):'Outside scoring pool')+'</span></div>'
  ).join('');
  const missing=s.counties.filter(row=>!row[1]).length;
  $('countyIntro').textContent='2022 · '+s.counties.length+' counties or equivalents. Share of income spent on home energy for households below 60% of state median income. Lower burden ranks first.'+(missing?' One county has incomplete income groups and is unranked.':'');
  $('countySearch').value='';
  drawCounties();
  $('detail').showModal();
  $('detail').scrollTop=0;
}
function drawCounties(){
  const query=$('countySearch').value.toLowerCase().trim();
  const matches=currentState.counties.filter(([name,,,,fips])=>name.toLowerCase().includes(query)||fips.startsWith(query));
  $('counties').innerHTML=matches.map(([name,rank,burden,households])=>
    '<tr><td>'+(rank||'—')+'</td><td>'+name+'</td><td>'+(rank?households.toLocaleString('en-US'):'—')+'</td><td>'+(rank?burden.toFixed(2)+'%':'Incomplete')+'</td></tr>'
  ).join('')||'<tr><td colspan="4">No matching counties.</td></tr>';
  $('counties').closest('.scroll').scrollTop=0;
}
$('countySearch').oninput=drawCounties;
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-open]');
  if(button)openState(byID.get(button.dataset.open));
});
$('close').onclick=()=>$('detail').close();
$('detail').onclick=e=>{if(e.target===$('detail'))$('detail').close()};
$('detail').onclose=()=>{$('hint').hidden=true};
$('download').onclick=()=>{
  const columns=['State','Code','Listed incentive','Rank','Score','Equal weight rank','Equal weight score','Industrial cents per kWh','SAIDI minutes','Building loss rate (fraction)','Facilities','Industrial gas USD per Mcf',...factors.map(f=>f+' weight (%)')];
  const data=[...ordered,...states.filter(s=>!s.rank)].map(s=>[s.name,s.id,s.eligible,s.rank,s.score,s.originalRank,s.baseline,...s.raw,s.gas,...weights]);
  const csv=[columns,...data].map(row=>row.join(',')).join('\r\n');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  link.download='state-rankings-'+weights.join('-')+'.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1500);
};
refresh();
highlightSection();
