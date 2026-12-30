import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";

import { contactSubmissionSchema, type ContactSubmissionInput } from "@/lib/contact-schema";
import { filterProjects, portfolioProjects, type ProjectCategory } from "@/lib/portfolio-data";
import { submitContact } from "@/lib/contact.functions";

const navigation = [
  ["About", "about"],
  ["Experience", "experience"],
  ["Skills", "skills"],
  ["Projects", "projects"],
  ["Education", "education"],
  ["GitHub", "github"],
  ["Writing", "blog"],
  ["Contact", "contact"],
] as const;

const focusAreas = ["AI", "Agentic AI"] as const;
const projectFilters: ProjectCategory[] = ["All", "AI", "Agentic AI", "Frontend"];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Jayalakshmi Yenamala — Developer & AI Enthusiast" },
      {
        name: "description",
        content:
          "A portfolio for Jayalakshmi Yenamala, exploring thoughtful software, AI, and agentic experiences.",
      },
      { property: "og:title", content: "Jayalakshmi Yenamala — Developer & AI Enthusiast" },
      {
        property: "og:description",
        content: "Thoughtful software, AI, and agentic experiences by Jayalakshmi Yenamala.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PortfolioPage,
});

function PortfolioPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [projectFilter, setProjectFilter] = useState<ProjectCategory>("All");
  const [openProject, setOpenProject] = useState<string | null>(null);
  const [typedText, setTypedText] = useState("thoughtful digital experiences");
  const visibleProjects = filterProjects(portfolioProjects, projectFilter);
  const callSubmit = useServerFn(submitContact);
  const contactMutation = useMutation({
    mutationFn: (input: ContactSubmissionInput) => callSubmit({ data: input }),
  });

  useEffect(() => {
    const revealNodes = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14 },
    );
    revealNodes.forEach((node) => revealObserver.observe(node));

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const current = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (current?.target.id) setActiveSection(current.target.id);
      },
      { rootMargin: "-34% 0px -55% 0px", threshold: [0.08, 0.2, 0.4] },
    );
    document.querySelectorAll<HTMLElement>("main section[id]").forEach((section) => {
      sectionObserver.observe(section);
    });

    const updateProgress = () => {
      const maximum = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maximum > 0 ? (window.scrollY / maximum) * 100 : 0;
      document.documentElement.style.setProperty("--page-progress", `${progress}%`);
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    return () => {
      revealObserver.disconnect();
      sectionObserver.disconnect();
      window.removeEventListener("scroll", updateProgress);
    };
  }, []);

  useEffect(() => {
    const phrases = ["thoughtful digital experiences", "useful AI products", "agentic workflows"];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTypedText(phrases[0] ?? "thoughtful digital experiences");
      return;
    }

    let phraseIndex = 0;
    let letterIndex = phrases[0]?.length ?? 0;
    let deleting = true;
    let timer = 0;

    const tick = () => {
      const phrase = phrases[phraseIndex] ?? phrases[0] ?? "thoughtful digital experiences";
      letterIndex += deleting ? -1 : 1;
      setTypedText(phrase.slice(0, letterIndex));

      if (deleting && letterIndex <= 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        timer = window.setTimeout(tick, 360);
        return;
      }
      if (!deleting && letterIndex >= phrase.length) {
        deleting = true;
        timer = window.setTimeout(tick, 1850);
        return;
      }
      timer = window.setTimeout(tick, deleting ? 33 : 68);
    };

    timer = window.setTimeout(tick, 1900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const cursor = document.querySelector<HTMLElement>(".custom-cursor");
    if (!cursor || window.matchMedia("(pointer: coarse)").matches) return;

    const handlePointer = (event: PointerEvent) => {
      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
      const target = event.target;
      cursor.classList.toggle(
        "is-interactive",
        target instanceof Element && Boolean(target.closest("a, button, input, textarea, summary")),
      );
    };

    document.body.classList.add("custom-cursor-active");
    window.addEventListener("pointermove", handlePointer, { passive: true });
    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("pointermove", handlePointer);
    };
  }, []);

  function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = contactSubmissionSchema.safeParse({
      name: formData.get("name"),
      email: formData.get("email"),
      message: formData.get("message"),
      website: formData.get("website"),
    });
    if (!result.success) {
      contactMutation.reset();
      setContactError(result.error.issues[0]?.message ?? "Please check the form and try again.");
      return;
    }
    setContactError("");
    contactMutation.mutate(result.data);
    event.currentTarget.reset();
  }

  const [contactError, setContactError] = useState("");

  return (
    <div className="portfolio-shell">
      <div className="page-progress" aria-hidden="true" />
      <div className="custom-cursor" aria-hidden="true" />

      <header className="site-header">
        <a className="brand" href="#home" onClick={() => setMenuOpen(false)} aria-label="Jayalakshmi Yenamala, home">
          <span className="brand-mark">JY</span>
          <span className="brand-name">jayalakshmi<span>.</span></span>
        </a>
        <button
          className={`menu-toggle${menuOpen ? " is-open" : ""}`}
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
        <nav id="primary-navigation" className={`primary-navigation${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
          {navigation.map(([label, section]) => (
            <a
              key={section}
              href={`#${section}`}
              className={activeSection === section ? "is-active" : ""}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <a className="header-cta" href="#contact">Let’s connect <span aria-hidden="true">↗</span></a>
      </header>

      <main>
        <section className="hero-section page-section" id="home" aria-labelledby="hero-title">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-orbit orbit-one" aria-hidden="true" />
          <div className="hero-orbit orbit-two" aria-hidden="true" />
          <div className="hero-content">
            <div className="eyebrow hero-eyebrow"><span className="status-dot" /> DEVELOPER · AI &amp; AGENTIC AI</div>
            <h1 id="hero-title">Hello, I’m<br /><span className="gradient-name">Jayalakshmi</span><span className="name-period">.</span></h1>
            <p className="hero-intro">I’m interested in creating <span className="typing-line" aria-hidden="true">{typedText}<span className="typing-caret" /></span><span className="sr-only">thoughtful digital experiences and useful AI products.</span></p>
            <p className="hero-subtext">Curious by nature. Intentional by design. Building toward a more human kind of technology.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#projects">Explore my work <span aria-hidden="true">↘</span></a>
              <a className="button button-quiet" href="#contact">Say hello <span aria-hidden="true">↗</span></a>
            </div>
            <div className="hero-note"><span className="note-line" /> Portfolio · 2026</div>
          </div>
          <div className="hero-art" aria-label="Abstract glowing orbit illustration">
            <div className="art-halo" />
            <div className="art-disc"><span className="disc-letter">J</span><span className="disc-spark">✳</span></div>
            <div className="art-orbit orbit-a"><span /></div>
            <div className="art-orbit orbit-b"><span /></div>
            <div className="art-signal signal-a">01 <span>CREATIVE SYSTEMS</span></div>
            <div className="art-signal signal-b">02 <span>INTELLIGENT IDEAS</span></div>
            <div className="art-cross cross-a">+</div><div className="art-cross cross-b">+</div>
          </div>
          <a className="scroll-cue" href="#about"><span className="scroll-cue-line" /> SCROLL TO EXPLORE</a>
        </section>

        <section className="page-section about-section" id="about" aria-labelledby="about-title">
          <div className="section-index reveal"><span>01</span> / ABOUT ME</div>
          <div className="about-layout">
            <div className="section-copy reveal">
              <p className="eyebrow">A LITTLE ABOUT ME</p>
              <h2 id="about-title">Technology with<br /><span className="text-muted">a human pulse.</span></h2>
            </div>
            <div className="about-detail reveal">
              <p className="lead-copy">I’m Jayalakshmi Yenamala — a developer drawn to the space where thoughtful software meets artificial intelligence.</p>
              <p>This portfolio is a starting point for my work and interests. I care about clear experiences, curious problem-solving, and AI that feels genuinely useful to people.</p>
              <a className="text-link" href="#skills">A few things I’m exploring <span aria-hidden="true">↘</span></a>
            </div>
          </div>
          <div className="about-foot reveal">
            <div className="stat-note"><span className="stat-value">8.3</span><span className="stat-label">CGPA<br />shared for education</span></div>
            <div className="stat-note"><span className="stat-value">AI</span><span className="stat-label">a growing<br />area of focus</span></div>
            <div className="about-foot-note">Thoughtful in the details.<br />Curious about what’s next.</div>
          </div>
        </section>

        <section className="page-section experience-section" id="experience" aria-labelledby="experience-title">
          <div className="section-index reveal"><span>02</span> / PROFESSIONAL EXPERIENCE</div>
          <div className="section-heading reveal">
            <div><p className="eyebrow">THE PATH SO FAR</p><h2 id="experience-title">Professional<br /><span className="text-muted">experience.</span></h2></div>
            <p className="section-aside">The next chapter starts with a clear story.</p>
          </div>
          <div className="resume-note reveal">
            <span className="resume-note-mark">✳</span>
            <div><p className="resume-note-title">The details matter.</p><p>Role titles, teams, and dates weren’t included yet. Add your résumé details to make this timeline yours — no experience has been invented here.</p></div>
            <a href="#contact" className="arrow-link" aria-label="Contact Jayalakshmi about adding experience details">↗</a>
          </div>
        </section>

        <section className="page-section skills-section" id="skills" aria-labelledby="skills-title">
          <div className="section-index reveal"><span>03</span> / TECHNICAL SKILLS</div>
          <div className="skills-layout">
            <div className="section-copy reveal"><p className="eyebrow">WHAT I’M EXPLORING</p><h2 id="skills-title">Curiosity,<br /><span className="text-muted">put to work.</span></h2><p className="section-body">Two areas I’m excited to grow in. I’ll add the rest of my technical toolkit from my résumé.</p></div>
            <div className="skill-orbit-grid">
              {focusAreas.map((skill, index) => <article className={`skill-card reveal skill-card-${index + 1}`} key={skill}>
                <span className="skill-number">0{index + 1} / FOCUS</span>
                <span className="skill-symbol" aria-hidden="true">{index === 0 ? "✳" : "↗"}</span>
                <h3>{skill}</h3>
                <p>{index === 0 ? "Artificial intelligence" : "AI agents & workflows"}</p>
                <div className="skill-scan" aria-hidden="true" />
              </article>)}
            </div>
          </div>
        </section>

        <section className="page-section projects-section" id="projects" aria-labelledby="projects-title">
          <div className="section-index reveal"><span>04</span> / FEATURED PROJECTS</div>
          <div className="section-heading reveal"><div><p className="eyebrow">IDEAS IN MOTION</p><h2 id="projects-title">Selected<br /><span className="text-muted">projects.</span></h2></div><p className="section-aside">Concept studies — clearly labeled until real project details are shared.</p></div>
          <div className="filter-row" role="group" aria-label="Filter projects">
            {projectFilters.map((filter) => <button key={filter} type="button" className={`filter-button${projectFilter === filter ? " is-selected" : ""}`} aria-pressed={projectFilter === filter} onClick={() => {setProjectFilter(filter); setOpenProject(null);}}>{filter}</button>)}
          </div>
          <div className="project-grid" aria-live="polite">
            {visibleProjects.map((project, index) => {
              const isOpen = openProject === project.id;
              return <article className={`project-card project-card-${index + 1} reveal${isOpen ? " is-expanded" : ""}`} key={project.id}>
                <div className={`project-art project-art-${project.art}`} aria-hidden="true">
                  <span className="project-orbit" /><span className="project-art-center">{project.glyph}</span><span className="project-art-index">CONCEPT / 0{index + 1}</span>
                </div>
                <div className="project-card-copy"><div className="project-meta"><span>CONCEPT STUDY</span><span>{project.category}</span></div><h3>{project.title}</h3><p>{project.summary}</p>
                  <div className="tag-row">{project.tags.map((tag) => <span className="project-tag" key={tag}>{tag}</span>)}</div>
                  <button className="project-details-button" type="button" aria-expanded={isOpen} aria-controls={`project-detail-${project.id}`} onClick={() => setOpenProject(isOpen ? null : project.id)}>{isOpen ? "Close concept" : "Explore concept"}<span aria-hidden="true">{isOpen ? "−" : "↗"}</span></button>
                  <div className="project-detail" id={`project-detail-${project.id}`} hidden={!isOpen}><p>{project.detail}</p><p className="concept-disclaimer">An original portfolio concept, not a claim of completed client work.</p></div>
                </div>
              </article>;
            })}
          </div>
          <p className="concept-caption reveal"><span className="status-dot" /> Concept work is labeled. Share your real projects when you’re ready.</p>
        </section>

        <section className="page-section education-section" id="education" aria-labelledby="education-title">
          <div className="section-index reveal"><span>05</span> / EDUCATION &amp; CERTIFICATIONS</div>
          <div className="education-layout">
            <div className="section-copy reveal"><p className="eyebrow">ALWAYS LEARNING</p><h2 id="education-title">Learning is<br /><span className="text-muted">a practice.</span></h2></div>
            <div className="education-list">
              <article className="education-card reveal"><div className="education-top"><span>ACADEMIC RECORD</span><span className="education-mark">8.3</span></div><h3>Education</h3><p>CGPA 8.3</p><p className="education-footnote">Institution, program, and dates were not provided yet.</p></article>
              <article className="education-card certificate-card reveal"><div className="education-top"><span>CERTIFICATIONS</span><span className="certificate-mark">✳</span></div><h3>Certifications</h3><p>Add verified credentials here.</p><p className="education-footnote">No certificates have been listed or invented.</p></article>
            </div>
          </div>
        </section>

        <section className="page-section github-section" id="github" aria-labelledby="github-title">
          <div className="section-index reveal"><span>06</span> / GITHUB ACTIVITY</div>
          <div className="github-panel reveal">
            <div className="github-copy"><p className="eyebrow">OPEN SOURCE &amp; BUILDING</p><h2 id="github-title">A little more<br /><span className="text-muted">in the open.</span></h2><p>A GitHub username wasn’t shared, so this space is waiting for a real profile — no made-up contribution graph.</p><a className="text-link" href="#contact">Share your GitHub profile <span aria-hidden="true">↗</span></a></div>
            <div className="github-empty" aria-hidden="true"><div className="github-symbol">{`{ }`}</div><div className="github-grid">{Array.from({ length: 49 }, (_, index) => <span key={index} className={`github-cell cell-${(index * 7 + 3) % 4}`} />)}</div><span className="github-grid-label">REAL ACTIVITY ONLY</span></div>
          </div>
        </section>

        <section className="page-section writing-section" id="blog" aria-labelledby="blog-title">
          <div className="section-index reveal"><span>07</span> / BLOG &amp; TECH ARTICLES</div>
          <div className="section-heading reveal"><div><p className="eyebrow">NOTES FROM THE EDGE</p><h2 id="blog-title">Ideas worth<br /><span className="text-muted">unpacking.</span></h2></div><p className="section-aside">Editorial drafts to shape into your own voice — not published articles.</p></div>
          <div className="article-list">
            <details className="article-row reveal"><summary><span className="article-number">01</span><span className="article-title">What makes an AI product feel genuinely useful?</span><span className="article-type">DRAFT</span><span className="article-toggle" aria-hidden="true">↗</span></summary><p className="article-excerpt">A starting idea: usefulness is less about surprise and more about trust, timing, and making the next step easier for a real person.</p></details>
            <details className="article-row reveal"><summary><span className="article-number">02</span><span className="article-title">Agentic AI, with a human in the loop</span><span className="article-type">DRAFT</span><span className="article-toggle" aria-hidden="true">↗</span></summary><p className="article-excerpt">A draft outline on how agents can take meaningful action while keeping people informed, in control, and able to correct course.</p></details>
            <details className="article-row reveal"><summary><span className="article-number">03</span><span className="article-title">Small details, calmer interfaces</span><span className="article-type">DRAFT</span><span className="article-toggle" aria-hidden="true">↗</span></summary><p className="article-excerpt">A prompt to explore how pacing, language, and thoughtful defaults can make complex software feel approachable.</p></details>
          </div>
        </section>

        <section className="page-section testimonials-section" id="testimonials" aria-labelledby="testimonials-title">
          <div className="section-index reveal"><span>08</span> / TESTIMONIALS</div>
          <div className="testimonial-card reveal"><div className="quote-mark" aria-hidden="true">“</div><div><p className="eyebrow">BETTER WHEN IT’S REAL</p><h2 id="testimonials-title">No borrowed praise.<br /><span className="text-muted">Only honest words.</span></h2><p>Verified collaborator testimonials weren’t provided, so none have been fabricated. Add approved words here when you’re ready.</p><a className="text-link" href="#contact">Send a note <span aria-hidden="true">↗</span></a></div><span className="testimonial-star" aria-hidden="true">✳</span></div>
        </section>

        <section className="page-section contact-section" id="contact" aria-labelledby="contact-title">
          <div className="section-index reveal"><span>09</span> / CONTACT</div>
          <div className="contact-layout">
            <div className="contact-copy reveal"><p className="eyebrow">HAVE A GOOD IDEA?</p><h2 id="contact-title">Let’s make<br /><span className="gradient-name">something matter.</span></h2><p>Have a question, a thoughtful challenge, or an idea you’d like to explore? I’d love to hear what you’re thinking.</p><div className="contact-status"><span className="status-dot" /> FORM MESSAGES ARE SAVED SECURELY</div></div>
            <form className="contact-form reveal" onSubmit={handleContactSubmit} noValidate aria-describedby="contact-form-status">
              <div className="form-field"><label htmlFor="contact-name">Your name</label><input id="contact-name" name="name" type="text" placeholder="How should I address you?" autoComplete="name" minLength={2} maxLength={80} required /></div>
              <div className="form-field"><label htmlFor="contact-email">Email address</label><input id="contact-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" maxLength={254} required /></div>
              <div className="form-field"><label htmlFor="contact-message">What’s on your mind?</label><textarea id="contact-message" name="message" placeholder="A few lines is perfect…" rows={4} minLength={12} maxLength={2000} required /></div>
              <div className="form-honeypot" aria-hidden="true"><label htmlFor="contact-website">Leave this field empty</label><input id="contact-website" type="text" name="website" tabIndex={-1} autoComplete="off" /></div>
              <button className="button button-primary submit-button" type="submit" disabled={contactMutation.isPending}>{contactMutation.isPending ? "Sending…" : "Send a message"}<span aria-hidden="true">↗</span></button>
              <p className="form-status" id="contact-form-status" role="status" aria-live="polite">{contactMutation.data?.success ? "Message saved securely. Thank you for reaching out." : contactMutation.data && !contactMutation.data.success ? contactMutation.data.message : contactError || (contactMutation.isError ? "Something went wrong. Please try again." : "Your message is saved securely; no reply timeframe is promised.")}</p>
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer" id="footer">
        <a className="brand footer-brand" href="#home" aria-label="Jayalakshmi Yenamala, back to top"><span className="brand-mark">JY</span><span className="brand-name">jayalakshmi<span>.</span></span></a>
        <p>Made with curiosity, intention, and a little bit of glow.</p>
        <span className="footer-copy">© {new Date().getFullYear()} Jayalakshmi Yenamala</span>
      </footer>
    </div>
  );
}
