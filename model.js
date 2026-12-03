(function(root){
  'use strict';
  const LANES=4, BEAT=60/112, START=2.4;
  const motifs=[
    [[0,0],[1,2],[2,1],[3,3],[4,0],[4.5,1],[5,2],[6,3],[7,1]],
    [[0,3],[.5,2],[1,0],[2,1],[3,2],[3.5,3],[4,0],[5,2],[6,1],[7,3]],
    [[0,0],[.5,3],[1,1],[1.5,2],[2,0],[3,3],[4,1],[4.5,2],[5,3],[6,0],[6.5,1],[7,2]]
  ];
  const chart=[];
  for(let phrase=0;phrase<8;phrase++){
    const motif=motifs[Math.min(2,Math.floor(phrase/3))];
    motif.forEach(([beat,lane],i)=>chart.push({id:chart.length,t:+(START+(phrase*8+beat)*BEAT).toFixed(4),lane:(lane+(phrase%2===1&&phrase>=3?2:0))%LANES,phrase}));
    if(phrase>=5)chart.push({id:chart.length,t:+(START+(phrase*8+7.5)*BEAT).toFixed(4),lane:(phrase+1)%LANES,phrase});
  }
  chart.sort((a,b)=>a.t-b.t||a.lane-b.lane);
  chart.forEach((note,id)=>note.id=id);
  const END=START+64*BEAT+2;
  function judge(delta){const a=Math.abs(delta);return a<=.085?'PERFECT':a<=.17?'GREAT':a<=.28?'GOOD':null}
  function grade(accuracy){return accuracy>=.94?'S':accuracy>=.82?'A':accuracy>=.67?'B':accuracy>=.48?'C':'D'}
  function create(){return {notes:chart.map(n=>({...n,state:'pending'})),score:0,combo:0,maxCombo:0,hits:0,misses:0,quality:0}}
  function hit(state,lane,time){
    const note=state.notes.find(n=>n.lane===lane&&n.state==='pending'&&judge(time-n.t));
    if(!note)return null;
    const result=judge(time-note.t),points={PERFECT:1000,GREAT:700,GOOD:400}[result];
    note.state=result;state.combo++;state.hits++;state.quality+=points/1000;
    state.maxCombo=Math.max(state.maxCombo,state.combo);state.score+=points+Math.min(state.combo,50)*8;
    return {note,result,points};
  }
  function advance(state,time){let missed=0;for(const note of state.notes){if(note.state==='pending'&&time-note.t>.28){note.state='MISS';state.combo=0;state.misses++;missed++}}return missed}
  function summary(state){const accuracy=state.quality/state.notes.length;return {accuracy,grade:grade(accuracy),score:state.score,maxCombo:state.maxCombo,hits:state.hits,misses:state.misses}}
  const api={LANES,BEAT,START,END,chart,judge,grade,create,hit,advance,summary};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.ChoirModel=api;
})(typeof window!=='undefined'?window:globalThis);
