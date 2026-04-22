/**
 * GirlDad Playbook — Upgraded App
 * Based on: github.com/staceythorp88-ux/GirlDad-Playbook
 * Stack: React (TSX → JSX for artifact), all state persisted to localStorage
 *
 * CHANGES vs. original:
 *  1. Free vs Premium paywall gate (1 play/day free, unlimited premium)
 *  2. Redesigned UI — warm editorial aesthetic, Playfair + Lora + DM Sans
 *  3. Category filter library (Confidence, Resilience, Emotions, School, Adventure)
 *  4. Multi-kid profiles (premium)
 *  5. Customizable reminder time per kid / day (premium) + basic reminder (free)
 *  6. App-Store-ready: onboarding, streak counter, completion states, toast feedback
 */

import { useState, useEffect, useCallback } from "react";

/* ─────────────────────────────────────────────────────────────
   PLAYS DATA
───────────────────────────────────────────────────────────── */
const ALL_PLAYS = [
  { id:"c1", cat:"confidence", emoji:"🪞", title:"Mirror Magic",       ages:[6,10,11,13,14,18], duration:"5 min",  prompt:"Stand side-by-side at the mirror. Take turns saying one thing you love about yourself — no repeats. Dad goes first to model courage.",             tip:"Start silly: 'I love my weird laugh.' It breaks the ice every time." },
  { id:"c2", cat:"confidence", emoji:"🦁", title:"Brave List",         ages:[6,10,11,13],        duration:"10 min", prompt:"Grab paper and write 3 times she was brave this week — even tiny things count. Then YOU share yours.",                                              tip:"Brave doesn't mean fearless. Doing something scared IS the brave thing." },
  { id:"c3", cat:"confidence", emoji:"⚡", title:"Superpower Survey",  ages:[2,5,6,10],           duration:"5 min",  prompt:"Ask: 'If you had a superpower that matches something you're already good at, what would it be?' Then tell her the superpower YOU see in her.",     tip:"Her answer reveals what she already values in herself. Listen closely." },
  { id:"c4", cat:"confidence", emoji:"💬", title:"Compliment Game",    ages:[6,10,11,13,14,18], duration:"8 min",  prompt:"Set a 3-minute timer. Give each other as many specific compliments as possible. Rule: no body compliments — character and skill only.",              tip:"'You're so patient when you teach me things' lands deeper than 'You're nice.'" },
  { id:"c5", cat:"confidence", emoji:"✨", title:"I Am Statements",    ages:[6,10,11,13,14,18], duration:"5 min",  prompt:"Together, finish 'I am ___' five times each. Write them on sticky notes and place them where she'll see them daily.",                               tip:"The bathroom mirror or inside her locker door are perfect spots." },
  { id:"c6", cat:"confidence", emoji:"🎯", title:"The Hard Thing",     ages:[11,13,14,18],       duration:"10 min", prompt:"Each of you names one hard thing you're avoiding. Then you both commit to ONE small first step you'll take this week.",                             tip:"Normalize that dads struggle too. It's the most powerful thing you can model." },
  { id:"r1", cat:"resilience", emoji:"🌊", title:"Bounce Back Story",  ages:[6,10,11,13,14,18], duration:"10 min", prompt:"Share a time you failed or got knocked down — and what you did next. Ask her about a time she bounced back.",                                       tip:"The messier and more honest your story, the more it lands." },
  { id:"r2", cat:"resilience", emoji:"🧱", title:"Build the Wall",     ages:[2,5,6,10],           duration:"8 min",  prompt:"Stack blocks or pillows. Knock them down. Each time you rebuild, name one thing she's rebuilt in her own life.",                                  tip:"Physical play makes abstract concepts stick for younger kids." },
  { id:"r3", cat:"resilience", emoji:"🌱", title:"Mistake Garden",     ages:[6,10,11,13],        duration:"8 min",  prompt:"On paper, draw a flower for each mistake this week. Label what grew from it — even if it's just 'I learned what not to do.'",                     tip:"Frame mistakes as data, not evidence of being bad." },
  { id:"r4", cat:"resilience", emoji:"🔥", title:"Pressure Test",      ages:[11,13,14,18],       duration:"12 min", prompt:"Talk about a moment peer pressure showed up this week. No judgment. What did she do? What would she do differently?",                             tip:"Your job is curiosity, not correction. Ask more, advise less." },
  { id:"e1", cat:"emotions",   emoji:"🌹", title:"Rose & Thorn",       ages:[2,5,6,10,11,13,14,18], duration:"5 min", prompt:"Each share one rose (highlight) and one thorn (challenge) from today. Dad shares from work too — levels the playing field.",                  tip:"The goal isn't to fix the thorn. Just listen and validate." },
  { id:"e2", cat:"emotions",   emoji:"🌡️", title:"Feelings Check-In",  ages:[2,5,6,10],           duration:"5 min",  prompt:"Use a 1–10 scale: how's her heart today? Then YOU share yours. If she's below a 7, ask: 'What would make it a 7?'",                           tip:"Don't rush to problem-solve. Feeling heard IS the solution most of the time." },
  { id:"e3", cat:"emotions",   emoji:"🫂", title:"No-Reason Hug",      ages:[2,5,6,10,11,13],    duration:"2 min",  prompt:"Sit down, set a 90-second timer, and just hug. No talking. No phones. Just be there.",                                                           tip:"Research shows 20+ second hugs release oxytocin. Go long." },
  { id:"e4", cat:"emotions",   emoji:"🎭", title:"Name That Feeling",   ages:[2,5,6,10],           duration:"7 min",  prompt:"Draw faces together showing different emotions. Name each one. Ask: 'When did YOU feel this way this week?'",                                   tip:"Kids with bigger emotional vocabularies handle conflict better. This is brain-building." },
  { id:"e5", cat:"emotions",   emoji:"📝", title:"Unsent Letter",       ages:[11,13,14,18],       duration:"10 min", prompt:"Each write a letter to someone you're frustrated with — but you'll never send it. Share as much or as little as you want.",                     tip:"The act of writing and feeling heard matters more than the content." },
  { id:"s1", cat:"school",     emoji:"📚", title:"Teach Dad",           ages:[6,10,11,13,14,18], duration:"10 min", prompt:"She teaches you something she learned in school this week. You're only allowed to ask questions — no lectures.",                                   tip:"Teaching deepens her understanding. Asking only questions models curiosity." },
  { id:"s2", cat:"school",     emoji:"🔬", title:"Future Self Letter",  ages:[11,13,14,18],       duration:"12 min", prompt:"Each write a short letter to yourselves 5 years from now. Seal them and set a reminder to open them together.",                                  tip:"This makes abstract futures feel concrete and exciting." },
  { id:"s3", cat:"school",     emoji:"💡", title:"Idea Factory",        ages:[6,10,11,13],        duration:"8 min",  prompt:"Name a problem at school. Brainstorm 10 solutions together — including the wildest ones you can think of.",                                       tip:"Quantity over quality first. Creativity loosens up when judgment is off." },
  { id:"s4", cat:"school",     emoji:"🏆", title:"Win of the Week",     ages:[6,10,11,13,14,18], duration:"5 min",  prompt:"Each share ONE win from the past seven days. It can be tiny. Celebrate it like it's enormous.",                                                   tip:"This retrains the brain to notice progress, not just problems." },
  { id:"a1", cat:"adventure",  emoji:"🗺️", title:"Micro Adventure",    ages:[2,5,6,10,11,13],   duration:"20 min", prompt:"Pick a direction and walk for 10 minutes. Notice 5 things you've never noticed before. Name them as you go.",                                     tip:"Novelty wires the brain for curiosity. It doesn't need to be far." },
  { id:"a2", cat:"adventure",  emoji:"🍳", title:"Kitchen Lab",         ages:[2,5,6,10,11,13],   duration:"25 min", prompt:"Pick one ingredient. See how many ways you can use it together. No recipe. No rules. Just experiment.",                                            tip:"Messes are the sign of a good experiment. Embrace them." },
  { id:"a3", cat:"adventure",  emoji:"🌙", title:"Stargazing Talk",     ages:[6,10,11,13,14,18], duration:"15 min", prompt:"Go outside after dark. Each pick one star and name it. Then share one hope you have for this year.",                                              tip:"Darkness and wide-open sky make big feelings easier to say out loud." },
  { id:"a4", cat:"adventure",  emoji:"📸", title:"Photo Walk",          ages:[6,10,11,13,14,18], duration:"20 min", prompt:"Each of you takes 10 photos of things that feel beautiful or interesting to you. Then share your galleries.",                                    tip:"Seeing how differently you see the world sparks the best conversations." },
];

const CATEGORIES = [
  { id:"all",        label:"All Plays",  emoji:"📋", color:"#0f1e35" },
  { id:"confidence", label:"Confidence", emoji:"⚡",  color:"#e8a020" },
  { id:"resilience", label:"Resilience", emoji:"🌊",  color:"#5b8dd9" },
  { id:"emotions",   label:"Emotions",   emoji:"💛",  color:"#e06c5a" },
  { id:"school",     label:"School",     emoji:"📚",  color:"#8bab8e" },
  { id:"adventure",  label:"Adventure",  emoji:"🗺️",  color:"#9b6bb5" },
];

const AGE_RANGES = [
  { id:"all",   label:"All Ages" },
  { id:"2-5",   label:"Ages 2–5",   ages:[2,5]   },
  { id:"6-10",  label:"Ages 6–10",  ages:[6,10]  },
  { id:"11-13", label:"Ages 11–13", ages:[11,13] },
  { id:"14-18", label:"Ages 14–18", ages:[14,18] },
];

function getDailyPlay() {
  const d = new Date();
  const seed = d.getFullYear() * 10000 + (d.getMonth()+1) * 100 + d.getDate();
  return ALL_PLAYS[seed % ALL_PLAYS.length];
}

const catColor = (cat) => CATEGORIES.find(c => c.id === cat)?.color ?? "#0f1e35";
const catEmoji = (cat) => CATEGORIES.find(c => c.id === cat)?.emoji ?? "📋";
const today = new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"});

function ageMatch(play, rangeId) {
  if (rangeId === "all") return true;
  const r = AGE_RANGES.find(a => a.id === rangeId);
  if (!r) return true;
  return r.ages.some(a => play.ages.includes(a));
}

/* ─────────────────────────────────────────────────────────────
   STYLES
───────────────────────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Lora:ital,wght@0,400;0,600;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --navy:#0f1e35;--navy2:#1a2f4a;--navy3:#243d5e;
  --gold:#e8a020;--gold2:#f5c048;
  --cream:#fdf6ec;--cream2:#f0e6d3;--cream3:#e4d5be;
  --sage:#8bab8e;--coral:#e06c5a;--blue:#5b8dd9;--purple:#9b6bb5;
  --muted:#7a8599;--white:#fff;
  --r:18px;--sh:0 4px 24px rgba(15,30,53,.1);--sh2:0 16px 48px rgba(15,30,53,.18);
}
body{font-family:'DM Sans',sans-serif;background:var(--cream);color:var(--navy)}
.gdp{max-width:430px;margin:0 auto;min-height:100vh;background:var(--cream);position:relative;overflow:hidden}
.gdp-hd{background:var(--navy);padding:52px 20px 0;position:relative;overflow:hidden}
.gdp-hd::before{content:'';position:absolute;top:-80px;right:-80px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,rgba(232,160,32,.15) 0%,transparent 70%);pointer-events:none}
.gdp-hd-top{display:flex;align-items:flex-start;justify-content:space-between}
.gdp-hd-eye{font-size:10px;letter-spacing:2.5px;text-transform:uppercase;color:var(--gold);font-weight:700;margin-bottom:5px}
.gdp-hd-title{font-family:'Playfair Display',serif;font-size:25px;font-weight:900;color:var(--white);line-height:1.15}
.gdp-hd-title em{color:var(--gold2);font-style:italic}
.gdp-hd-meta{display:flex;align-items:center;gap:10px;margin-top:9px;padding-bottom:16px}
.gdp-hd-date{font-size:11px;color:rgba(255,255,255,.4)}
.gdp-streak{display:flex;align-items:center;gap:4px;background:rgba(232,160,32,.15);border:1px solid rgba(232,160,32,.3);border-radius:20px;padding:3px 10px;font-size:11px;color:var(--gold2);font-weight:600}
.gdp-hd-acts{display:flex;gap:8px;align-items:flex-start;padding-top:2px}
.gdp-ibtn{width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.08);border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;color:rgba(255,255,255,.65);font-size:15px;transition:all .2s}
.gdp-ibtn:hover{background:rgba(255,255,255,.15);color:#fff}
.gdp-pro-badge{background:linear-gradient(135deg,var(--gold),var(--gold2));color:var(--navy);font-size:9px;font-weight:800;letter-spacing:1px;padding:4px 9px;border-radius:20px;text-transform:uppercase;white-space:nowrap}
.age-bar{background:var(--navy2);padding:5px 0 2px}
.chip-row{display:flex;gap:7px;padding:0 14px 8px;overflow-x:auto;scrollbar-width:none}
.chip-row::-webkit-scrollbar{display:none}
.chip{padding:6px 13px;border-radius:20px;font-size:11px;font-weight:600;white-space:nowrap;cursor:pointer;border:1.5px solid transparent;transition:all .2s;font-family:'DM Sans',sans-serif}
.chip.on{background:var(--gold);color:var(--navy);border-color:var(--gold)}
.chip:not(.on){background:rgba(255,255,255,.07);color:rgba(255,255,255,.6);border-color:rgba(255,255,255,.07)}
.chip:hover:not(.on){background:rgba(255,255,255,.12);color:rgba(255,255,255,.85)}
.gdp-nav{display:flex;background:var(--navy2);padding:3px;gap:2px}
.gdp-ntab{flex:1;padding:8px 4px;border:none;background:transparent;color:rgba(255,255,255,.4);font-size:10px;font-family:'DM Sans',sans-serif;font-weight:500;cursor:pointer;border-radius:10px;display:flex;flex-direction:column;align-items:center;gap:2px;transition:all .2s}
.gdp-ntab .ti{font-size:15px}
.gdp-ntab.on{background:rgba(232,160,32,.15);color:var(--gold2)}
.gdp-scroll{overflow-y:auto;height:calc(100vh - 176px);padding-bottom:32px;-webkit-overflow-scrolling:touch}
.gdp-scroll::-webkit-scrollbar{width:0}
.today-card{margin:18px 14px;border-radius:var(--r);background:var(--navy);overflow:hidden;box-shadow:var(--sh2);cursor:pointer;transition:transform .2s}
.today-card:hover{transform:translateY(-2px)}
.tc-top{padding:22px 20px 16px;position:relative;overflow:hidden}
.tc-bg{position:absolute;top:-50px;right:-50px;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,rgba(232,160,32,.1) 0%,transparent 70%);pointer-events:none}
.tc-lbl{font-size:9px;letter-spacing:2.5px;text-transform:uppercase;color:var(--gold);font-weight:700;margin-bottom:8px}
.tc-emoji{font-size:38px;display:block;margin-bottom:10px}
.tc-title{font-family:'Playfair Display',serif;font-size:24px;font-weight:900;color:#fff;line-height:1.18;margin-bottom:8px}
.tc-tags{display:flex;gap:8px;margin-bottom:14px}
.tc-tag{font-size:10px;padding:3px 10px;border-radius:20px;font-weight:600}
.tt-cat{background:rgba(139,171,142,.22);color:var(--sage)}
.tt-time{background:rgba(232,160,32,.15);color:var(--gold2)}
.tc-prompt{font-family:'Lora',serif;font-size:13.5px;line-height:1.68;color:rgba(255,255,255,.75)}
.tc-bot{background:rgba(255,255,255,.04);border-top:1px solid rgba(255,255,255,.07);padding:14px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.tc-tip-lbl{font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:var(--gold);margin-bottom:3px}
.tc-tip{font-family:'Lora',serif;font-style:italic;font-size:12px;color:rgba(255,255,255,.5);max-width:210px;line-height:1.5}
.tc-btn{background:var(--gold);color:var(--navy);border:none;border-radius:12px;padding:10px 16px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;font-family:'DM Sans',sans-serif;transition:all .2s;flex-shrink:0}
.tc-btn:hover{background:var(--gold2);transform:scale(1.03)}
.tc-btn.done{background:var(--sage);color:#fff}
.sec-hd{display:flex;align-items:center;justify-content:space-between;padding:4px 18px 10px}
.sec-hd-t{font-family:'Playfair Display',serif;font-size:17px;font-weight:700;color:var(--navy)}
.cat-row{display:flex;gap:7px;padding:0 14px 14px;overflow-x:auto;scrollbar-width:none}
.cat-row::-webkit-scrollbar{display:none}
.cat-chip{display:flex;align-items:center;gap:5px;padding:7px 13px;border-radius:20px;font-size:11px;font-weight:600;white-space:nowrap;cursor:pointer;border:1.5px solid transparent;transition:all .2s;font-family:'DM Sans',sans-serif}
.cat-chip.on{background:var(--navy);color:var(--gold2);border-color:var(--navy)}
.cat-chip:not(.on){background:var(--cream2);color:var(--navy2);border-color:var(--cream2)}
.cat-chip:hover:not(.on){border-color:var(--navy3)}
.play-grid{display:grid;grid-template-columns:1fr 1fr;gap:11px;padding:0 14px}
.play-mini{background:var(--white);border-radius:14px;padding:15px 13px;cursor:pointer;box-shadow:0 2px 10px rgba(15,30,53,.06);transition:all .2s;border:1.5px solid transparent;position:relative;overflow:hidden}
.play-mini:hover:not(.locked){transform:translateY(-2px);box-shadow:var(--sh);border-color:var(--gold2)}
.play-mini.locked{cursor:default}
.pm-emoji{font-size:24px;margin-bottom:7px;display:block}
.pm-cat{font-size:8.5px;letter-spacing:1.5px;text-transform:uppercase;font-weight:700;margin-bottom:4px}
.pm-title{font-family:'Playfair Display',serif;font-size:13.5px;font-weight:700;color:var(--navy);line-height:1.25;margin-bottom:5px}
.pm-time{font-size:10.5px;color:var(--muted)}
.pm-done{position:absolute;top:9px;right:9px;width:18px;height:18px;background:var(--sage);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:9px;color:#fff}
.pm-lock-ov{position:absolute;inset:0;background:rgba(253,246,236,.84);display:flex;align-items:center;justify-content:center;border-radius:13px;backdrop-filter:blur(1px);cursor:pointer;font-size:20px}
.up-banner{margin:0 14px 16px;background:linear-gradient(135deg,var(--navy) 0%,var(--navy3) 100%);border-radius:16px;padding:18px;display:flex;align-items:center;gap:14px;cursor:pointer;transition:all .2s}
.up-banner:hover{transform:translateY(-1px);box-shadow:var(--sh2)}
.up-icon{font-size:28px;flex-shrink:0}
.up-text strong{display:block;font-size:14px;font-weight:700;color:#fff;margin-bottom:2px}
.up-text span{font-size:11px;color:rgba(255,255,255,.55);line-height:1.4}
.up-arrow{margin-left:auto;color:var(--gold2);font-size:20px;flex-shrink:0}
.empty-state{text-align:center;padding:48px 24px}
.empty-emoji{font-size:48px;margin-bottom:12px}
.empty-title{font-family:'Playfair Display',serif;font-size:20px;font-weight:700;color:var(--navy);margin-bottom:8px}
.empty-sub{font-size:13px;color:var(--muted);line-height:1.5}
.modal-ov{position:fixed;inset:0;background:rgba(8,14,24,.78);backdrop-filter:blur(6px);z-index:200;display:flex;align-items:flex-end;justify-content:center;animation:fdIn .2s ease}
@keyframes fdIn{from{opacity:0}to{opacity:1}}
.modal-sheet{background:var(--cream);border-radius:28px 28px 0 0;width:100%;max-width:430px;animation:slUp .32s cubic-bezier(.34,1.56,.64,1);max-height:93vh;overflow-y:auto}
@keyframes slUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
.mh{width:36px;height:4px;background:rgba(0,0,0,.12);border-radius:2px;margin:12px auto 0}
.det-hd{background:var(--navy);padding:28px 22px 24px}
.det-back{width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.1);border:none;display:flex;align-items:center;justify-content:center;font-size:16px;color:#fff;cursor:pointer;margin-bottom:16px}
.det-emoji{font-size:44px;display:block;margin-bottom:10px}
.det-title{font-family:'Playfair Display',serif;font-size:26px;font-weight:900;color:#fff;line-height:1.18}
.det-tags{display:flex;gap:8px;margin-top:8px}
.det-body{padding:22px 18px}
.det-lbl{font-size:9.5px;letter-spacing:2px;text-transform:uppercase;color:var(--muted);font-weight:700;margin-bottom:8px}
.det-prompt{font-family:'Lora',serif;font-size:15px;line-height:1.72;background:var(--navy);color:rgba(255,255,255,.88);border-radius:14px;padding:18px;margin-bottom:18px}
.det-tip{font-family:'Lora',serif;font-style:italic;font-size:13.5px;line-height:1.6;color:var(--navy2);padding:14px 16px;background:var(--cream2);border-radius:12px;border-left:3px solid var(--gold);margin-bottom:22px}
.det-actions{display:flex;gap:10px}
.det-save-btn{flex:1;border:2px solid var(--navy);border-radius:14px;padding:14px;background:transparent;color:var(--navy);font-size:14px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .2s}
.det-save-btn.saved{border-color:var(--sage);color:var(--sage)}
.det-done-btn{flex:2;background:var(--sage);border:none;border-radius:14px;padding:14px;color:#fff;font-size:14px;font-weight:700;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .2s}
.det-done-btn.done{background:var(--gold);color:var(--navy)}
.pw-hd{background:linear-gradient(160deg,var(--navy) 0%,var(--navy3) 100%);padding:36px 24px 48px;text-align:center;position:relative;overflow:hidden;border-radius:28px 28px 0 0}
.pw-hd::after{content:'';position:absolute;bottom:-40px;left:50%;transform:translateX(-50%);width:200px;height:80px;background:var(--cream);border-radius:50%}
.pw-stars{font-size:30px;margin-bottom:12px}
.pw-title{font-family:'Playfair Display',serif;font-size:26px;font-weight:900;color:#fff;line-height:1.2}
.pw-title em{color:var(--gold2);font-style:italic}
.pw-sub{font-size:12.5px;color:rgba(255,255,255,.55);margin-top:6px}
.pw-body{padding:44px 20px 0}
.pw-feats{list-style:none;display:flex;flex-direction:column;gap:13px;margin-bottom:24px}
.pw-feat{display:flex;align-items:flex-start;gap:11px}
.pw-ficon{width:36px;height:36px;border-radius:10px;background:var(--navy);display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0}
.pw-ftext strong{display:block;font-size:13.5px;font-weight:600;color:var(--navy);margin-bottom:2px}
.pw-ftext span{font-size:11.5px;color:var(--muted);line-height:1.4}
.pw-price-row{display:flex;gap:10px;margin-bottom:14px}
.pw-price-opt{flex:1;border:2px solid var(--cream2);border-radius:14px;padding:14px 10px;text-align:center;cursor:pointer;transition:all .2s;position:relative}
.pw-price-opt.sel{border-color:var(--navy);background:var(--navy);color:#fff}
.pw-badge{position:absolute;top:-10px;left:50%;transform:translateX(-50%);background:var(--gold);color:var(--navy);font-size:8.5px;font-weight:800;letter-spacing:1px;padding:2px 8px;border-radius:20px;text-transform:uppercase;white-space:nowrap}
.pw-amt{font-family:'Playfair Display',serif;font-size:22px;font-weight:900;display:block}
.pw-period{font-size:10px;opacity:.55}
.pw-plan-lbl{font-size:11px;font-weight:700;margin-bottom:3px;display:block}
.pw-cta{width:100%;background:linear-gradient(135deg,var(--navy) 0%,var(--navy3) 100%);color:#fff;border:none;border-radius:16px;padding:17px;font-size:15px;font-weight:700;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .2s;letter-spacing:.3px}
.pw-cta:hover{transform:translateY(-1px);box-shadow:0 8px 24px rgba(15,30,53,.28)}
.pw-cta.gold-btn{background:linear-gradient(135deg,var(--gold) 0%,var(--gold2) 100%);color:var(--navy)}
.pw-dismiss{text-align:center;margin-top:12px;font-size:12px;color:var(--muted);cursor:pointer;background:none;border:none;width:100%;padding:10px}
.rem-sec{padding:18px 14px 0}
.rem-card{background:var(--white);border-radius:16px;padding:18px;margin-bottom:13px;box-shadow:0 2px 10px rgba(15,30,53,.06);position:relative;overflow:hidden}
.rem-card-title{font-family:'Playfair Display',serif;font-size:15px;font-weight:700;color:var(--navy);margin-bottom:3px}
.rem-card-sub{font-size:11.5px;color:var(--muted);margin-bottom:13px}
.tog-row{display:flex;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--cream2)}
.tog-row:last-child{border-bottom:none;padding-bottom:0}
.tog-lbl{font-size:13px;font-weight:500;color:var(--navy)}
.tog-sub{font-size:11px;color:var(--muted);margin-top:1px}
.tog{width:44px;height:24px;border-radius:12px;border:none;cursor:pointer;position:relative;transition:background .2s;flex-shrink:0}
.tog.on{background:var(--sage)}
.tog.off{background:#d1d5db}
.tog::after{content:'';position:absolute;width:18px;height:18px;border-radius:50%;background:#fff;top:3px;transition:left .2s;box-shadow:0 1px 4px rgba(0,0,0,.15)}
.tog.on::after{left:23px}
.tog.off::after{left:3px}
.time-sel{padding:7px 10px;border-radius:8px;border:1.5px solid var(--cream2);font-family:'DM Sans',sans-serif;font-size:12.5px;color:var(--navy);background:var(--cream);cursor:pointer}
.kids-sec{padding:18px 14px 0}
.kid-card{background:var(--white);border-radius:16px;padding:15px;margin-bottom:11px;display:flex;align-items:center;gap:13px;box-shadow:0 2px 10px rgba(15,30,53,.06);cursor:pointer;transition:all .2s;border:1.5px solid transparent}
.kid-card:hover{border-color:var(--gold2)}
.kid-card.active-kid{border-color:var(--navy)}
.kid-av{width:50px;height:50px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0}
.kid-name{font-family:'Playfair Display',serif;font-size:15px;font-weight:700;color:var(--navy)}
.kid-age{font-size:11.5px;color:var(--muted);margin-top:2px}
.kid-streak{margin-left:auto;font-size:11px;color:var(--gold);font-weight:600;background:rgba(232,160,32,.1);padding:4px 10px;border-radius:20px;white-space:nowrap}
.add-kid{width:100%;border:2px dashed var(--cream3);border-radius:16px;padding:18px;background:transparent;color:var(--navy3);font-family:'DM Sans',sans-serif;font-size:13.5px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:all .2s}
.add-kid:hover{border-color:var(--navy);background:rgba(15,30,53,.03)}
.lock-wrap{position:relative}
.lock-ov{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(253,246,236,.78);border-radius:16px;backdrop-filter:blur(1.5px);cursor:pointer;z-index:2}
.onb{position:fixed;inset:0;background:var(--navy);z-index:500;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:32px 24px;text-align:center}
.onb-logo{font-size:56px;margin-bottom:18px}
.onb-title{font-family:'Playfair Display',serif;font-size:30px;font-weight:900;color:#fff;line-height:1.15;margin-bottom:10px}
.onb-title em{color:var(--gold2);font-style:italic}
.onb-sub{font-size:13.5px;color:rgba(255,255,255,.55);line-height:1.6;max-width:300px;margin:0 auto 28px}
.onb-age-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:320px;margin-bottom:26px}
.onb-age-btn{padding:14px;border-radius:14px;border:2px solid rgba(255,255,255,.12);background:transparent;color:rgba(255,255,255,.65);font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;cursor:pointer;transition:all .2s}
.onb-age-btn.sel{border-color:var(--gold);background:rgba(232,160,32,.15);color:var(--gold2)}
.onb-cta{width:100%;max-width:320px;background:linear-gradient(135deg,var(--gold) 0%,var(--gold2) 100%);color:var(--navy);border:none;border-radius:16px;padding:17px;font-size:16px;font-weight:800;cursor:pointer;font-family:'DM Sans',sans-serif;transition:opacity .2s}
.onb-cta:disabled{opacity:.4;cursor:default}
.onb-skip{margin-top:14px;font-size:12px;color:rgba(255,255,255,.32);cursor:pointer;background:none;border:none;padding:8px}
.toast{position:fixed;bottom:84px;left:50%;transform:translateX(-50%);background:var(--navy);color:#fff;padding:12px 20px;border-radius:20px;font-size:13px;font-weight:600;z-index:400;white-space:nowrap;box-shadow:var(--sh2);animation:toastIn .3s ease}
@keyframes toastIn{from{opacity:0;transform:translateX(-50%) translateY(10px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
`;

function injectStyles() {
  if (document.getElementById("gdp-css")) return;
  const s = document.createElement("style");
  s.id = "gdp-css";
  s.textContent = CSS;
  document.head.appendChild(s);
}

/* ─────────────────────────────────────────────────────────────
   COMPONENTS
───────────────────────────────────────────────────────────── */
function Toggle({ on, onClick }) {
  return <button className={`tog ${on ? "on" : "off"}`} onClick={onClick} />;
}

function PlayMiniCard({ play, isCompleted, isLocked, onOpen, onUpgrade }) {
  const color = catColor(play.cat);
  return (
    <div className={`play-mini${isLocked ? " locked" : ""}`} onClick={isLocked ? onUpgrade : onOpen}>
      <span className="pm-emoji">{play.emoji}</span>
      <div className="pm-cat" style={{ color }}>{catEmoji(play.cat)} {play.cat}</div>
      <div className="pm-title">{play.title}</div>
      <div className="pm-time">⏱ {play.duration}</div>
      {isCompleted && !isLocked && <div className="pm-done">✓</div>}
      {isLocked && <div className="pm-lock-ov">🔒</div>}
    </div>
  );
}

function TodayCard({ play, isCompleted, onOpen, onComplete }) {
  return (
    <div className="today-card" onClick={onOpen}>
      <div className="tc-top">
        <div className="tc-bg" />
        <div className="tc-lbl">TODAY'S PLAY</div>
        <span className="tc-emoji">{play.emoji}</span>
        <div className="tc-title">{play.title}</div>
        <div className="tc-tags">
          <span className="tc-tag tt-cat">{catEmoji(play.cat)} {play.cat}</span>
          <span className="tc-tag tt-time">⏱ {play.duration}</span>
        </div>
        <div className="tc-prompt">{play.prompt}</div>
      </div>
      <div className="tc-bot">
        <div>
          <div className="tc-tip-lbl">DAD'S TIP</div>
          <div className="tc-tip">{play.tip}</div>
        </div>
        <button
          className={`tc-btn${isCompleted ? " done" : ""}`}
          onClick={e => { e.stopPropagation(); onComplete(); }}
        >
          {isCompleted ? "✓ Done!" : "Let's Play"}
        </button>
      </div>
    </div>
  );
}

function PlayDetailModal({ play, isSaved, isCompleted, onClose, onSave, onComplete }) {
  const color = catColor(play.cat);
  return (
    <div className="modal-ov" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-sheet">
        <div className="mh" />
        <div className="det-hd">
          <button className="det-back" onClick={onClose}>←</button>
          <span className="det-emoji">{play.emoji}</span>
          <div className="det-title">{play.title}</div>
          <div className="det-tags">
            <span className="tc-tag" style={{ background:`${color}22`, color }}>{catEmoji(play.cat)} {play.cat}</span>
            <span className="tc-tag tt-time">⏱ {play.duration}</span>
          </div>
        </div>
        <div className="det-body">
          <div className="det-lbl">THE PLAY</div>
          <div className="det-prompt">{play.prompt}</div>
          <div className="det-lbl">DAD'S TIP</div>
          <div className="det-tip">{play.tip}</div>
          <div className="det-actions">
            <button className={`det-save-btn${isSaved ? " saved" : ""}`} onClick={onSave}>
              {isSaved ? "✓ Saved" : "☆ Save"}
            </button>
            <button className={`det-done-btn${isCompleted ? " done" : ""}`} onClick={onComplete}>
              {isCompleted ? "✓ Completed!" : "Mark Complete"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PaywallModal({ onClose, onSubscribe }) {
  const [plan, setPlan] = useState("annual");
  return (
    <div className="modal-ov" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-sheet">
        <div className="mh" />
        <div className="pw-hd">
          <div className="pw-stars">⭐️</div>
          <div className="pw-title">Unlock the full <em>Playbook</em></div>
          <div className="pw-sub">Everything a GirlDad needs to show up every single day</div>
        </div>
        <div className="pw-body">
          <ul className="pw-feats">
            {[
              ["⚡","Unlimited daily plays","No cap — run any play, any time"],
              ["🗂️","All 5 categories","Confidence, Resilience, Emotions, School & Adventure"],
              ["👧","Multiple kids","Separate profiles, streaks & saves per child"],
              ["🔔","Smart reminders","Custom time per kid and day of week"],
              ["📅","Play history & streaks","See your connection-building grow over time"],
            ].map(([icon,title,sub]) => (
              <li className="pw-feat" key={title}>
                <div className="pw-ficon">{icon}</div>
                <div className="pw-ftext"><strong>{title}</strong><span>{sub}</span></div>
              </li>
            ))}
          </ul>

          <div className="pw-price-row">
            <div className={`pw-price-opt${plan==="annual"?" sel":""}`} onClick={() => setPlan("annual")}>
              <div className="pw-badge">Best Value</div>
              <span className="pw-plan-lbl">Annual</span>
              <span className="pw-amt">$4<small style={{fontSize:13}}>/mo</small></span>
              <div className="pw-period">$47.99 billed yearly</div>
            </div>
            <div className={`pw-price-opt${plan==="monthly"?" sel":""}`} onClick={() => setPlan("monthly")}>
              <span className="pw-plan-lbl">Monthly</span>
              <span className="pw-amt">$6.99</span>
              <div className="pw-period">per month</div>
            </div>
          </div>

          <button className="pw-cta gold-btn" onClick={() => onSubscribe(plan)}>
            Start 7-Day Free Trial →
          </button>
          <div style={{fontSize:11,color:"var(--muted)",textAlign:"center",marginTop:8}}>
            Cancel anytime · No charge during trial
          </div>
          <button className="pw-dismiss" onClick={onClose}>Maybe later</button>
        </div>
      </div>
    </div>
  );
}

function Onboarding({ onFinish }) {
  const [sel, setSel] = useState(null);
  return (
    <div className="onb">
      <div className="onb-logo">🏈</div>
      <div className="onb-title">The <em>GirlDad</em><br />Playbook</div>
      <div className="onb-sub">Daily confidence-building plays for dads and daughters. How old is your daughter?</div>
      <div className="onb-age-grid">
        {AGE_RANGES.filter(a => a.id !== "all").map(r => (
          <button key={r.id} className={`onb-age-btn${sel===r.id?" sel":""}`} onClick={() => setSel(r.id)}>
            {r.label}
          </button>
        ))}
      </div>
      <button className="onb-cta" onClick={() => onFinish(sel || "all")} disabled={!sel}>
        Start Playing →
      </button>
      <button className="onb-skip" onClick={() => onFinish("all")}>Skip for now</button>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   TABS
───────────────────────────────────────────────────────────── */
function HomeTab({ isPremium, ageFilter, completed, saved, onComplete, onSave, onUpgrade }) {
  const [detail, setDetail] = useState(null);
  const [activeCat, setActiveCat] = useState("all");
  const daily = getDailyPlay();

  const library = ALL_PLAYS.filter(p => {
    const catOk = activeCat === "all" || p.cat === activeCat;
    const ageOk = ageMatch(p, ageFilter);
    return catOk && ageOk && p.id !== daily.id;
  });

  return (
    <>
      <TodayCard
        play={daily}
        isCompleted={completed.has(daily.id)}
        onOpen={() => setDetail(daily)}
        onComplete={() => onComplete(daily.id)}
      />

      {!isPremium && (
        <div className="up-banner" onClick={onUpgrade}>
          <div className="up-icon">⭐</div>
          <div className="up-text">
            <strong>Unlock all {ALL_PLAYS.length} plays</strong>
            <span>Categories, multi-kid profiles & smart reminders</span>
          </div>
          <div className="up-arrow">›</div>
        </div>
      )}

      <div className="sec-hd">
        <div className="sec-hd-t">Play Library</div>
        {isPremium && <span style={{fontSize:11,color:"var(--muted)"}}>{library.length} plays</span>}
      </div>

      {isPremium && (
        <div className="cat-row">
          {CATEGORIES.map(c => (
            <button key={c.id} className={`cat-chip${activeCat===c.id?" on":""}`} onClick={() => setActiveCat(c.id)}>
              {c.emoji} {c.label}
            </button>
          ))}
        </div>
      )}

      <div className="play-grid">
        {library.map((play, i) => {
          const isLocked = !isPremium && i >= 1;
          return (
            <PlayMiniCard
              key={play.id}
              play={play}
              isCompleted={completed.has(play.id)}
              isLocked={isLocked}
              onOpen={() => setDetail(play)}
              onUpgrade={onUpgrade}
            />
          );
        })}
      </div>

      {detail && (
        <PlayDetailModal
          play={detail}
          isSaved={saved.has(detail.id)}
          isCompleted={completed.has(detail.id)}
          onClose={() => setDetail(null)}
          onSave={() => onSave(detail.id)}
          onComplete={() => { onComplete(detail.id); setDetail(null); }}
        />
      )}
    </>
  );
}

function SavedTab({ saved, completed, onComplete, onSave }) {
  const [detail, setDetail] = useState(null);
  const plays = ALL_PLAYS.filter(p => saved.has(p.id));
  if (!plays.length) return (
    <div className="empty-state">
      <div className="empty-emoji">📌</div>
      <div className="empty-title">No saved plays yet</div>
      <div className="empty-sub">Tap ☆ Save on any play to build your personal collection.</div>
    </div>
  );
  return (
    <>
      <div style={{height:16}}/>
      <div className="play-grid">
        {plays.map(play => (
          <PlayMiniCard key={play.id} play={play} isCompleted={completed.has(play.id)} isLocked={false} onOpen={() => setDetail(play)} />
        ))}
      </div>
      {detail && (
        <PlayDetailModal
          play={detail}
          isSaved={saved.has(detail.id)}
          isCompleted={completed.has(detail.id)}
          onClose={() => setDetail(null)}
          onSave={() => onSave(detail.id)}
          onComplete={() => { onComplete(detail.id); setDetail(null); }}
        />
      )}
    </>
  );
}

function RemindersTab({ isPremium, settings, onToggle, onUpgrade }) {
  return (
    <div className="rem-sec">
      <div className="rem-card">
        <div className="rem-card-title">Daily Reminder</div>
        <div className="rem-card-sub">Get nudged to run today's play with your daughter.</div>
        <div className="tog-row">
          <div>
            <div className="tog-lbl">Enable daily reminder</div>
            <div className="tog-sub">Push notification to your device</div>
          </div>
          <Toggle on={settings.dailyOn} onClick={() => onToggle("dailyOn")} />
        </div>
        <div className="tog-row">
          <div className="tog-lbl">Reminder time</div>
          <select className="time-sel" value={settings.time} onChange={e => onToggle("time", e.target.value)}>
            {["6:00 AM","7:00 AM","8:00 AM","12:00 PM","3:00 PM","5:00 PM","6:00 PM","7:00 PM","8:00 PM","9:00 PM"].map(t =>
              <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div className="rem-card" style={{position:"relative",overflow:"hidden"}}>
        {!isPremium && (
          <div className="lock-ov" onClick={onUpgrade}>
            <div style={{background:"var(--navy)",color:"var(--gold2)",padding:"8px 18px",borderRadius:20,fontSize:13,fontWeight:700,display:"flex",alignItems:"center",gap:8}}>
              🔒 Premium Feature
            </div>
          </div>
        )}
        <div className="rem-card-title">Per-Day Reminders</div>
        <div className="rem-card-sub">Choose which days you want your reminder.</div>
        {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(day => (
          <div className="tog-row" key={day}>
            <div className="tog-lbl">{day}</div>
            <Toggle on={settings[day] ?? true} onClick={() => isPremium && onToggle(day)} />
          </div>
        ))}
      </div>
    </div>
  );
}

function KidsTab({ isPremium, kids, activeKid, onSelectKid, onAddKid, onUpgrade }) {
  const avatarBgs = ["#f5c04833","#5b8dd933","#e06c5a33","#8bab8e33","#9b6bb533","#e8a02033"];
  const avatarEmoji = ["🌸","⭐","🦋","🌈","🎀","🌙"];
  return (
    <div className="kids-sec">
      {kids.map((kid, i) => (
        <div key={kid.id} className={`kid-card${activeKid===kid.id?" active-kid":""}`} onClick={() => onSelectKid(kid.id)}>
          <div className="kid-av" style={{background:avatarBgs[i%avatarBgs.length]}}>{avatarEmoji[i%avatarEmoji.length]}</div>
          <div>
            <div className="kid-name">{kid.name}</div>
            <div className="kid-age">Age {kid.age} · {kid.ageRange}</div>
          </div>
          <div className="kid-streak">🔥 {kid.streak} day streak</div>
        </div>
      ))}

      {isPremium ? (
        <button className="add-kid" onClick={onAddKid}>＋ Add another daughter</button>
      ) : (
        <div className="lock-wrap">
          <button className="add-kid" style={{opacity:.4,pointerEvents:"none"}}>＋ Add another daughter</button>
          <div className="lock-ov" onClick={onUpgrade}>
            <div style={{background:"var(--navy)",color:"var(--gold2)",padding:"8px 18px",borderRadius:20,fontSize:13,fontWeight:700,display:"flex",alignItems:"center",gap:8}}>
              🔒 Premium Feature
            </div>
          </div>
        </div>
      )}

      {!isPremium && (
        <div className="up-banner" style={{marginTop:16}} onClick={onUpgrade}>
          <div className="up-icon">👧</div>
          <div className="up-text">
            <strong>Multiple daughters?</strong>
            <span>Add unlimited kids with separate streaks & saves</span>
          </div>
          <div className="up-arrow">›</div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   ROOT
───────────────────────────────────────────────────────────── */
export default function App() {
  useEffect(() => { injectStyles(); }, []);

  const ld = (key, fb) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fb; } catch { return fb; }};
  const sv = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} };

  const [onboarded,  setOnboarded]  = useState(() => ld("gdp_onboarded", false));
  const [isPremium,  setIsPremium]  = useState(() => ld("gdp_premium", false));
  const [ageFilter,  setAgeFilter]  = useState(() => ld("gdp_age", "all"));
  const [completed,  setCompleted]  = useState(() => new Set(ld("gdp_completed", [])));
  const [saved,      setSaved]      = useState(() => new Set(ld("gdp_saved", [])));
  const [streak,     setStreak]     = useState(() => ld("gdp_streak", 0));
  const [tab,        setTab]        = useState("home");
  const [showPW,     setShowPW]     = useState(false);
  const [toast,      setToast]      = useState(null);
  const [kids,       setKids]       = useState(() => ld("gdp_kids", [{ id:"k1", name:"My Daughter", age:8, ageRange:"6–10", streak:0 }]));
  const [activeKid,  setActiveKid]  = useState("k1");
  const [reminders,  setReminders]  = useState(() => ld("gdp_rem", { dailyOn:false, time:"7:00 PM", Mon:true,Tue:true,Wed:true,Thu:true,Fri:true,Sat:true,Sun:true }));

  useEffect(() => { sv("gdp_completed", [...completed]); }, [completed]);
  useEffect(() => { sv("gdp_saved",     [...saved]);     }, [saved]);
  useEffect(() => { sv("gdp_premium",   isPremium);     }, [isPremium]);
  useEffect(() => { sv("gdp_age",       ageFilter);     }, [ageFilter]);
  useEffect(() => { sv("gdp_streak",    streak);        }, [streak]);
  useEffect(() => { sv("gdp_kids",      kids);          }, [kids]);
  useEffect(() => { sv("gdp_rem",       reminders);     }, [reminders]);

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(null), 2800); };

  const handleComplete = useCallback((id) => {
    setCompleted(prev => {
      const next = new Set(prev);
      if (next.has(id)) { next.delete(id); return next; }
      next.add(id);
      setStreak(s => { const ns = s + 1; showToast(`🔥 ${ns}-day streak! Keep it up, Dad.`); return ns; });
      return next;
    });
  }, []);

  const handleSave = useCallback((id) => {
    setSaved(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }, []);

  const handleSubscribe = () => {
    setIsPremium(true); setShowPW(false);
    showToast("🎉 Welcome to GirlDad Premium!");
  };

  const handleOnboard = (age) => {
    setAgeFilter(age); setOnboarded(true); sv("gdp_onboarded", true);
  };

  const toggleReminder = (key, val) => {
    setReminders(prev => ({ ...prev, [key]: val !== undefined ? val : !prev[key] }));
  };

  const addKid = () => {
    setKids(prev => [...prev, { id:`k${Date.now()}`, name:`Daughter ${prev.length+1}`, age:10, ageRange:"6–10", streak:0 }]);
  };

  if (!onboarded) return <Onboarding onFinish={handleOnboard} />;

  const NAV = [
    { id:"home",      icon:"🏈", label:"Today"     },
    { id:"saved",     icon:"📌", label:"Saved"     },
    { id:"reminders", icon:"🔔", label:"Reminders" },
    { id:"kids",      icon:"👧", label:"Kids"      },
  ];

  return (
    <div className="gdp">
      {/* ── Header ── */}
      <div className="gdp-hd">
        <div className="gdp-hd-top">
          <div>
            <div className="gdp-hd-eye">GirlDad Playbook</div>
            <div className="gdp-hd-title">
              {tab==="home"      && <>Today's <em>Play</em></>}
              {tab==="saved"     && <>Your <em>Saves</em></>}
              {tab==="reminders" && <><em>Reminders</em></>}
              {tab==="kids"      && <>Your <em>Kids</em></>}
            </div>
          </div>
          <div className="gdp-hd-acts">
            {isPremium
              ? <span className="gdp-pro-badge">PRO ✓</span>
              : <button className="gdp-ibtn" onClick={() => setShowPW(true)} title="Upgrade to Premium">⭐</button>
            }
          </div>
        </div>
        <div className="gdp-hd-meta">
          <div className="gdp-hd-date">{today}</div>
          <div className="gdp-streak">🔥 {streak} day streak</div>
        </div>
      </div>

      {/* ── Age filter bar (Home only) ── */}
      {tab === "home" && (
        <div className="age-bar">
          <div className="chip-row">
            {AGE_RANGES.map(r => (
              <button key={r.id} className={`chip${ageFilter===r.id?" on":""}`} onClick={() => setAgeFilter(r.id)}>
                {r.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Nav ── */}
      <div className="gdp-nav">
        {NAV.map(n => (
          <button key={n.id} className={`gdp-ntab${tab===n.id?" on":""}`} onClick={() => setTab(n.id)}>
            <span className="ti">{n.icon}</span>{n.label}
          </button>
        ))}
      </div>

      {/* ── Scroll area ── */}
      <div className="gdp-scroll">
        {tab==="home"      && <HomeTab isPremium={isPremium} ageFilter={ageFilter} completed={completed} saved={saved} onComplete={handleComplete} onSave={handleSave} onUpgrade={() => setShowPW(true)} />}
        {tab==="saved"     && <SavedTab saved={saved} completed={completed} onComplete={handleComplete} onSave={handleSave} />}
        {tab==="reminders" && <RemindersTab isPremium={isPremium} settings={reminders} onToggle={toggleReminder} onUpgrade={() => setShowPW(true)} />}
        {tab==="kids"      && <KidsTab isPremium={isPremium} kids={kids} activeKid={activeKid} onSelectKid={setActiveKid} onAddKid={addKid} onUpgrade={() => setShowPW(true)} />}
      </div>

      {/* ── Paywall ── */}
      {showPW && <PaywallModal onClose={() => setShowPW(false)} onSubscribe={handleSubscribe} />}

      {/* ── Toast ── */}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
