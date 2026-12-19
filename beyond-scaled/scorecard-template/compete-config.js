  /* ============================ CONFIG ============================
     Results are not sent from this page: athletes screenshot the score card and upload it,
     with their videos, to the test session in CoachRx. Scores are saved on their phone
     (browser storage), so the re-test can show the original test on the chart.
     baselineFormUrl / retestFormUrl  Optional GHL form, if you ever want scores in GHL too
                                      (then set noForm to false).
     Links can pre-fill the page: ?name=Sam&mode=retest&d1=3,4,2,5,3,4,2,5,3
     (d1 = original levels in test order)
     ================================================================ */
  var PILLARS = {
    engine:    { name:'Engine',      color:'#4F8FE0', focus:'Make engine your focus: go after every conditioning piece at a pace you can hold to the end, and top up with one or two steady aerobic sessions a week (20–40 minutes, easy enough to talk).' },
    strength:  { name:'Strength',    color:'#E8692C', focus:'Make strength your biggest focus: get all your strength work done every session as your main priority, and don\'t let it be the part you skip when time is short.' },
    gymnastics:{ name:'Gymnastics',  color:'#D94A78', focus:'Prioritise gymnastics: do your gymnastics work fresh, before you\'re tired, and practise it little and often so the skill holds up under fatigue.' },
    mixed:     { name:'Mixed modal', color:'#3F9A68', focus:'Make linking movements your focus: in mixed workouts, break sets early and keep moving instead of stopping for long rests, and get quick at moving between stations.' }
  };
  // GHL "Compete Scorecard" form link. Empty = no saving (screenshot + CoachRx only).   [GHL FORM]
  var FORM = 'https://api.leadconnectorhq.com/widget/form/sfzHsT4TKR2OyQ0gABiT';
  var CONFIG = {
    baselineFormUrl: FORM,
    retestFormUrl:   FORM,
    noForm: !FORM,
    askEmail: !!FORM,
    // PDF read-out: objective only (levels, gaps, next targets). No training or programming advice (Josh, 6 Dec 2026).
    pdfNotes: function(p, before){
      var sc=TESTS.filter(function(t){return t.weight});
      var by={}; sc.forEach(function(t){(by[t.pillar]=by[t.pillar]||[]).push(t)});
      var ps=Object.keys(by).map(function(k){var a=by[k];return {k:k,v:a.reduce(function(s,t){return s+p[t.id]},0)/a.length,tests:a,info:PILLARS[k]}}).sort(function(a,b){return b.v-a.v});
      var ts=sc.slice().sort(function(a,b){return p[b.id]-p[a.id]});
      function lv(t){return '<b>'+esc(t.row||t.name)+'</b>: level '+p[t.id]+' ('+esc(levelsOf(t)[p[t.id]])+')'}
      function avg(x){return (Math.round(x.v*10)/10)}
      var top=ps[0], low=ps[ps.length-1];
      var s=['Strongest area: <b>'+top.info.name+'</b> (average level '+avg(top)+')'].concat(ts.slice(0,2).map(lv));
      var g=['Lowest area: <b>'+low.info.name+'</b> (average level '+avg(low)+')'].concat(ts.slice(-2).reverse().map(lv));
      if(before){var d=sc.map(function(t){return {t:t,d:p[t.id]-(before[t.id]||0)}}).sort(function(a,b){return b.d-a.d});
        if(d[0].d>0) s.push('Most improved: <b>'+esc(d[0].t.row||d[0].t.name)+'</b>, up '+d[0].d+' level'+(d[0].d===1?'':'s'));
        var w=d[d.length-1]; if(w.d<=0) g.push('<b>'+esc(w.t.row||w.t.name)+'</b> '+(w.d===0?'has not moved':'down '+(-w.d)+' level'+(w.d===-1?'':'s'))+' since the original test');}
      var f=ts.slice().reverse().slice(0,3).map(function(t){var l=p[t.id];return l>=MAXL?'<b>'+esc(t.row||t.name)+'</b>: top level, hold it':'<b>'+esc(t.row||t.name)+'</b>: next level is '+esc(levelsOf(t)[l+1])});
      f.unshift('The biggest points are in <b>'+low.info.name.toLowerCase()+'</b>.');
      return [{title:'Strengths',color:'#3F9A68',items:s},{title:'Biggest gaps',color:'#D94A78',items:g},{title:'Focus areas',color:'#E8692C',items:f}];
    },
    breakdown: true,
    compact: true,
    derive: [{ to:'rtotal', from:['r250','r500','r1000'], add:360 }],
    pdf: true,
    install: { name:'Compete Scorecard', shortName:'Compete', bg:'#0E1114', accent:'#E8692C', iconText:'CP' },
    extraParams: function(p, retest){ return { compete_division: state.div==='w'?'Women':'Men', compete_test: retest?'Re-test':'Original test',
      // Original levels go in compete_levels (used for the re-test link); re-test levels in their own field so they don't overwrite them.
      [retest?'compete_retest_levels':'compete_levels']: TESTS.map(function(t){return p[t.id]}).join(',') }; },
    results: true,
    keys: { name:'first_name', email:'email', baseline:'compete_original_score', retest:'compete_retest_score', beat:null, detail:'compete_scorecard_detail' },
    whatsapp: '',
    storageKey: 'compete',
    divisions: [{id:'m',name:'Men'},{id:'w',name:'Women'}],
    text: {
      baselineMode:'Original test', retestMode:'Re-test', baselineShort:'Original', retestShort:'Re-test',
      baselineTitle:'Your <span class="blue">test</span> scorecard', retestTitle:'Your <span class="blue">re-test</span>',
      baselineLede:"Seven tests across engine, strength, gymnastics and mixed modal. Type each result and your level is picked for you, then you get your score out of 42 and where to focus.",
      retestLede:"Same tests, same standards. Type what you hit this time and see it on the chart against your original test.",
      prevHelp:'Type your re-test result and the level in orange is picked for you. Your original level is in blue underneath: it fills in by itself if you did the original test on this phone.',
      baselineTotalLabel:"Don't know your original levels? Type your original total instead",
      pdfGuide:[
        ['How to read this sheet',["Each test is scored 0 to 6. Your score is out of 42.","The three row splits are shown for detail. Only the row total counts in your score.","On the chart, the further out each point, the higher the level. A lopsided shape shows your strong and weak areas at a glance.","On a re-test, the dashed shape is your original test, so you can see exactly what moved."]],
        ['Why we test',["It gives you and your coach one clear starting point across engine, strength, gymnastics and mixed modal.","Re-testing on the same standards shows real change, not just how sessions felt.","Keep this page. Bring it to coach check-ins and compare it with your re-test."]]
      ],
      pdfKicker:'The Compete Programme', pdfFoot:'CrossFit Cottam', testsLabel:'The tests', testsHeading:'Type your result', notCounted:'Shown, not scored',
      screenshot:'Screenshot this card and the read-out below, then upload them to CoachRx.',
      doneHint:'Done. Screenshot your score card and read-out, then upload them to CoachRx with your test videos.',
      openLabel:'Save to my coach', updateLabel:'Update the form with my scores',
      readyHint:'Ready. Tap Save to my coach and press Submit on the form. Then screenshot your score card for CoachRx.',
      sendSteps:(FORM?[['Save to your coach.','Tap Save to my coach, then press Submit on the form that opens. Your scores go straight to your coach.']]:[]).concat([
        ['Screenshot your score card.','It has your score, the chart and your read-out.'],
        ['Upload it to CoachRx.','Add the screenshot and all your test videos to the test session in CoachRx.'],
        ['Keep this page.','Your scores stay saved on this phone, so your re-test shows this one on the chart.']
      ])
    },
    protocol: [
      'Test fresh, after a proper warm-up, on the days set out in CoachRx.',
      'Film every test with your whole body in shot, so your coach can check the standards.',
      'Type your result in the box (a time like 7:12, rounds + reps like 8 + 12, kg or reps) and your level is picked for you.',
      'For chest to bar and toes to bar, tap the version you did first.',
      'You can still tap a level yourself to change it.',
      'At the end, screenshot your score card and upload it to CoachRx with your videos.'
    ],
    gap: null,
    next: null,
    // Read-out: strengths, biggest gaps and where to focus, worked out on the phone from the scores (no AI service).  [CHECK wording]
    feedback: function(p, before){
      var by={}; TESTS.forEach(function(t){(by[t.pillar]=by[t.pillar]||[]).push(t)});
      var ps=Object.keys(by).map(function(k){var a=by[k],v=a.reduce(function(s,t){return s+p[t.id]},0)/a.length;return {k:k,v:v,info:PILLARS[k]}}).sort(function(a,b){return b.v-a.v});
      var ts=TESTS.slice().sort(function(a,b){return p[b.id]-p[a.id]});
      var top=ps[0], low=ps[ps.length-1], best=ts[0], worst=ts[ts.length-1];
      function lv(t){return '<b>'+t.name+'</b>: level '+p[t.id]+' ('+levelsOf(t)[p[t.id]]+')'}
      var even = top.v-low.v<1;
      var s=[even?"You're well balanced: no pillar is more than a level behind the others.":'<b>'+top.info.name+'</b> is your strongest pillar. Keep it ticking over, it will carry you in the workouts that test it.', lv(best)+'. Your best test.'];
      var g=['<b>'+low.info.name+'</b> is your biggest gap'+(even?', but only just.':'. This is where the most points are waiting.'), lv(worst)+'. Your lowest test.'];
      if(before){var d=TESTS.map(function(t){return {t:t,d:p[t.id]-(before[t.id]||0)}}).sort(function(a,b){return b.d-a.d});
        if(d[0].d>0) s.push('<b>'+d[0].t.name+'</b> moved up '+d[0].d+' level'+(d[0].d===1?'':'s')+' since your original test.');
        var w=d[d.length-1]; if(w.d<=0) g.push('<b>'+w.t.name+'</b> '+(w.d===0?"hasn't moved":'dropped '+(-w.d)+' level'+(w.d===-1?'':'s'))+' since your original test.');}
      var f=[low.info.focus];
      if(ps.length>2&&ps[ps.length-2].v-low.v<0.5) f.push(ps[ps.length-2].info.focus);
      return [
        {label:'Strengths', title:'What you do well', color:'#3F9A68', pills:[top.info], items:s},
        {label:'Biggest gaps', title:'Where the points are', color:'#D94A78', pills:[low.info], items:g},
        {label:'Opportunities', title:'Where to focus over the coming weeks', color:'#E8692C', items:f}
      ];
    }
  };
  // Men's bands in levels; women's in levelsBy.w. Burpee bands are Josh's (9:00–9:30 confirmed as level 3).
  // All bands agreed with Josh on 6 Dec 2026. Row splits are shown but not scored (weight 0); the row total counts.
  // Previously: Women's bands scale each test by how CrossFit
  // scales the standards, not one flat %: loads x0.70 (e.g. DT 70/47.5 kg), times +12% row / +8% burpees,
  // max reps x0.80 (C2B) and x0.85 (T2B), 25.1 about one round fewer (women use lighter DBs).
  var TESTS = [
    { id:'r250', pillar:'engine', name:'Row: 250 m', row:'Row 250 m', short:'250 m', weight:0, unit:'Time, e.g. 0:52',
      how:'Part 1 of the row: 250 m, all out. Target: under 1:00. Then 3:00 rest. Shown on your results; the row total is what counts in your score.',
      auto:{type:'time',lower:true,cuts:{m:[60,57,54,51,48,45],w:[67,64,60,57,54,50]}},
      levels:['Over 1:00','0:57–1:00','0:54–0:57','0:51–0:54','0:48–0:51','0:45–0:48','Under 0:45'],
      levelsBy:{ w:['Over 1:07','1:04–1:07','1:00–1:04','0:57–1:00','0:54–0:57','0:50–0:54','Under 0:50'] } },
    { id:'r500', pillar:'engine', name:'Row: 500 m', row:'Row 500 m', short:'500 m', weight:0, unit:'Time, e.g. 1:45',
      how:'Part 2: 500 m. Target: under 2:00. Then 3:00 rest.',
      auto:{type:'time',lower:true,cuts:{m:[120,114,108,103,98,93],w:[134,128,121,115,110,104]}},
      levels:['Over 2:00','1:54–2:00','1:48–1:54','1:43–1:48','1:38–1:43','1:33–1:38','Under 1:33'],
      levelsBy:{ w:['Over 2:14','2:08–2:14','2:01–2:08','1:55–2:01','1:50–1:55','1:44–1:50','Under 1:44'] } },
    { id:'r1000', pillar:'engine', name:'Row: 1000 m', row:'Row 1000 m', short:'1000 m', weight:0, unit:'Time, e.g. 3:38',
      how:'Part 3: 1000 m. Target: under 4:00.',
      auto:{type:'time',lower:true,cuts:{m:[240,230,220,210,202,195],w:[269,258,246,235,226,218]}},
      levels:['Over 4:00','3:50–4:00','3:40–3:50','3:30–3:40','3:22–3:30','3:15–3:22','Under 3:15'],
      levelsBy:{ w:['Over 4:29','4:18–4:29','4:06–4:18','3:55–4:06','3:46–3:55','3:38–3:46','Under 3:38'] } },
    { id:'rtotal', pillar:'engine', name:'Row: total time with rests', row:'Row total', short:'Row total', weight:1, unit:'Total time, e.g. 12:10',
      how:'From the start of the 250 m to the end of the 1000 m, including both 3:00 rests. This is the row score that counts. It fills in from your three times plus 6:00; change it if your clock says different.',
      auto:{type:'time',lower:true,cuts:{m:[780,761,742,724,708,693],w:[830,810,787,767,750,732]}},
      levels:['Over 13:00','12:41–13:00','12:22–12:41','12:04–12:22','11:48–12:04','11:33–11:48','Under 11:33'],
      levelsBy:{ w:['Over 13:50','13:30–13:50','13:07–13:30','12:47–13:07','12:30–12:47','12:12–12:30','Under 12:12'] } },
    { id:'amrap', pillar:'mixed', name:'25.1: AMRAP 15', row:'25.1 AMRAP', short:'25.1', weight:1, unit:'Total reps, e.g. 126',
      how:'AMRAP 15: 1 dual dumbbell thruster, 3 single dumbbell hang clean and jerks, 15 m walking lunge (7.5 m out and back, each 7.5 m = 1 rep). Add 1 thruster and 3 clean and jerks every round. Rx 22.5/15 kg, Scaled 17.5/12.5 kg. Score is total reps.',
      auto:{type:'num',cuts:{m:[48,70,96,126,160,198],w:[48,70,96,126,160,198]}},
      levels:['Under 48 reps (under 4 rounds)','48–69 reps (round 4 done)','70–95 reps (round 5 done)','96–125 reps (round 6 done)','126–159 reps (round 7 done)','160–197 reps (round 8 done)','198+ reps (round 9 done)'] },
    { id:'dt', pillar:'strength', name:'DT for max load', row:'DT max load', short:'DT', weight:1, unit:'kg',
      how:'Heaviest bar you complete one round of DT with: 12 deadlifts, 9 hang power cleans, 6 push jerks.',
      auto:{type:'num',cuts:{m:[40,50,60,70,80,90],w:[27.5,35,42.5,50,55,62.5]}},
      levels:['Under 40 kg','40–47.5 kg','50–57.5 kg','60–67.5 kg','70–77.5 kg','80–87.5 kg','90 kg+'],
      levelsBy:{ w:['Under 27.5 kg','27.5–32.5 kg','35–40 kg','42.5–47.5 kg','50–52.5 kg','55–60 kg','62.5 kg+'] } },
    { id:'c2b', pillar:'gymnastics', name:'Chest to bar: max reps', row:'Chest to bar', short:'C2B', weight:1, unit:'Reps',
      how:'Intermediate: pull-ups for 3:00. Rx: chest to bar for 3:00. Elite: chest to bar for 5:00.',
      auto:{type:'num',variants:[{id:'int',label:'Intermediate: pull-ups 3:00',base:0,cuts:{m:[20,35],w:[16,28]}},{id:'rx',label:'Rx: C2B 3:00',base:3,cuts:{m:[35,50],w:[28,40]}},{id:'elite',label:'Elite: C2B 5:00',base:5,cuts:{m:[85],w:[68]}}]},
      levels:['Intermediate: under 20 pull-ups','Intermediate: 20–34 pull-ups','Intermediate: 35+ pull-ups','Rx: under 35 C2B','Rx: 35–49 C2B','Rx: 50+ C2B','Elite: 85+ C2B in 5:00'],
      levelsBy:{ w:['Intermediate: under 16 pull-ups','Intermediate: 16–27 pull-ups','Intermediate: 28+ pull-ups','Rx: under 28 C2B','Rx: 28–39 C2B','Rx: 40+ C2B','Elite: 68+ C2B in 5:00'] } },
    { id:'t2b', pillar:'gymnastics', name:'Toes to bar: one unbroken set', row:'Toes to bar', short:'T2B', weight:1, unit:'Reps',
      how:'Max reps in a single unbroken set. Scaled: half toes to bar (feet to bar height, not touching).',
      auto:{type:'num',variants:[{id:'half',label:'Half T2B',base:0,cuts:{m:[5,15],w:[4,13]}},{id:'full',label:'Full T2B',base:2,cuts:{m:[1,12,25,40],w:[1,10,21,34]}}]},
      levels:['Under 5 half T2B','5–14 half T2B','15+ half T2B','1–11 T2B','12–24 T2B','25–39 T2B','40+ T2B'],
      levelsBy:{ w:['Under 4 half T2B','4–12 half T2B','13+ half T2B','1–9 T2B','10–20 T2B','21–33 T2B','34+ T2B'] } },
    { id:'du', pillar:'gymnastics', name:'Double unders: 5 unbroken sets', row:'Double unders', short:'DU', weight:1, unit:'Total reps, e.g. 180',
      how:'5 sets of max unbroken double unders, 1:00 rest between sets. Note each set, then add them up. Score is the total of all 5 sets.',
      auto:{type:'num',cuts:{m:[1,25,75,150,250,400],w:[1,25,75,150,250,400]}},
      levels:['No linked double unders','1–24 reps','25–74 reps','75–149 reps','150–249 reps','250–399 reps','400+ reps'] },
    { id:'burpee', pillar:'engine', name:'Burpee test: for time', row:'Burpee test', short:'Burpees', weight:1, unit:'Time, e.g. 8:45',
      how:'50 burpees to target, rest 3:00, then 50 bar-facing burpees. Score is your total time.',
      auto:{type:'time',lower:true,cuts:{m:[660,600,570,510,480,440],w:[710,650,615,550,520,475]}},
      levels:['Over 11:00','10:00–11:00','9:30–10:00','8:30–9:30','8:00–8:30','7:20–8:00','Under 7:20'],
      levelsBy:{ w:['Over 11:50','10:50–11:50','10:15–10:50','9:10–10:15','8:40–9:10','7:55–8:40','Under 7:55'] } }
  ];
