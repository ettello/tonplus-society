import { wrap, inner, h1, h2, mute } from '../legal';
export const metadata = { title: 'Privacy Policy · Ton+ Society' };
export default function Privacy() {
  return (<main style={wrap}><div style={inner}>
    <h1 style={h1}>Privacy Policy</h1><p style={mute}>Ton+ Society · effective December 25, 2026</p>
    <p>Ton+ Society is a free darts scoring and training app. This page explains what we collect, why, and the choices you have. We keep it short and plain.</p>
    <h2 style={h2}>What we collect</h2>
    <ul>
      <li><b>Your account:</b> email, display name, country, experience level, and your 4-digit PIN. The PIN is stored scrambled (hashed); nobody can read it, including us.</li>
      <li><b>Your darts:</b> matches, scores, averages, ratings, drill results, duels and weekly board scores.</li>
      <li><b>Your device:</b> a random device ID so your account stays signed in on one device, and, if you turn them on, a notification address from your browser plus your time zone and reminder time.</li>
      <li><b>Usage counts:</b> totals such as how many games of each type were played each day. These carry no name or email.</li>
      <li><b>Crash reports:</b> technical error messages with no personal details, so we can fix bugs.</li>
      <li><b>Feedback:</b> anything you send through the feedback button or the survey, with your email if you're signed in.</li>
    </ul>
    <h2 style={h2}>How we use it</h2>
    <p>To run the app: keep your stats, sync them across your devices, rate matches, show leaderboards and duels, send the notifications you turned on, and fix problems. If you ticked "Send me Ton+ news" we may email you occasional updates; you can stop that any time.</p>
    <h2 style={h2}>What others can see</h2>
    <p>Members you play can see your name, ranks and match results. Friends you've accepted can play a bot that throws like you. It uses a short summary of how you score, finish and play Cricket, never your match history, and you can switch it off under You → Settings → What friends see. Your name and best score appear on the weekly board unless you choose "Hide me from the board". Your PIN is never shared, and your email is never shown on anyone else's screen (their app does use it behind the scenes to know which player is you).</p>
    <h2 style={h2}>Who stores it</h2>
    <p>Your data is stored with Supabase (database) and the app is hosted on Vercel. Notifications go through your browser's own push service. We don't sell your data and we don't use advertising trackers.</p>
    <h2 style={h2}>Your choices</h2>
    <ul>
      <li>Delete your account any time: You → Settings → Account & privacy → Delete my account. This removes your account, stats, duels and board scores. Matches you played with others stay in our records as "Former member". Phones you played on may still show your name in the matches saved there. We keep a few locked backup copies in case something breaks; a deleted account is not put back from one.</li>
      <li>Turn notifications off in Settings, hide yourself from the weekly board, or stop friends playing your bot.</li>
      <li>Ask us a question or for a copy of your data with the feedback button in the app.</li>
    </ul>
    <h2 style={h2}>Age</h2>
    <p>Ton+ Society is for people 13 and older.</p>
    <h2 style={h2}>Changes</h2>
    <p>If this policy changes in a meaningful way, we'll note it in the app's "What's new".</p>
  </div></main>);
}
