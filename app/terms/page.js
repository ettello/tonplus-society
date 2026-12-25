import { wrap, inner, h1, h2, mute } from '../legal';
export const metadata = { title: 'Terms · Ton+ Society' };
export default function Terms() {
  return (<main style={wrap}><div style={inner}>
    <h1 style={h1}>Terms of Use</h1><p style={mute}>Ton+ Society · effective December 21, 2026</p>
    <p>By creating an account or using Ton+ Society you agree to these terms.</p>
    <h2 style={h2}>The service</h2>
    <p>Ton+ Society is a free app for scoring darts, training and friendly competition. It's provided "as is". We work to keep it running and your stats safe, but we can't promise it will always be available or error-free, and we may change or end features over time.</p>
    <h2 style={h2}>Your account</h2>
    <ul>
      <li>You must be 13 or older.</li>
      <li>Keep your PIN to yourself. You're responsible for matches confirmed with your PIN.</li>
      <li>Use your own name or a fair nickname, nothing offensive or pretending to be someone else.</li>
    </ul>
    <h2 style={h2}>Fair play</h2>
    <p>Enter scores honestly. Ratings, duels and leaderboards only mean something if everyone plays straight. We may remove scores, matches or accounts that are clearly made up or abusive.</p>
    <h2 style={h2}>Your content</h2>
    <p>Your stats and feedback are yours. You let us store and show them inside the app as described in the Privacy Policy, for example to the members you play and on the weekly board.</p>
    <h2 style={h2}>Ending things</h2>
    <p>You can delete your account at any time under You → Settings → Account & privacy. We may suspend accounts that break these terms.</p>
    <h2 style={h2}>Liability</h2>
    <p>To the extent the law allows, Ton+ Society isn't liable for indirect losses from using the app, including lost data. Darts are sharp: play safely.</p>
    <h2 style={h2}>Changes</h2>
    <p>We may update these terms; meaningful changes will be noted in the app's "What's new".</p>
    <p style={{ ...mute, marginTop: 28 }}><a href="/privacy" style={{ color: '#e6c983' }}>Privacy Policy</a></p>
  </div></main>);
}
