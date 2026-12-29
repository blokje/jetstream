// Staffing, outsourcing, salary indexation and severance.
// Monthly salaries in thousands of euros. One cohort per hiring week and role.
const roles=[
 ["Piloten",9.6],["Cabinepersoneel",3.6],["Grondpersoneel",3.3],
 ["Catering",3.1],["Klantenservice",3.4],["Technici",5.2]
];
function initTeam(){
 if(s.team)return;
 s.team=roles.map(()=>({external:true,groups:[]}));
 s.index=1;
 s.inflation=annualRate();
 s.econ.cost=100;
 s.econ.history.forEach(h=>h[1]=100);
 s.severance=0;
}
function annualRate(){
 return Math.round(clamp(2.4+[0,1.8,1,-.8][s.econ.phase]+1.2*Math.sin(s.world+s.week),1,6)*10)/10;
}
function indexCosts(){
 s.index*=1+s.inflation/100;
 s.econ.cost=100*s.index;
 note("Lonen en kosten +"+s.inflation+"%");
 s.inflation=annualRate();
}
function required(r){
 let h=hours(r),seats=planes[r.type][1],legs=2*r.freq;
 return [Math.ceil(h/12),Math.ceil(h*Math.ceil(seats/50)/23),
 Math.ceil(legs*(seats/160+1)/6),Math.ceil(legs*seats/1050),
 Math.ceil(legs*seats/1200),Math.ceil(h/21)];
}
function wage(i){return roles[i][1]*s.index}
function staffing(draftRoute){
 let need=roles.map(()=>0);
 function add(r){let n=required(r);for(let i=0;i<n.length;i++)need[i]+=n[i]}
 for(let r of s.routes)if(r.i!==draftRoute?.i)add(r);
 if(draftRoute)add(draftRoute);
 let payroll=0,outsourced=0,gap=0,experience=0,external=0,people=0,idle=0;
 let teams=s.team.map(({groups,external:allowed},i)=>{
   let count=0,xp=0;
   for(let g of groups){
     count+=g.n;
     xp+=g.n*(1-Math.exp(-(s.week-g.start)/70));
   }
   let used=Math.min(need[i],count),missing=need[i]-used,flex=allowed?missing:0;
   let rate=wage(i)*12/52,own=count*rate,contract=flex*rate*1.42;
   let skill=count?xp/count:0;
   payroll+=own;outsourced+=contract;gap+=missing-flex;idle+=count-used;
   people+=need[i];external+=flex;experience+=skill*used;
   return {count,need:need[i],missing,flex,own,contract,skill,rate,allocation:(own+contract)/need[i]};
 });
 experience/=people;
 let errors=.044-.029*experience+.012*external/people;
 return {teams,payroll,outsourced,gap,external,idle,experience,errors,total:payroll+outsourced};
}
function recruit(i,n){
 if(!Number.isInteger(n)||n<=0||n>staffing().teams[i].missing)return;
 let groups=s.team[i].groups,last=groups.at(-1);
 if(last?.start===s.week)last.n+=n;
 else groups.push({start:s.week,n});
 note(roles[i][0]+" · "+n+" aangenomen");
}
function severance(i,j,n){
 let g=s.team[i].groups[j];
 if(!g||!Number.isInteger(n)||n<1||n>g.n)return Infinity;
 return wage(i)*3*n*(s.week-g.start)/52;
}
function dismiss(i,j,n){
 let fee=severance(i,j,n);
 if(!Number.isFinite(fee)||fee>Math.max(0,s.cash))return false;
 s.cash-=fee;s.severance+=fee;
 let groups=s.team[i].groups;
 groups[j].n-=n;
 if(!groups[j].n)groups.splice(j,1);
 note(roles[i][0]+" · "+n+" ontslagen voor € "+Math.round(fee*1000));
 return true;
}
