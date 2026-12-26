# Writes public/guide/index.html (tonplus-society.vercel.app/guide). Edit the text here, then: python3 scripts/guide.py
import re
src=open('src/index.html').read();crest=re.search(r'<svg width="32" height="35".*?</svg>',src,re.S).group(0)
APP='https://tonplus-society.vercel.app/'
S=[
('score','Score a game','Type the total. It does the rest.','Tap in what you scored with three darts. The app takes it off, keeps the averages and tells you when you’re on a finish.',
 [('Six games','501, 301, Cricket, Chicago, Killer and King of the Hill. Play one on one, in teams or on your own.'),
  ('It shows you the finish','Once you’re on a checkout, the route sits right under your score.'),
  ('Read it from the oche','Turn your phone on its side and the scores fill the screen.'),
  ('Typed it wrong?','Tap any turn in the list and change it. Everything after it updates.'),
  ('Who throws first','Settle it with a coin toss in the app, or throw for the bull.')],
 [('score','81 left, so it shows treble 19, double 12.','A 501 game with 81 left and the route T19 D12'),('games','Pick a game, then tap who’s playing.','The Play page listing 501, 301, Cricket, Chicago, Killer and King of the Hill')]),
('bots','Play a bot','Nobody around? You’ve still got a match.','The bots play like people: good turns, bad turns and nerves on a double.',
 [('Matched to you','Your bot follows how you’ve been throwing lately, so the match stays close.'),
  ('Watch it throw','The board shows what it’s going for and where every dart lands.'),
  ('Your friend’s bot','Once a friend has played 20 legs of 501 or Cricket, you can play a bot that scores and finishes the way they do.'),
  ('Then let them know','Beat it and you can send them a card. They get to answer.'),
  ('You’re in charge of yours','Don’t want friends playing your bot? Switch it off.')],
 [('bot','Your bot’s turn: 80 so far, one dart to come.','A 501 game on the bot’s turn: a dartboard with two darts in the 20s, and the bot going for treble 20'),('card','Beat Mike’s bot, then tell Mike.','A card for Mike that reads: Just smoked your bot. When do I get the real one?')]),
('train','Train','Practice what’s costing you legs.','The app looks at your games, finds the weak spot and builds a short session around it.',
 [('Today’s session','Picked from your own numbers. Tap Change to add drills, swap them or set the minutes.'),
  ('9-dart takeout','One number, three turns to finish it. You type each turn and it counts down for you.'),
  ('Plenty more drills','Bob’s 27, Checkout Challenge, the 121 ladder, treble scoring, Situational Cricket and others.'),
  ('A streak to protect','Finish today’s task and your day streak goes up.')],
 [('train','It tells you why it picked the session.','The Train page with Change open: 21 of 217 darts at doubles lately, so today is a doubles focus'),('takeout','99 on the board, 59 scored, 40 left.','9-dart takeout with 40 left and double 20 to finish')]),
('friends','Play your friends','Across town or at the same board.','Add a friend by letting them scan your code, or text them a link.',
 [('Send a challenge','You both throw the same drill whenever you like. Scores stay hidden until you’re both done.'),
  ('King of the Hill','Three players, one board. Two of you team up to knock the King off.'),
  ('Killer','Take each other’s lives on doubles. Good for a group.'),
  ('Leaderboards','See how you stack up against your friends or the whole club.')],
 [('friends','Add friends by code, link or email.','The Friends page with My QR code and Send a link'),('hill','Mike’s the King. Jamie and Dana want him off.','A King of the Hill game with Mike against Jamie and Dana')]),
('progress','Track your progress','See yourself getting better.','Every game you score goes into your stats, so there’s nothing extra to fill in.',
 [('The numbers that matter','Averages, checkout percentage, best leg and best finish.'),
  ('A club rank to climb','One score for how well you play right now, from Member up to Legend. Recent games count most, and each rank unlocks a card style.'),
  ('160 medals to win','Some of them are hidden. The app shows which ones you’re closest to.'),
  ('Every match kept','Go back through who you played and how it went.')],
 [('stats','Your membership card, with your real numbers on it.','A stats card with averages, checkout percentage, best leg and 180s'),('medals','What you’ve earned, and what’s nearly yours.','The Medals page showing 48 of 160 medals and the closest ones')]),
]
QA=[('What does it cost?','Nothing. It’s free to use.'),
('Do I need an account?','You can try a game as a guest. A free account keeps your stats, gives you a club rank and opens up training and friends. It takes an email and a 4-digit PIN.'),
('Does it work without signal?','Yes. Once you’ve opened it on your phone you can keep scoring offline, and it catches up when you’re back online.'),
('Can I use a tablet?','Yes. It runs in the browser, so an iPad by the board works as a scoreboard.'),
('What can other people see?','Your name, your ranks and medals, and your match results. Never your email or your PIN.')]
SIDE='<figure class="wide"><div class="ph"><img src="/guide/side.webp" width="1280" height="591" alt="The same 501 game with the phone on its side: 81 for Jamie in huge numbers with T19 D12 under it, 160 for Mike" loading="lazy" decoding="async"></div><figcaption>The same game with the phone on its side.</figcaption></figure>'
def sec(i,s):
    k,nav,h,p,f,im=s
    return f'''<section class="step {'cream' if i%2==0 else 'night'}" id="{k}"><div class="in">
<div class="copy"><p class="num"><b>{i+1}</b>{nav}</p><h2>{h}</h2><p class="lead">{p}</p><dl>{''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in f)}</dl></div>
<div class="shots">{''.join(f'<figure><div class="ph"><img src="/guide/{a}.webp" width="640" height="1184" alt="{c}" loading="lazy" decoding="async"></div><figcaption>{b}</figcaption></figure>' for a,b,c in im)}{SIDE if k=='score' else ''}</div>
</div></section>'''
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preload" href="/fonts/cormorant-garamond-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/barlow-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<title>Ton+ Society app guide</title>
<meta name="claude:search" content="A guide to the Ton+ Society darts app. One scrolling page with a short video, real screenshots and five steps: score a game, play a bot, train, play friends, track progress. Ends with how to add it to a phone. Dark green, brass and dartboard cream.">
<meta name="description" content="A free darts app that keeps score, finds what’s costing you legs, and gives you a bot to play when nobody’s around.">
<meta property="og:title" content="Ton+ Society: there’s always somebody to play"><meta property="og:description" content="The free darts app. Keep score, train, and play a bot that throws like your friend."><meta property="og:type" content="website"><meta property="og:url" content="{APP}guide"><meta property="og:image" content="{APP}guide/share.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#07130e"><link rel="icon" href="/icon-192.png">
<style>
@font-face{{font-family:CG;font-weight:700;font-display:swap;src:url(/fonts/cormorant-garamond-latin-700-normal.woff2)}}
@font-face{{font-family:BC;font-weight:700;font-display:swap;src:url(/fonts/barlow-condensed-latin-700-normal.woff2)}}
@font-face{{font-family:BA;font-weight:400;font-display:swap;src:url(/fonts/barlow-latin-400-normal.woff2)}}
@font-face{{font-family:BA;font-weight:600;font-display:swap;src:url(/fonts/barlow-latin-600-normal.woff2)}}
:root{{--night:#07130e;--felt:#0f3d2e;--green:#17714a;--brass:#e6c983;--red:#8a2530;--cream:#efe5cb;--ink:#16241d;--pale:#f6eedd}}
*{{box-sizing:border-box;min-width:0}}html{{scroll-behavior:smooth;scroll-padding-top:64px;-webkit-text-size-adjust:100%}}
body{{margin:0;background:var(--night);color:var(--pale);font:17px/1.55 BA,system-ui,sans-serif;overflow-x:hidden;overflow-x:clip}}
h1,h2{{font-family:CG,Georgia,serif;font-weight:700;line-height:1.02;margin:0;text-wrap:balance}}p{{margin:0}}a{{color:inherit}}img,video{{display:block;max-width:100%}}
.in{{max-width:1180px;margin:0 auto;padding:0 20px}}
.btn{{display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:0 26px;border-radius:14px;font:700 22px/1 BC,sans-serif;text-decoration:none;background:linear-gradient(150deg,#f3dda0,#cda450);color:#1b1608}}.btn.alt{{background:none;border:2px solid rgba(230,201,131,.55);color:var(--brass)}}.btn:hover{{filter:brightness(1.07)}}
a:focus-visible,summary:focus-visible,video:focus-visible{{outline:3px solid var(--brass);outline-offset:3px;border-radius:8px}}.cream a:focus-visible{{outline-color:var(--red)}}
@media (prefers-reduced-motion:reduce){{html{{scroll-behavior:auto}}*,*::before,*::after{{animation:none!important;transition:none!important}}}}
</style></head><body>
<style>
header{{position:sticky;top:0;z-index:9;background:rgba(7,19,14,.94);border-bottom:1px solid rgba(230,201,131,.22)}}header .in{{display:flex;align-items:center;gap:22px;height:64px}}
.brand{{display:flex;align-items:center;gap:10px;font:700 25px/1 CG,serif;text-decoration:none;margin-right:auto;white-space:nowrap}}.brand em{{font-style:normal;color:var(--brass)}}
header nav{{display:flex;gap:20px;font-weight:600;font-size:16px}}header nav a{{text-decoration:none;padding:10px 0;white-space:nowrap}}header nav a:hover{{color:var(--brass)}}header .btn{{min-height:44px;padding:0 18px;font-size:19px;white-space:nowrap}}@media(max-width:980px){{header nav{{display:none}}}}
.hero{{position:relative;overflow:hidden;background:radial-gradient(90% 80% at 78% 40%,#14503a,#0a2219 55%,var(--night))}}.hero .in{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;min-height:min(680px,86vh);padding-top:48px;padding-bottom:48px}}
.hero h1{{font-size:clamp(50px,7.2vw,98px)}}.hero p{{font-size:clamp(18px,1.7vw,21px);max-width:31em;margin:20px 0 28px}}.cta{{display:flex;flex-wrap:wrap;gap:12px}}.hero small{{display:block;margin-top:16px;font-size:16px;color:#b9c4ba}}
.bd{{position:absolute;width:min(980px,82vw);aspect-ratio:1;left:49%;top:50%;transform:translateY(-34%)}}.bd>img{{width:100%;height:100%}}
.dt{{position:absolute;width:31%;transform-origin:8% 8%;animation:fly .34s cubic-bezier(.2,.7,.3,1) both}}.dt img{{width:100%;height:auto;filter:drop-shadow(14px 18px 10px rgba(0,0,0,.45))}}@keyframes fly{{from{{opacity:0;transform:translate(120%,150%) scale(2.1)}}40%{{opacity:1}}}}
@media(max-width:820px){{.hero .in{{display:block;min-height:0;padding-top:38px;padding-bottom:78vw}}.bd{{width:128vw;left:-14vw;top:auto;bottom:-62vw;transform:none}}}}
</style>
<header><div class="in"><a class="brand" href="{APP}">{crest}<span>Ton+ <em>Society</em></span></a><nav aria-label="Guide">{''.join(f'<a href="#{s[0]}">{s[1]}</a>' for s in S)}</nav><a class="btn" href="{APP}">Open the app</a></div></header>
<main>
<section class="hero"><div class="bd" aria-hidden="true"><img src="/guide/board.webp" width="1200" height="1200" alt=""><div class="dt" style="left:44.6%;top:24.6%;animation-delay:.25s;rotate:9deg"><img src="/guide/dart.webp" width="420" height="420" alt=""></div><div class="dt" style="left:48.9%;top:24%;animation-delay:.6s;rotate:-13deg"><img src="/guide/dart.webp" width="420" height="420" alt=""></div><div class="dt" style="left:47.2%;top:25.2%;animation-delay:.95s"><img src="/guide/dart.webp" width="420" height="420" alt=""></div></div>
<div class="in" style="position:relative"><div><h1>There’s always somebody to play.</h1><p>Ton+ Society is a free darts app. It keeps score, finds what’s costing you legs, and gives you a bot to throw against when nobody’s around.</p><div class="cta"><a class="btn" href="{APP}">Open the app</a><a class="btn alt" href="#video">Watch the video</a></div><small>Works in your phone’s browser. No app store.</small></div></div></section>
<style>
.vid{{background:var(--night);padding:72px 0}}.vid .in{{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:64px;align-items:center;max-width:1000px}}.vid video{{width:100%;aspect-ratio:9/16;border-radius:30px;background:#000;border:3px solid #8c6d33}}
.vid h2{{font-size:clamp(38px,4.6vw,60px)}}.vid ol{{list-style:none;margin:26px 0 0;padding:0}}.vid li a{{display:flex;align-items:center;gap:18px;min-height:62px;text-decoration:none;font:700 28px/1.1 BC,sans-serif;border-top:1px solid rgba(230,201,131,.25)}}.vid li:last-child a{{border-bottom:1px solid rgba(230,201,131,.25)}}.vid li a:hover{{color:var(--brass)}}.vid li b{{width:26px;color:var(--brass);text-align:center}}.vid li span{{margin-left:auto;color:var(--brass)}}
@media(max-width:760px){{.vid{{padding:52px 0}}.vid .in{{grid-template-columns:minmax(0,1fr);gap:36px}}.vid video{{max-width:320px;margin:0 auto}}}}
</style>
<section class="vid" id="video"><div class="in"><video controls playsinline preload="none" poster="/guide/poster.webp" aria-label="A one-minute tour of Ton+ Society, with captions"><source src="/guide/video.mp4" type="video/mp4"></video>
<div><h2>The whole app in about a minute</h2><ol>{''.join(f'<li><a href="#{s[0]}"><b>{i+1}</b>{s[1]}<span aria-hidden="true">↓</span></a></li>' for i,s in enumerate(S))}</ol></div></div></section>
<style>
.step{{padding:84px 0}}.step .in{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:64px;align-items:center}}.cream{{background:var(--cream);color:var(--ink)}}.night{{background:linear-gradient(160deg,#0c2a1f,var(--night) 70%)}}.night .copy{{order:2}}
.num{{display:flex;align-items:center;gap:12px;font:700 24px/1 BC,sans-serif;color:var(--brass);margin-bottom:16px}}.num b{{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:var(--brass);color:#1b1608}}.cream .num{{color:var(--red)}}.cream .num b{{background:var(--red);color:var(--cream)}}
.step h2{{font-size:clamp(38px,4.5vw,60px)}}.lead{{font-size:19px;margin:16px 0 22px;max-width:34em}}dl{{margin:0}}dl div{{padding:14px 0;border-top:1px solid rgba(230,201,131,.22)}}.cream dl div{{border-color:rgba(22,36,29,.2)}}dt{{font:700 24px/1.15 BC,sans-serif}}dd{{margin:3px 0 0;max-width:36em}}.night dd{{color:#d3dacf}}
.shots{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}}.shots figure{{margin:0}}.shots figure:nth-child(2){{margin-top:52px}}.ph{{border-radius:32px;padding:8px;background:linear-gradient(145deg,#d9b86f,#6d5427 30%,#2a2112 60%,#caa65b);box-shadow:0 26px 50px -18px rgba(0,0,0,.55)}}.ph img{{width:100%;height:auto;border-radius:25px;background:#050706}}figcaption{{margin-top:14px;font-size:16px;line-height:1.4;font-weight:600}}
@media(min-width:481px){{.shots .wide{{grid-column:1/-1}}}}
@media(max-width:900px){{.step{{padding:58px 0}}.step .in{{display:flex;flex-direction:column;align-items:stretch;gap:0}}.copy{{display:contents}}.shots{{order:1;width:100%;max-width:560px;margin:10px auto 30px}}dl{{order:2}}}}
@media(max-width:480px){{.shots{{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;width:auto;margin:6px -20px 12px;padding:4px 20px 22px;max-width:none}}.shots figure{{flex:0 0 74%;scroll-snap-align:center}}.shots figure:nth-child(2){{margin-top:0}}.shots .wide{{flex-basis:88%;align-self:center}}}}
</style>
{''.join(sec(i,s) for i,s in enumerate(S))}
<style>
.inst{{background:var(--felt);padding:80px 0}}.inst h2{{font-size:clamp(40px,5vw,64px)}}.inst .in>p{{font-size:19px;margin:12px 0 34px}}.ways{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr)) auto;gap:40px;align-items:start}}.ways h3{{font:700 30px/1 BC,sans-serif;margin:0 0 14px;color:var(--brass)}}.ways ol{{margin:0;padding-left:24px}}.ways li{{padding:5px 0 5px 6px;font-size:18px}}.ways li::marker{{font-weight:600;color:var(--brass)}}.qr{{text-align:center;font-size:16px;font-weight:600}}.qr img{{width:168px;height:168px;border-radius:14px;margin-bottom:10px}}.inst .btn{{margin-top:32px}}
@media(max-width:820px){{.ways{{grid-template-columns:minmax(0,1fr);gap:30px}}.qr{{display:none}}.inst{{padding:58px 0}}}}
.qa{{padding:76px 0}}.qa .in{{max-width:800px}}.qa h2{{font-size:clamp(36px,4.2vw,54px);margin-bottom:22px}}.qa h3{{font:700 25px/1.15 BC,sans-serif;margin:0 0 4px;color:var(--brass)}}.qa .q{{padding:18px 0;border-top:1px solid rgba(230,201,131,.22)}}
footer{{border-top:1px solid rgba(230,201,131,.22);padding:30px 0 44px;font-size:16px;color:#b9c4ba}}footer .in{{display:flex;flex-wrap:wrap;gap:10px 26px;align-items:center}}footer .brand{{color:var(--pale)}}footer a{{padding:8px 0}}
</style>
<section class="inst" id="install"><div class="in"><h2>Put it on your phone</h2><p>It takes under a minute, and then it opens like any other app.</p>
<div class="ways"><div><h3>iPhone or iPad</h3><ol><li>Open the app in Safari.</li><li>Tap the Share button.</li><li>Tap Add to Home Screen.</li></ol></div><div><h3>Android</h3><ol><li>Open the app in Chrome.</li><li>Tap the three dots.</li><li>Tap Add to Home screen or Install app.</li></ol></div><div class="qr"><img src="/guide/qr.png" width="360" height="360" alt="QR code that opens Ton+ Society">Scan with your phone</div></div><a class="btn" href="{APP}">Open the app</a></div></section>
<section class="qa"><div class="in"><h2>Good to know</h2>{''.join(f'<div class="q"><h3>{a}</h3><p>{b}</p></div>' for a,b in QA)}</div></section>
</main>
<footer><div class="in"><a class="brand" href="{APP}">Ton+ <em>Society</em></a><span>Players and numbers in the pictures and video are made up.</span><a href="{APP}privacy">Privacy</a><a href="{APP}terms">Terms</a></div></footer>
</body></html>'''
open('public/guide/index.html','w').write(html)
