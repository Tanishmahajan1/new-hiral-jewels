import { Reveal } from "@/components/reveal";

const timeline = [
  {
    year: "2024",
    tag: "THE BEGINNING",
    title: "A Journey That Began With a Dream",
    paragraphs: [
      "Every beautiful journey starts with a first step. In 2024, Hiral Jewels was born with a passion for timeless jewellery and a commitment to creating an experience our customers could truly trust.",
      "Our beginning was never just about jewellery. It was about creating relationships that last longer than the sparkle of a piece.",
    ],
    quote: "",
    motto: null as null | { label: string; value: string },
  },
  {
    year: "2025",
    tag: "GROWING WITH TRUST",
    title: "Every Customer Became Part of Our Story",
    paragraphs: [
      "With every customer, every order and every new design, Hiral Jewels continued to grow.",
      "Our customers inspired us to explore new designs, improve our service and keep raising our standards.",
    ],
    quote: "Every purchase became a memory. Every customer became a part of the Hiral family.",
    motto: null,
  },
  {
    year: "2026",
    tag: "A NEW CHAPTER",
    title: "Tradition Meets Modern Elegance",
    paragraphs: [
      "Today, Hiral Jewels is stepping into a new chapter. With a growing collection, a stronger digital presence and a vision for the future, we continue to bring together traditional craftsmanship and modern elegance.",
    ],
    quote: "",
    motto: { label: "Our philosophy", value: "Create beautifully. Serve honestly. Grow together." },
  },
];

const values = [
  { number: "01", title: "Purity", text: "Because trust begins with what you can believe in." },
  { number: "02", title: "Quality", text: "Because every detail matters when it becomes part of someone’s special moment." },
  { number: "03", title: "Craftsmanship", text: "Jewellery is not simply made — it is carefully crafted." },
  { number: "04", title: "Transparency", text: "Because our customers deserve honesty at every step." },
  { number: "05", title: "Trust", text: "Because for us, a relationship is more valuable than a sale." },
];

const journeyEnd = ["2024 — WE BEGAN.", "2025 — WE GREW.", "2026 — WE EVOLVED.", "TOMORROW — WE BUILD A LEGACY."];

export function OurStory() {
  return (
    <div className="wj" id="hiral-journal">
      <Reveal className="wj-header">
        <p className="ws-eyebrow centered"><span />THE HIRAL JOURNAL<span /></p>
        <h2>Not made to follow.<br /><em>Made to be remembered.</em></h2>
        <p className="wj-intro">Hiral Jewels began its journey in 2024 with a simple vision — to make jewellery more than just an accessory. Every piece is created to carry beauty, emotion, trust and a story of its own.</p>
      </Reveal>

      <div className="wj-timeline">
        {timeline.map((item, index) => (
          <Reveal key={item.year} className="wj-item" delay={index * 80}>
            <div className="wj-year">{item.year}</div>
            <div className="wj-content">
              <span className="wj-tag">{item.tag}</span>
              <h3>{item.title}</h3>
              {item.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {item.quote && <blockquote>“{item.quote}”</blockquote>}
              {item.motto && (
                <div className="wj-motto">
                  <span>{item.motto.label}</span>
                  <strong>{item.motto.value}</strong>
                </div>
              )}
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal className="wj-values">
        <div className="wj-values-heading">
          <p className="ws-eyebrow light centered"><span />WHAT WE BELIEVE IN<span /></p>
          <h3>Values that define <em>Hiral.</em></h3>
        </div>
        <div className="wj-values-grid">
          {values.map((value) => (
            <article className="wj-value-card" key={value.number}>
              <span>{value.number}</span>
              <h4>{value.title}</h4>
              <p>{value.text}</p>
            </article>
          ))}
        </div>
      </Reveal>

      <Reveal className="wj-promise">
        <p className="ws-eyebrow centered"><span />THE HIRAL PROMISE<span /></p>
        <h3>Jewellery that feels as special<br /><em>as the moment it represents.</em></h3>
        <p>Whether it is a gift for someone you love, a celebration, a wedding, a milestone or simply something beautiful for yourself, we want every Hiral Jewels experience to be memorable.</p>
        <strong>Beautiful jewellery. Honest service. Lasting trust.</strong>
      </Reveal>

      <Reveal className="wj-customers">
        <p className="ws-eyebrow centered"><span />OUR CUSTOMERS — OUR STORY<span /></p>
        <h3>Your stories are the<br /><em>most beautiful chapters.</em></h3>
        <p>Hiral Jewels is not built by jewellery alone. It is built by the people who trusted us, celebrated with us and chose us for their special moments.</p>
        <strong>Your smiles, celebrations and stories are the heart of The Hiral Journal.</strong>
      </Reveal>

      <Reveal className="wj-vision">
        <p className="ws-eyebrow centered"><span />OUR VISION<span /></p>
        <h3>From a dream in 2024<br /><em>to a legacy for tomorrow.</em></h3>
        <p>We started in 2024 with a dream. Today, we are building something much bigger — a jewellery brand people remember for its elegance, quality and trust.</p>
        <p>Our journey is still being written.</p>
        <div className="wj-journey-end">
          {journeyEnd.map((entry) => <span key={entry}>{entry}</span>)}
        </div>
        <div className="wj-signature">
          <strong>HIRAL JEWELS</strong>
          <span>More than jewellery. A story worth wearing.</span>
        </div>
      </Reveal>
    </div>
  );
}
