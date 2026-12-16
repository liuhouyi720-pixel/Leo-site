import Link from 'next/link';
import { CaseStudyToc } from '@/components/CaseStudyToc';

export default function HealthcareCaseCompetitionPage() {
  return (
    <>
      <a className="skip" href="#opening">
        Skip to the reflection
      </a>
      <header className="site wrap">
        <Link className="brand" href="/">
          Leo&apos;s Site
        </Link>
        <nav aria-label="Main navigation">
          <Link href="/who-am-i">About</Link>
          <Link href="/my-experience">Experience</Link>
          <Link href="/projects" aria-current="page">
            Projects
          </Link>
          <Link href="/perspectives">Perspectives</Link>
          <Link href="/gallery">Gallery</Link>
          <a className="resume" href="/Resume%20Houyi%20LIU.pdf" target="_blank" rel="noopener">
            Resume ↗
          </a>
        </nav>
      </header>
      <main className="wrap">
        <Link className="back" href="/projects#healthcare-case-competition">
          ← All projects
        </Link>
        <article>
          <header className="intro">
            <div className="intro-copy">
              <p className="label finalist">
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v2a5 5 0 0 0 5 5m9-7h4v2a5 5 0 0 1-5 5m-4 2v4m-4 3h8m-7 0v-3h6v3" />
                </svg>
                National finalist
              </p>
              <h1>
                Beyond the
                <br />
                <em>Financial Model</em>
              </h1>
              <p className="subtitle">
                Reflections on the Cornell–Vanderbilt Healthcare Case Competition
              </p>
              <p className="byline">
                Houyi Liu <span>·</span> Gies College of Business
              </p>
              <p className="location">
                <time dateTime="2026-11">November 2026</time> <span>·</span> Nashville, Tennessee
              </p>
            </div>
            <figure>
              <img
                src="/projects/healthcare-case-competition/images/presentation.jpg"
                alt="Our three-person team presenting our financial and strategic recommendations at Vanderbilt University."
                width={1800}
                height={1200}
                fetchPriority="high"
              />
              <figcaption>
                Presenting at the national finals, Vanderbilt University.
                <br />
                <a
                  style={{ textDecoration: 'underline', textUnderlineOffset: '0.15em' }}
                  href="https://business.vanderbilt.edu/news/2026/11/11/vanderbilt-business-and-cornell-university-case-competition-imagine-pediatrics-pediatric-healthcare/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Read the competition recap from Vanderbilt Business ↗
                </a>
              </figcaption>
            </figure>
          </header>

          <div className="reading">
            <CaseStudyToc />
            <div className="prose">
              <section id="opening">
                <h2>Stepping Outside My Comfort Zone</h2>
                <p>
                  Participating in the 2026 Cornell–Vanderbilt Healthcare Case Competition was one
                  of the most meaningful experiences of my first semester as a graduate student at
                  the University of Illinois Urbana-Champaign. Together with two teammates from the
                  Gies College of Business, I represented our university and advanced to the national
                  final round, where we presented our strategic and financial recommendations at
                  Vanderbilt University in Nashville.
                </p>
                <p>
                  Before this competition, I had never systematically studied the U.S. healthcare
                  system. The challenge pushed me well beyond my academic background in accounting
                  and business analysis. I spent considerable time learning about the structure of
                  the healthcare industry, its supply and demand dynamics, the economic incentives of
                  different stakeholders, and the challenges faced by patients, healthcare
                  providers, and insurers.
                </p>
                <p>
                  Unlike traditional classroom case studies, this competition felt much closer to
                  the complexity of real-world business problems. The case centered on Imagine
                  Pediatrics, a growing healthcare startup that provides integrated care for children
                  with special healthcare needs. It was also my first opportunity to approach
                  strategic planning from the perspective of a startup, considering not only
                  profitability but also market expansion, capital requirements, operational
                  scalability, and long-term sustainability.
                </p>
                <p>
                  The experience was intellectually rewarding, but it was also considerably more
                  challenging than I had initially anticipated.
                </p>
                <div className="photo-pair">
                  <figure>
                    <img
                      src="/projects/healthcare-case-competition/images/vanderbilt.jpg"
                      width={960}
                      height={1280}
                      loading="lazy"
                      alt="Sunlit steps between brick buildings and autumn trees at Vanderbilt University."
                    />
                    <figcaption>Autumn on Vanderbilt’s campus.</figcaption>
                  </figure>
                  <figure>
                    <img
                      src="/projects/healthcare-case-competition/images/great-room.jpg"
                      width={960}
                      height={1280}
                      loading="lazy"
                      alt="A speaker at the Vanderbilt lectern with attendees seated at round tables."
                    />
                    <figcaption>Inside the Ingram Great Room.</figcaption>
                  </figure>
                </div>
              </section>

              <section id="challenge">
                <h2>The Challenge: Having Too Much and Too Little Information</h2>
                <p>The difficulty of the competition came primarily from three aspects.</p>
                <p>
                  First, healthcare is an extraordinarily complex industry. Unlike certain
                  businesses that can be analyzed using relatively standardized financial and
                  operational frameworks, healthcare involves interactions among patients,
                  providers, insurers, regulators, and numerous other stakeholders. Pediatric
                  healthcare introduces additional complexity, as patient needs, medical
                  conditions, care intensity, and family circumstances can vary significantly.
                </p>
                <p>
                  There is no single, universally reusable financial model that can adequately
                  capture all these differences.
                </p>
                <p>
                  Second, the challenge required us to develop a market expansion strategy. This
                  meant that we had to consider not only which expansion channel the company should
                  pursue but also how differences across individual states could influence the
                  feasibility of that strategy. Demographic characteristics, insurance coverage,
                  healthcare policies, labor costs, and existing market conditions could all affect
                  the attractiveness of a particular market.
                </p>
                <p>
                  Third, and perhaps most importantly, we had both too much and too little
                  information.
                </p>
                <p>
                  This may sound contradictory. We had too much information in the sense that the
                  case introduced numerous industry-specific concepts, business variables, and
                  financial drivers that we needed to understand and incorporate into our analysis.
                  However, we simultaneously had too little information because many of those
                  variables were not supported by actual company-level operating data.
                </p>
                <p>
                  For example, understanding the importance of patient acuity is one thing;
                  determining how different levels of acuity affect the actual cost of delivering
                  care is another. Similarly, identifying a potentially attractive market does not
                  necessarily tell us how many children are clinically eligible for the
                  company&apos;s services or how many families are likely to participate.
                </p>
                <p>
                  We therefore had to develop financial assumptions and search for publicly
                  available evidence to assess their reasonableness.
                </p>
                <p>
                  This tension between analytical complexity and data availability became one of the
                  most important lessons I took away from the competition.
                </p>
              </section>

              <section id="research">
                <h2>1. Learning How to Understand an Unfamiliar Industry</h2>
                <p>
                  Perhaps the most valuable skill I developed was the ability to enter an
                  unfamiliar industry and establish a structured understanding of its business
                  environment within a limited period of time.
                </p>
                <p>
                  It was unrealistic to expect ourselves to fully understand the American
                  healthcare system within one week. Nevertheless, we needed to understand enough
                  about the industry to identify its key stakeholders, economic incentives,
                  operational constraints, and major business risks before developing meaningful
                  recommendations.
                </p>
                <p>
                  I believe this ability is particularly important in management consulting, equity
                  research, and investment analysis. Professionals in these fields cannot expect
                  every client or investment opportunity to belong to an industry they already
                  understand.
                </p>
                <p>
                  My undergraduate education was in accounting. However, the companies I may analyze
                  in the future could operate in healthcare, manufacturing, technology, financial
                  services, or entirely different industries. The challenge is not simply to
                  accumulate knowledge about every industry, but to develop a transferable approach
                  to understanding unfamiliar businesses.
                </p>
                <p>The competition also made me reconsider what research skills actually mean.</p>
                <p>
                  Initially, I viewed research largely as the ability to locate relevant information
                  through public databases, academic papers, industry reports, and online
                  resources. However, I gradually realized that finding information is only one
                  component of effective business research.
                </p>
                <p className="insight">
                  A more fundamental skill is knowing what information is needed in the first
                  place.
                </p>
                <p>
                  Before searching for a particular statistic, an analyst should understand why that
                  statistic matters, how it relates to the company&apos;s business model, and
                  whether it could materially influence the final recommendation.
                </p>
                <p>
                  After the competition, I discussed this challenge with a professor specializing in
                  managerial accounting. Our conversation helped me recognize an important
                  distinction between a case competition and an actual consulting engagement. In
                  professional consulting, analysts would typically seek access to relevant
                  internal financial and operational data from the client rather than relying
                  entirely on externally constructed assumptions.
                </p>
                <p>
                  Professional investment research and due diligence may also involve specialized
                  databases, management interviews, and industry experts, although access to
                  nonpublic information depends on the nature of the engagement and applicable
                  regulations.
                </p>
                <p>
                  This does not make independent research less important. Instead, it changes the
                  way I understand its purpose.
                </p>
                <p>
                  An effective analyst should know what information to request, where it might be
                  available, how to assess its reliability, and how to proceed when the necessary
                  information cannot be obtained.
                </p>
                <p>
                  The objective is not simply to find more information, but to turn available
                  evidence into better business decisions.
                </p>
              </section>

              <section id="model">
                <h2>2. Financial Modeling: Beyond Forecasting</h2>
                <p>
                  My primary responsibilities within the team involved financial modeling and
                  quantitative analysis. This gave me an opportunity to apply the accounting,
                  financial analysis, and industry research skills I had developed during my
                  undergraduate studies.
                </p>
                <p>
                  Our financial analysis involved developing patient-level unit economics,
                  constructing three-year financial projections, analyzing cash flows, estimating
                  funding requirements, and evaluating the financial implications of different
                  market expansion scenarios.
                </p>
                <p>
                  However, the most challenging part of financial modeling was not building the
                  Excel workbook itself.
                </p>
                <p>It was determining which assumptions should go into the model.</p>
                <p>
                  A financial forecast may appear mathematically sophisticated, but its usefulness
                  ultimately depends on whether its underlying assumptions reflect economic reality.
                </p>
                <p>
                  For example, estimating revenue requires an understanding of the company&apos;s
                  potential patient population, market penetration, enrollment rates, pricing
                  mechanisms, and contractual relationships with insurers. Estimating costs
                  requires an understanding of patient acuity, clinical staffing, care delivery
                  capacity, and operational efficiency.
                </p>
                <p>
                  Many of these factors cannot be estimated reliably through accounting knowledge
                  alone.
                </p>
                <p>
                  This experience reinforced my belief that meaningful financial modeling requires a
                  combination of industry understanding, commercial judgment, and quantitative
                  skills.
                </p>
                <p>
                  Although AI assisted me extensively throughout the modeling process, I made it a
                  priority to understand the reasoning behind the figures in our final financial
                  projections. By the time we presented our recommendations to the judges, I was
                  able to explain how individual figures were derived, how different assumptions
                  affected cash flows, and how projected cash deficits were related to the
                  company&apos;s funding requirements.
                </p>
                <p>
                  I also used sensitivity analysis, robustness testing, and Monte Carlo simulation to
                  evaluate how uncertainty in key assumptions could affect the financial outcomes.
                </p>
                <p>
                  Rather than relying exclusively on a single set of forecasts, these methods
                  allowed us to examine a broader range of possible outcomes and assess the
                  resilience of our recommendations.
                </p>
                <p>
                  One of my most important takeaways was that a financial model should not merely
                  attempt to predict the future. It should help decision-makers understand what
                  needs to be true for a particular strategy to succeed, what could cause it to
                  fail, and how much uncertainty the business can reasonably tolerate.
                </p>
                <p className="insight">
                  The ability to recognize the limitations of a model is just as important as the
                  ability to construct one.
                </p>
              </section>

              <section id="ai">
                <h2>3. Using AI as a Research and Analytical Tool</h2>
                <p>Another significant aspect of this competition was my extensive use of AI.</p>
                <p>
                  Given the complexity of the healthcare industry and the limited preparation time,
                  it would have been extremely difficult to conduct research and develop financial
                  projections at the same level of detail using entirely manual methods.
                </p>
                <p>I primarily used AI in three areas.</p>
                <h3>Building foundational industry knowledge</h3>
                <p>
                  Through extensive conversations with ChatGPT, I was able to explore unfamiliar
                  healthcare concepts, understand the relationships between different stakeholders,
                  and gradually develop a structured understanding of the industry&apos;s business
                  model.
                </p>
                <p>
                  Rather than independently searching for and reading every document from the
                  beginning, I could ask targeted questions, investigate concepts that I did not
                  understand, and progressively connect individual pieces of information.
                </p>
                <p>
                  Nevertheless, this approach was not without limitations. AI sometimes introduced
                  information that was only loosely related to my original questions, leading me
                  toward unnecessary complexity and distracting me from the central business
                  problem.
                </p>
                <p>
                  I learned that using AI effectively requires the ability to define the scope of
                  an inquiry and distinguish essential information from interesting but ultimately
                  irrelevant details.
                </p>
                <h3>Developing and evaluating financial assumptions</h3>
                <p>
                  Because we did not have access to the company&apos;s actual internal financial
                  and operating data, many of the inputs required for our financial model had to be
                  estimated.
                </p>
                <p>
                  I used AI to assist with searching and reviewing publicly available academic
                  literature, industry reports, government statistics, and other research
                  materials.
                </p>
                <p>
                  These sources informed estimates related to the size of the pediatric population
                  with complex healthcare needs, differences in potential patient populations across
                  states, total addressable market (TAM), serviceable available market (SAM), and
                  various components of patient-level unit economics.
                </p>
                <p>
                  Where possible, I attempted to cross-check assumptions against multiple sources
                  rather than relying on a single estimate.
                </p>
                <p>
                  However, this was also where I became most aware of the risks associated with
                  AI-assisted research.
                </p>
                <p>
                  An AI-generated assumption can appear highly convincing, especially when
                  accompanied by detailed calculations and references. Yet the underlying sources
                  may use different population definitions, geographic boundaries, time periods, or
                  statistical methodologies.
                </p>
                <p>
                  A figure can be factually correct within its original context while still being
                  inappropriate for a particular financial model.
                </p>
                <p>
                  Moreover, without access to actual operating data or specialized clinical
                  expertise, certain assumptions remained inherently difficult to validate.
                  Cross-checking public information could improve their reasonableness, but it
                  could not transform them into verified company-specific facts.
                </p>
                <p>
                  This distinction is something I would approach more systematically in future
                  research.
                </p>
                <h3>Implementing the financial model</h3>
                <p>
                  Once the overall financial framework, core assumptions, and unit economics had
                  been established, I used AI to implement the three-year financial projection
                  workbook.
                </p>
                <p>
                  AI handled much of the technical execution, including spreadsheet construction
                  and formula implementation. This allowed me to devote more time to designing the
                  financial logic, interpreting the results, evaluating assumptions, and developing
                  strategic recommendations.
                </p>
                <p>
                  This experience challenged my previous understanding of what it means to possess
                  a technical skill.
                </p>
                <p>
                  If AI can construct a complex financial workbook, does the ability to build that
                  workbook manually become less important?
                </p>
                <p>
                  I do not believe technical knowledge becomes unnecessary. Without understanding
                  accounting principles, financial relationships, and modeling logic, an analyst
                  would have difficulty evaluating whether an AI-generated workbook was correct.
                </p>
                <p>
                  However, AI does shift the emphasis of human work. The analyst&apos;s
                  contribution increasingly lies in defining the problem, selecting appropriate
                  methodologies, evaluating evidence, identifying errors, interpreting results, and
                  exercising independent judgment.
                </p>
                <p>
                  My experience in this competition was not that AI eliminated the need for
                  professional knowledge. Rather, it made the importance of that knowledge more
                  apparent.
                </p>
                <p className="insight">
                  AI can accelerate the production of an analysis, but the person using it remains
                  responsible for determining whether the analysis deserves to be trusted.
                </p>
              </section>

              <section id="team">
                <h2>4. Cross-Cultural and Interdisciplinary Collaboration</h2>
                <p>The competition was also a memorable experience in teamwork.</p>
                <p>
                  My two teammates and I were all newly enrolled graduate students at the Gies
                  College of Business. We met for the first time through the school&apos;s internal
                  selection process and subsequently formed a team to represent the university.
                </p>
                <p>
                  Each of us came from a different graduate program: Master of Science in Business
                  Analytics (MSBA), Master of Science in Technology Management (MSTM), and Master
                  of Science in Management (MSM).
                </p>
                <p>
                  We were international students from different countries, with different
                  educational backgrounds, perspectives, and professional strengths.
                </p>
                <p>
                  Rather than attempting to approach every problem in the same way, we divided
                  responsibilities according to our respective capabilities and worked to
                  integrate our individual contributions into a coherent strategic recommendation.
                </p>
                <p>
                  There were inevitably disagreements throughout the process. Developing a business
                  strategy involves making judgments under uncertainty, and team members do not
                  always assign the same importance to particular opportunities, risks, or
                  assumptions.
                </p>
                <p>
                  Nevertheless, constructive disagreement helped us identify weaknesses in our
                  reasoning and reconsider perspectives that we might otherwise have overlooked.
                </p>
                <p>
                  It was not until we arrived in Nashville for the final round that we fully
                  appreciated the specialized backgrounds of many of the other competitors. Many
                  finalist teams included students pursuing degrees in Healthcare Administration
                  (MHA) or Business Administration (MBA), some of whom had substantially greater
                  exposure to the healthcare industry.
                </p>
                <p>
                  As a team without specialized healthcare management training, we were particularly
                  proud to have advanced to the national final round.
                </p>
                <p>At the same time, the experience reminded me of the importance of domain expertise.</p>
                <p>
                  General business knowledge and analytical skills are highly transferable, but they
                  cannot completely substitute for years of industry-specific education and
                  experience. An accountant or financial analyst cannot reasonably be expected to
                  possess the same understanding of clinical operations or healthcare policy as a
                  trained healthcare professional.
                </p>
                <p>
                  In professional consulting and investment environments, this gap is often
                  addressed through collaboration among financial analysts, industry specialists,
                  technical experts, and experienced operating professionals.
                </p>
                <p>
                  The lesson is not that we should become experts in every field. Instead, we
                  should understand the boundaries of our own expertise, recognize when specialized
                  knowledge is needed, and learn how to integrate that knowledge into a broader
                  business analysis.
                </p>
                <figure>
                  <img
                    src="/projects/healthcare-case-competition/images/team.jpg"
                    width={1440}
                    height={1080}
                    loading="lazy"
                    alt="The three student presenters with two other attendees in a sunlit atrium."
                  />
                  <figcaption>Our team at Vanderbilt University during the national finals.</figcaption>
                </figure>
              </section>

              <section id="care">
                <h2>Rethinking the Relationship Between Profit and Patient Care</h2>
                <p>
                  Beyond professional development, the competition encouraged me to reflect more
                  deeply on the healthcare industry itself.
                </p>
                <p>
                  Long before coming to the United States, I had heard about the contradictions
                  within its healthcare system.
                </p>
                <p>
                  On the one hand, the country possesses some of the world&apos;s most advanced
                  medical technologies, research institutions, and clinical treatment capabilities.
                  On the other hand, patients often face a complicated insurance system,
                  substantial healthcare expenses, and significant barriers to accessing
                  appropriate medical services. For many families, medical expenses can become a
                  serious source of financial hardship.
                </p>
                <p>
                  This contrast raises a fundamental question: why does technological advancement
                  not necessarily translate into accessible and affordable healthcare?
                </p>
                <p>The case of Imagine Pediatrics introduced me to a different perspective.</p>
                <p>
                  Through its value-based care model, I saw how the economic interests of
                  healthcare providers and insurers could potentially be aligned with the interests
                  of patients and their families.
                </p>
                <p>
                  Instead of generating revenue simply by increasing the volume of medical services
                  delivered, value-based care seeks to create economic incentives for improving
                  patient outcomes and reducing avoidable healthcare expenditures.
                </p>
                <p>
                  For example, better coordination of medical, behavioral, and social care may help
                  patients receive appropriate support earlier, potentially preventing unnecessary
                  emergency department visits and hospitalizations.
                </p>
                <p>
                  If these improvements can be achieved without compromising clinical quality,
                  patients may experience better health outcomes, insurers may benefit from lower
                  medical expenditures, and healthcare providers may develop financially
                  sustainable businesses.
                </p>
                <p>
                  Of course, such an alignment is not automatic. It depends on appropriate
                  contractual incentives, reliable measurement of healthcare outcomes, effective
                  care delivery, and safeguards against prioritizing cost reductions over patient
                  welfare.
                </p>
                <p>This perspective also influenced our approach to financial modeling.</p>
                <p>
                  When evaluating the company&apos;s growth potential, I believed that our
                  assumptions should remain conservative enough to protect the resources necessary
                  for high-quality patient care.
                </p>
                <p>
                  The objective was not to achieve positive cash flow at any cost. Rather, it was
                  to explore how the business could become financially sustainable while remaining
                  committed to its primary responsibility: protecting and improving children&apos;s
                  health.
                </p>
                <p className="insight">
                  Financial sustainability should serve the company&apos;s healthcare mission, not
                  replace it.
                </p>
              </section>

              <section id="business">
                <h2>Where Business Students Can Make a Difference</h2>
                <p>
                  One of my strongest personal reflections from this experience concerns the role of
                  business education in addressing broader social challenges.
                </p>
                <p>
                  Improving healthcare requires continued advances in medical technology,
                  pharmaceutical research, and clinical treatment. These developments are essential
                  for making better medical outcomes possible.
                </p>
                <p>However, technological advancement alone is not sufficient.</p>
                <p>
                  How medical resources are allocated, how healthcare organizations operate, how
                  services are financed, and how economic incentives are designed are equally
                  important questions.
                </p>
                <p>
                  It was this aspect of Imagine Pediatrics that I found particularly interesting.
                  Its business model illustrates how the coordination and optimization of existing
                  healthcare resources may create value for both patients and paying customers.
                </p>
                <p>And this is precisely where I believe business students can contribute.</p>
                <p>
                  We may not be able to develop new medicines or provide clinical treatment. But we
                  can apply our understanding of accounting, finance, economics, data analysis, and
                  operations management to improve the way resources are allocated and
                  organizations make decisions.
                </p>
                <p>
                  Efficiency, in this context, is not simply about reducing expenses or maximizing
                  profit. It is also about ensuring that limited resources can generate greater
                  economic and social value.
                </p>
                <p>
                  This realization has influenced how I think about my future career. Whether I
                  eventually work in consulting, investment research, venture capital, or a
                  startup, I want to better understand how businesses create value, how financial
                  decisions shape real-world outcomes, and how commercially sustainable solutions
                  can address meaningful problems.
                </p>
                <p>
                  The experience reminded me that business is not only about understanding how
                  companies make money. It is also about understanding why certain business models
                  create value, for whom that value is created, and whether it can be sustained
                  over time.
                </p>
                <figure>
                  <img
                    src="/projects/healthcare-case-competition/images/nashville.jpg"
                    width={960}
                    height={1280}
                    loading="lazy"
                    alt="Evening traffic and the Nashville skyline at Division Street under a pink sky."
                  />
                  <figcaption>Nashville at dusk.</figcaption>
                </figure>
              </section>

              <section id="thanks">
                <h2>Acknowledgments</h2>
                <p>
                  I would like to express my sincere gratitude to Professor Ashish for his valuable
                  guidance and insights into analytical frameworks and research methods. His
                  perspectives on approaches such as robustness testing and the BCG Matrix helped
                  broaden my understanding of how these tools can support structured business
                  analysis.
                </p>
                <p>
                  I am also grateful to my two teammates for their dedication, intellectual
                  contributions, and willingness to work through the disagreements and challenges
                  we encountered throughout the competition.
                </p>
                <p>
                  Finally, I would like to thank the Gies College of Business for providing us with
                  the opportunity to represent our university, and Cornell University, Vanderbilt
                  University, and Imagine Pediatrics for organizing a competition that allowed
                  graduate students from diverse backgrounds to engage with a meaningful real-world
                  business challenge.
                </p>
                <p>
                  For me, this experience was valuable not simply because we reached the final
                  round of a national case competition, but because it challenged me to reconsider
                  what it means to be an effective analyst, how to use AI responsibly, and how
                  business knowledge can contribute to solving complex problems beyond the
                  boundaries of a traditional business school classroom.
                </p>
              </section>

              <aside className="companion">
                <p className="label">Related perspective</p>
                <Link href="/article/rethinking-american-healthcare">
                  Rethinking American Healthcare →
                </Link>
              </aside>
            </div>
          </div>
        </article>
      </main>
      <footer className="wrap">
        <Link href="/projects#healthcare-case-competition">← All projects</Link>
        <a href="#top">Back to top ↑</a>
      </footer>
    </>
  );
}
