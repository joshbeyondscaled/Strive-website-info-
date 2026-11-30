  /* ============================ CONFIG ============================
     Results are not sent from this page: athletes screenshot the score card and upload it,
     with their videos, to the test session in CoachRx. Scores are saved on their phone
     (browser storage), so the re-test can show the original test on the chart.
     baselineFormUrl / retestFormUrl  Optional GHL form, if you ever want scores in GHL too
                                      (then set noForm to false).
     Links can pre-fill the page: ?name=Sam&mode=retest&d1=3,4,2,5,3,4
     (d1 = original levels in test order)
     ================================================================ */
  var PILLARS = {
    engine:    { name:'Engine',      color:'#4F8FE0', focus:'Add one extra aerobic piece a week (20–30 minutes steady on the rower or bike) and push the pace on burpees and the rower in metcons.' },
    strength:  { name:'Strength',    color:'#E8692C', focus:'Treat the strength block as non-negotiable: clean and jerk in Session 1, snatch in Session 2. Log your DT load and add 2.5 kg when every rep is clean.' },
    gymnastics:{ name:'Gymnastics',  color:'#D94A78', focus:'Use the gymnastics slot in both sessions: chest to bar and bar muscle ups in Session 1, toes to bar and finals skills in Session 2. Add 2–3 short EMOMs of your weakest movement each week.' },
    mixed:     { name:'Mixed modal', color:'#3F9A68', focus:'Your pieces need linking together. Prioritise the metcons, especially dumbbell work and barbell cycling, and keep moving when it gets uncomfortable (weeks 7–11 build this).' }
  };
  // GHL "Compete Scorecard" form link. Empty = no saving (screenshot + CoachRx only).   [GHL FORM]
  var FORM = 'https://api.leadconnectorhq.com/widget/form/sfzHsT4TKR2OyQ0gABiT';
  var CONFIG = {
    baselineFormUrl: FORM,
    retestFormUrl:   FORM,
    noForm: !FORM,
    askEmail: !!FORM,
    breakdown: true,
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
      baselineLede:"Six tests across engine, strength, gymnastics and mixed modal. Log your result, tap the level it falls in, and you get your score and where to focus.",
      retestLede:"Same six tests, same standards. Tap what you hit this time and see it on the chart against your original test.",
      prevHelp:'Tap your re-test level in orange. Your original level is in blue underneath: it fills in by itself if you did the original test on this phone.',
      baselineTotalLabel:"Don't know your original levels? Type your original total instead",
      testsLabel:'The six tests',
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
      'Write your actual result in the box (time, rounds, kg or reps), then tap the level it falls in.',
      'Between two levels? Pick the lower one.',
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
      f.push('Re-test the same way at the end of the block, so the chart shows the change.');
      return [
        {label:'Strengths', title:'What you do well', color:'#3F9A68', pills:[top.info], items:s},
        {label:'Biggest gaps', title:'Where the points are', color:'#D94A78', pills:[low.info], items:g},
        {label:'Opportunities', title:'Where to focus over the coming weeks', color:'#E8692C', items:f}
      ];
    }
  };
  // Men's bands in levels; women's in levelsBy.w. Burpee bands are Josh's (9:00–9:30 confirmed as level 3).
  // [CHECK] The other men's bands are first guesses. Women's bands scale each test by how CrossFit
  // scales the standards, not one flat %: loads x0.70 (e.g. DT 70/47.5 kg), times +12% row / +8% burpees,
  // max reps x0.80 (C2B) and x0.85 (T2B), 25.1 about one round fewer (women use lighter DBs).
  var TESTS = [
    { id:'row', pillar:'engine', name:'Row: 250 m, 500 m, 1000 m', row:'Row', short:'Row', weight:1, unit:'Total time, e.g. 7:12',
      how:'Three pieces with rest as needed, about 8 minutes all in. Targets: 250 m under 1:00, 500 m under 2:00, 1000 m under 4:00. Score is your three times added together.',
      levels:['Over 8:00','7:40–8:00','7:20–7:40','7:00–7:20','6:40–7:00','6:20–6:40','Under 6:20'],
      levelsBy:{ w:['Over 9:00','8:35–9:00','8:10–8:35','7:50–8:10','7:30–7:50','7:05–7:30','Under 7:05'] } },
    { id:'amrap', pillar:'mixed', name:'25.1: AMRAP 15', row:'25.1 AMRAP', short:'25.1', weight:1, unit:'Rounds + reps, e.g. 8 + 12',
      how:'1 dual DB thruster, 3 DB hang clean and jerks, 15 m bodyweight walking lunges. Add 1 thruster and 3 clean and jerks every round.',
      levels:['Under 5 rounds','5–6 rounds','7 rounds','8 rounds','9 rounds','10 rounds','11+ rounds'],
      levelsBy:{ w:['Under 4 rounds','4–5 rounds','6 rounds','7 rounds','8 rounds','9 rounds','10+ rounds'] } },
    { id:'dt', pillar:'strength', name:'DT for max load', row:'DT max load', short:'DT', weight:1, unit:'kg',
      how:'Heaviest bar you complete one round of DT with: 12 deadlifts, 9 hang power cleans, 6 push jerks.',
      levels:['Under 40 kg','40–49 kg','50–59 kg','60–69 kg','70–79 kg','80–89 kg','90 kg+'],
      levelsBy:{ w:['Under 27.5 kg','27.5–34 kg','35–42 kg','42.5–49 kg','50–54 kg','55–62 kg','62.5 kg+'] } },
    { id:'c2b', pillar:'gymnastics', name:'Chest to bar: max reps', row:'Chest to bar', short:'C2B', weight:1, unit:'Reps',
      how:'Intermediate: pull-ups for 3:00. Rx: chest to bar for 3:00. Elite: chest to bar for 5:00.',
      levels:['Intermediate: under 20 pull-ups','Intermediate: 20–34 pull-ups','Intermediate: 35+ pull-ups','Rx: under 30 C2B','Rx: 30–44 C2B','Rx: 45+ C2B','Elite: 70+ C2B in 5:00'],
      levelsBy:{ w:['Intermediate: under 16 pull-ups','Intermediate: 16–27 pull-ups','Intermediate: 28+ pull-ups','Rx: under 24 C2B','Rx: 24–35 C2B','Rx: 36+ C2B','Elite: 56+ C2B in 5:00'] } },
    { id:'t2b', pillar:'gymnastics', name:'Toes to bar: one unbroken set', row:'Toes to bar', short:'T2B', weight:1, unit:'Reps',
      how:'Max reps in a single unbroken set. Scaled: half toes to bar (feet to bar height, not touching).',
      levels:['Under 5 half T2B','5–14 half T2B','15+ half T2B','1–9 T2B','10–19 T2B','20–29 T2B','30+ T2B'],
      levelsBy:{ w:['Under 4 half T2B','4–12 half T2B','13+ half T2B','1–7 T2B','8–16 T2B','17–24 T2B','25+ T2B'] } },
    { id:'burpee', pillar:'engine', name:'Burpee test: for time', row:'Burpee test', short:'Burpees', weight:1, unit:'Time, e.g. 8:45',
      how:'50 burpee to bar, rest 3:00, then 50 bar-facing burpees. Score is your total time.',
      levels:['Over 11:00','10:00–11:00','9:30–10:00','8:30–9:30','8:00–8:30','7:20–8:00','Under 7:20'],
      levelsBy:{ w:['Over 11:50','10:50–11:50','10:15–10:50','9:10–10:15','8:40–9:10','7:55–8:40','Under 7:55'] } }
  ];
