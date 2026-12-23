import Chart from './components/Chart.jsx'
import ForgedRequests from './components/ForgedRequests.jsx'
import GoldLedger from './components/GoldLedger.jsx'
import Snow from './components/Snow.jsx'
import { links, recognition, skills, smallerProjects } from './data.js'

const SHOTS = [
  ['live', 'Live tracking on the offline map'],
  ['blackout', 'GPS blackout, running on motion sensors'],
  ['report', 'The report, scored against real GPS'],
]

export default function App() {
  return (
    <>
      <Snow />
      <a className="skip" href="#work">Skip to projects</a>

      <header className="hero">
        <div className="intro">
          <nav aria-label="Main">
            <a href="#work">Projects</a>
            <a href="#experience">Experience</a>
            <a href="#contact">Contact</a>
          </nav>
          <div>
            <h1>Hemesh Prasad Sreedhar</h1>
            <p className="lead">I build backends, apps and the infrastructure under them. Then I try to prove myself wrong.</p>
            <p>Software intern on the DevOps track at GyanMatrix, and a third-year computer science student at SKCET, Coimbatore.</p>
            <div className="actions">
              <a className="primary" href={links.resume}>View resume</a>
              <a className="quiet" href={links.github}>GitHub</a>
              <a className="quiet" href={links.linkedin}>LinkedIn</a>
            </div>
          </div>
          <p className="aside">Dead reckoning is how sailors worked out where they were with no land in sight: last known position, speed and heading. My project <a href="#naviator">Naviator</a> does it for vehicles, with a phone. The chart is a simplified simulation.</p>
        </div>
        <Chart />
      </header>

      <main id="work">
        <section className="project shoal" id="fairgram">
          <div className="story">
            <h2>FairGram</h2>
            <p className="what">One gold ledger that both sides sign.</p>
            <p>Jewellers hand gold to goldsmiths on trust, and each keeps their own notes. When a piece comes back light, there is nothing to settle it with. In FairGram an entry counts only when both people confirm it, and nothing can be edited or deleted.</p>
            <p>The hard decision was keeping AI away from the arithmetic. A tested engine does the maths in whole milligrams. The AI only explains the result, and if its reply contains a number it wasn&rsquo;t given, the server throws the reply away.</p>
            <p>I led a team of three and wrote the backend and the core of the app. It runs on the web and Android, in four languages with voice, with 517 app tests.</p>
            <p className="stack">Flutter, Supabase, PostgreSQL, Edge Functions, Lyzr, Sarvam AI</p>
            <p className="go"><a href="https://hemesh283.github.io/fairgram/">Open the live app</a><a href="https://github.com/hemesh283/fairgram">Read the code</a></p>
          </div>
          <GoldLedger />
        </section>

        <section className="project flip" id="catalog">
          <div className="story">
            <h2>Product Catalog API</h2>
            <p className="what">A small API, taken seriously all the way down.</p>
            <p>My internship project: a FastAPI service with PostgreSQL, a cache and rate limiter I wrote by hand, JWT login with admin and user roles, and a reverse proxy in front, all running in Docker.</p>
            <p>I put Apache next to nginx to compare them, and my rate limiter stopped working. By default Apache adds the real address after whatever the client claims, and the API read the claim. Anyone could dodge the limit by inventing a new IP for each request. Now the proxy overwrites the header.</p>
            <p>84 tests cover it, including expired and forged tokens.</p>
            <p className="stack">FastAPI, PostgreSQL, Docker Compose, Nginx, Apache, pytest</p>
            <p className="go"><a href="https://github.com/hemesh283/Product-Catalog-API">Read the code</a></p>
          </div>
          <ForgedRequests />
        </section>

        <section className="naviator shoal" id="naviator">
          <div className="story">
            <h2>Naviator</h2>
            <p className="what">Keeps your position moving when GPS disappears.</p>
            <p>An offline Android app for tunnels, basements and dense streets. It works from the phone&rsquo;s motion sensors alone, using a Kalman filter with a small neural network as an assistant.</p>
          </div>
          <div className="shots">
            {SHOTS.map(([file, caption]) => (
              <figure key={file}>
                <img src={`/img/naviator-${file}.webp`} alt={caption} width="540" height="1170" loading="lazy" />
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </div>
          <div className="story">
            <h3>The result we took back</h3>
            <p>Our first benchmark looked excellent. Then an audit found the evaluation code was leaking the true heading into the estimate. We fixed it, ran all 288 tests again and withdrew the headline number.</p>
            <p>The honest results showed plain physics beating our neural network at most outage lengths, so physics is what the app ships with. On drives it had never seen, median drift was 6.9% of the distance after 10 seconds without GPS, and 14.1% after 30.</p>
            <p>I rebuilt the app&rsquo;s interface, put the trained model on the phone, and simulated walking motion.</p>
            <p className="stack">Kotlin, Jetpack Compose, PyTorch, ONNX Runtime, MapLibre</p>
            <p className="go"><a href="https://github.com/hemesh283/Naviator">Read the code</a></p>
          </div>
        </section>

        <section className="smaller">
          <h2>Smaller builds</h2>
          <div className="pair">
            {smallerProjects.map((p) => (
              <article key={p.name}>
                <h3>{p.name}</h3>
                <p>{p.text}</p>
                <p className="stack">{p.stack}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="record" id="experience">
          <div>
            <h2>Experience</h2>
            <h3>Software Intern, DevOps track</h3>
            <p className="when">GyanMatrix Technologies, Coimbatore. November 2026 to now.</p>
            <p>I learn one layer at a time and build it into the same project: caching and rate limiting, containers, reverse proxies, databases and indexing, then authentication. Each piece gets reviewed with my mentor.</p>
            <h3>B.E. Computer Science and Engineering</h3>
            <p className="when">Sri Krishna College of Engineering and Technology. 2024 to 2028.</p>
            <p>CGPA 8.4 out of 10.</p>
            <h2 className="spaced">What I work with</h2>
            <dl className="skills">
              {skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </div>
          <div>
            <h2>Recognition</h2>
            <ul>
              {recognition.map((r) => <li key={r.title}><h3>{r.title}</h3><p>{r.detail}</p></li>)}
            </ul>
          </div>
        </section>
      </main>

      <footer id="contact">
        <h2>Say hello</h2>
        <p>Ask me about any of these projects, or tell me what you&rsquo;re building. Email is the quickest way to reach me.</p>
        <p className="mail"><a href={`mailto:${links.email}`}>{links.email}</a></p>
        <p className="go"><a href={links.linkedin}>LinkedIn</a><a href={links.github}>GitHub</a><a href={links.resume}>Resume</a></p>
      </footer>
    </>
  )
}