import Link from 'next/link';
import { ThesisChart, ThesisToc } from '@/components/ThesisInteractive';

export default function GreenMaThesisPage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to case study
      </a>
      <header className="site-header wrap">
        <Link className="brand" href="/">
          Leo&apos;s Site
          <span className="brand-dot" aria-hidden="true">
            .
          </span>
        </Link>
        <nav aria-label="Main navigation">
          <Link href="/who-am-i">About</Link>
          <Link href="/my-experience">Experience</Link>
          <Link href="/projects" aria-current="page">
            Projects
          </Link>
          <Link href="/perspectives">Perspectives</Link>
          <Link href="/gallery">Gallery</Link>
          <a className="nav-resume" href="/Resume%20Houyi%20LIU.pdf" target="_blank" rel="noopener">
            Resume ↗
          </a>
        </nav>
      </header>

      <main id="main">
        <div className="wrap breadcrumb">
          <Link href="/projects">← All projects</Link>
          <span>Research / Accounting &amp; sustainability</span>
        </div>

        <section className="hero wrap" aria-labelledby="title">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="small-dot" aria-hidden="true" /> Undergraduate thesis · 2026
            </p>
            <h1 id="title">
              When green
              <br />
              acquisitions <em>deliver.</em>
            </h1>
            <p className="hero-deck">What turns an earnings commitment into an outcome?</p>
            <p className="hero-description">
              A case study of Zhongyuan Environmental Protection&apos;s acquisition of Zhengzhou
              Sewage Purification Company—and the mechanisms behind its strong
              performance-commitment fulfillment.
            </p>
            <div className="actions">
              <a className="button primary" href="#evidence">
                Explore the findings <span aria-hidden="true">↓</span>
              </a>
              <a
                className="text-link"
                href="/projects/green-ma-thesis/green-ma-performance-commitments-zh.pdf"
                target="_blank"
                rel="noopener"
              >
                Read original thesis ↗
                <span className="sr-only"> (Chinese PDF, opens in a new tab)</span>
              </a>
            </div>
            <div className="byline">
              <span>
                <strong>Houyi Liu</strong>
                <br />
                School of Accounting, SWUFE
              </span>
              <span>
                March 2026
                <br />
                English research overview
              </span>
            </div>
          </div>

          <div
            className="hero-study"
            aria-label="Research framework: policy, assets, integration, and contracts support commitment fulfillment"
          >
            <div className="study-top">
              <span>THE RESEARCH QUESTION</span>
              <span>01 / 04</span>
            </div>
            <p className="study-question">
              Beyond the promise.
              <br />
              Inside the mechanism.
            </p>
            <div className="mechanism-orbit" aria-hidden="true">
              <div className="orbit-ring ring-one" />
              <div className="orbit-ring ring-two" />
              <span className="orbit-node node-policy">
                01
                <br />
                <b>Policy</b>
              </span>
              <span className="orbit-node node-assets">
                02
                <br />
                <b>Assets</b>
              </span>
              <span className="orbit-core">
                Commitment
                <br />
                <em>→</em>
                <br />
                Fulfillment
              </span>
              <span className="orbit-node node-integration">
                03
                <br />
                <b>Integration</b>
              </span>
              <span className="orbit-node node-contracts">
                04
                <br />
                <b>Contracts</b>
              </span>
            </div>
            <div className="study-bottom">
              <span>ONE TRANSACTION</span>
              <span>FOUR CONNECTED LENSES</span>
            </div>
          </div>
        </section>

        <div className="facts wrap" aria-label="Study at a glance">
          <div>
            <span className="fact-label">Case</span>
            <strong>Wastewater utilities</strong>
            <small>Zhengzhou, China</small>
          </div>
          <div>
            <span className="fact-label">Transaction</span>
            <strong>100% equity acquisition</strong>
            <small>Completed in March 2023</small>
          </div>
          <div>
            <span className="fact-label">Commitment period</span>
            <strong>2023–2025</strong>
            <small>Fulfillment evidence: 2023–2024</small>
          </div>
          <div>
            <span className="fact-label">Method</span>
            <strong>Longitudinal case study</strong>
            <small>Qualitative + quantitative analysis</small>
          </div>
        </div>

        <div className="reading-layout wrap">
          <ThesisToc />

          <div className="article-body">
            <section id="question" className="article-section">
              <p className="eyebrow">01 / The question</p>
              <h2>
                Why were the promises
                <br />
                more than met?
              </h2>
              <p className="lead">
                In an acquisition, a performance commitment sets an earnings target for the acquired
                business. Meeting that target is an outcome. Explaining why it was met is the
                research question.
              </p>
              <p>
                My thesis examines a wastewater utility transaction in which the target&apos;s
                reported net profit exceeded its commitments in both observed years. I trace the deal
                from its operating context and contract design to post-acquisition performance, then
                connect the financial evidence to four possible mechanisms.
              </p>
              <div className="research-question">
                <span>Guiding question</span>
                <p>
                  How do policy support, stable assets, operational integration, and contractual
                  safeguards work together to support high fulfillment?
                </p>
              </div>
              <p>
                The study combines a longitudinal case narrative with quantitative analysis of
                policy-related earnings, revenue variability, and acquisition performance. Its
                evidence comes from the disclosures and research sources assembled in the thesis.{' '}
                <a
                  className="citation"
                  href="/projects/green-ma-thesis/green-ma-performance-commitments-zh.pdf#page=9"
                  target="_blank"
                  rel="noopener"
                >
                  §1.4 · PDF p. 9 ↗
                </a>
              </p>
            </section>

            <section id="evidence" className="article-section">
              <p className="eyebrow">02 / The evidence</p>
              <h2>Two years above target.</h2>
              <p>
                The target company exceeded the committed net profit in 2023 and 2024. The
                comparison below uses the figures reported in §3.3.2 of the thesis, converted from
                RMB ten-thousands to RMB millions.
              </p>
              <ThesisChart />
              <p className="margin-note">
                <strong>Keep the scope in view.</strong> The contractual period extends through 2025,
                but the fulfillment results presented here cover only 2023 and 2024. These are
                target-company figures; they should not be confused with the listed group&apos;s
                financial indicators.
              </p>
            </section>

            <section id="mechanisms" className="article-section">
              <p className="eyebrow">03 / Four mechanisms</p>
              <h2>A result with several foundations.</h2>
              <p>
                The thesis proposes a connected explanation: a supportive environment and
                predictable utility operations provide the base, while integration and contractual
                discipline shape execution.
              </p>
              <div className="mechanism-grid">
                <article>
                  <span className="mechanism-number">01 / POLICY</span>
                  <h3>A supportive environment</h3>
                  <p>
                    Environmental priorities, tax-related benefits, and government support help
                    sustain the operating environment. The thesis treats these as support for
                    earnings, rather than a complete explanation of profit generation.
                  </p>
                  <a
                    className="citation"
                    href="/projects/green-ma-thesis/green-ma-performance-commitments-zh.pdf#page=18"
                    target="_blank"
                    rel="noopener"
                  >
                    §4.1 · PDF pp. 18–19 ↗
                  </a>
                </article>
                <article>
                  <span className="mechanism-number">02 / ASSETS</span>
                  <h3>Demand that persists</h3>
                  <p>
                    Wastewater treatment serves an essential urban need. Long-term service
                    arrangements and predictable demand make revenues easier to anticipate. Peer
                    revenue variability provides indirect evidence of the sector&apos;s stability.
                  </p>
                  <a
                    className="citation"
                    href="/projects/green-ma-thesis/green-ma-performance-commitments-zh.pdf#page=20"
                    target="_blank"
                    rel="noopener"
                  >
                    §4.2 · PDF pp. 20–21 ↗
                  </a>
                </article>
                <article>
                  <span className="mechanism-number">03 / INTEGRATION</span>
                  <h3>Scale needs execution</h3>
                  <p>
                    Combining regional water operations can expand capacity and spread costs. The
                    evidence is mixed over time: treatment volume rises after the acquisition, while
                    unit costs and management expenses also require attention.
                  </p>
                  <a
                    className="citation"
                    href="/projects/green-ma-thesis/green-ma-performance-commitments-zh.pdf#page=22"
                    target="_blank"
                    rel="noopener"
                  >
                    §4.3 · PDF pp. 22–25 ↗
                  </a>
                </article>
                <article>
                  <span className="mechanism-number">04 / CONTRACTS</span>
                  <h3>Targets grounded in operations</h3>
                  <p>
                    Relatively measured profit targets, compensation provisions, and impairment
                    testing constrain downside risk. The thesis sees these safeguards as a
                    foundation for fulfillment, not its main source of outperformance.
                  </p>
                  <a
                    className="citation"
                    href="/projects/green-ma-thesis/green-ma-performance-commitments-zh.pdf#page=25"
                    target="_blank"
                    rel="noopener"
                  >
                    §4.4 · PDF pp. 25–26 ↗
                  </a>
                </article>
              </div>
              <blockquote>
                Strong fulfillment becomes more understandable when the commitment fits the asset—and
                integration supports the operating plan.
                <cite>Editorial synthesis of the thesis&apos;s four-mechanism framework</cite>
              </blockquote>
            </section>

            <section id="evaluation" className="article-section">
              <p className="eyebrow">04 / Beyond fulfillment</p>
              <h2>A profit target is only one test.</h2>
              <p>
                Meeting an earnings promise does not, on its own, establish that an acquisition
                creates lasting value. The thesis adds three complementary perspectives.
              </p>
              <div className="lens-list">
                <article>
                  <span className="lens-tag">DuPont</span>
                  <div>
                    <h3>Where do shareholder returns come from?</h3>
                    <p>
                      Decompose return on equity into profitability, asset turnover, and leverage.
                      This separates operating improvement from changes in the capital structure.
                    </p>
                  </div>
                </article>
                <article>
                  <span className="lens-tag">EVA</span>
                  <div>
                    <h3>Do earnings cover the cost of capital?</h3>
                    <p>
                      Economic value added subtracts capital costs from after-tax operating profit.
                      The thesis reports improvement in 2023–2024 using an assumed weighted average
                      cost of capital of 5.44%.
                    </p>
                  </div>
                </article>
                <article>
                  <span className="lens-tag">CAR</span>
                  <div>
                    <h3>How did the market respond?</h3>
                    <p>
                      A market-adjusted event study examines abnormal returns over a −10 to +10
                      trading-day window. The thesis describes an initial positive response followed
                      by a retreat; this measures investor reaction, not a causal estimate of
                      lasting value.
                    </p>
                  </div>
                </article>
              </div>
              <p className="source-line">
                Methods and interpretation:{' '}
                <a
                  href="/projects/green-ma-thesis/green-ma-performance-commitments-zh.pdf#page=27"
                  target="_blank"
                  rel="noopener"
                >
                  Chapter 5 · PDF pp. 27–34 ↗
                </a>
              </p>
            </section>

            <section id="takeaways" className="article-section">
              <p className="eyebrow">05 / What I take from it</p>
              <h2>
                Read the outcome.
                <br />
                Question the mechanism.
              </h2>
              <div className="takeaway">
                <span>01</span>
                <p>
                  <strong>Start with the asset&apos;s economics.</strong> Essential demand and
                  long-term service arrangements matter when assessing whether a commitment is
                  realistic.
                </p>
              </div>
              <div className="takeaway">
                <span>02</span>
                <p>
                  <strong>Separate a safeguard from a growth driver.</strong> Contractual
                  protections can limit losses; operational integration must still do the work of
                  creating value.
                </p>
              </div>
              <div className="takeaway">
                <span>03</span>
                <p>
                  <strong>Use more than one performance lens.</strong> Pair profit fulfillment with
                  operating efficiency, capital costs, and the timing of market expectations.
                </p>
              </div>
              <div className="limits">
                <h3>What this case can—and cannot—tell us</h3>
                <p>
                  This is a single-case explanation based on the thesis&apos;s assembled disclosures
                  and financial analysis. It does not establish a general causal effect of green
                  M&amp;A. The original study identifies limited sample breadth, the absence of
                  large-sample testing, and a short-to-medium observation horizon as constraints.
                </p>
                <p>
                  Future work could compare cases across sectors, test mechanisms with a larger
                  dataset, and follow performance beyond the commitment period.{' '}
                  <a
                    href="/projects/green-ma-thesis/green-ma-performance-commitments-zh.pdf#page=39"
                    target="_blank"
                    rel="noopener"
                  >
                    §7.2 · PDF p. 39 ↗
                  </a>
                </p>
              </div>
            </section>

            <section id="paper" className="article-section paper-section">
              <p className="eyebrow">06 / The original research</p>
              <h2>Go to the source.</h2>
              <div className="paper-card">
                <a
                  className="paper-preview"
                  href="/projects/green-ma-thesis/green-ma-performance-commitments-zh.pdf#page=4"
                  target="_blank"
                  rel="noopener"
                  aria-label="Open the thesis at its English abstract"
                >
                  <img
                    src="/projects/green-ma-thesis/assets/abstract-preview.webp"
                    alt="English abstract page from the original undergraduate thesis"
                    width={707}
                    height={1000}
                    loading="lazy"
                  />
                </a>
                <div>
                  <p className="eyebrow">Undergraduate thesis</p>
                  <h3>
                    Mechanisms Behind High Performance-Commitment Fulfillment in Green M&amp;A
                  </h3>
                  <p>
                    A case study of Zhongyuan Environmental Protection&apos;s acquisition of
                    Zhengzhou Sewage Purification Company.
                  </p>
                  <dl>
                    <div>
                      <dt>Author</dt>
                      <dd>Houyi Liu</dd>
                    </div>
                    <div>
                      <dt>Institution</dt>
                      <dd>Southwestern University of Finance and Economics</dd>
                    </div>
                    <div>
                      <dt>Document</dt>
                      <dd>45 pages · Chinese, with an English abstract · 1.01 MiB PDF</dd>
                    </div>
                  </dl>
                  <div className="actions">
                    <a
                      className="button primary"
                      href="/projects/green-ma-thesis/green-ma-performance-commitments-zh.pdf"
                      target="_blank"
                      rel="noopener"
                    >
                      Open thesis ↗
                    </a>
                    <a
                      className="text-link"
                      href="/projects/green-ma-thesis/green-ma-performance-commitments-zh.pdf"
                      download
                    >
                      Download PDF ↓
                    </a>
                  </div>
                </div>
              </div>
              <p className="source-line">
                This page is an English overview, not a full translation. Numbers and findings are
                drawn from the supplied thesis. Section links use PDF file-page numbers; the
                document&apos;s printed pagination differs. The original PDF is preserved unchanged.
              </p>
            </section>
          </div>
        </div>
      </main>

      <footer className="wrap page-footer">
        <Link className="brand" href="/">
          Leo&apos;s Site.
        </Link>
        <Link href="/projects">← Back to all projects</Link>
        <a href="#main">Back to top ↑</a>
      </footer>
    </>
  );
}
