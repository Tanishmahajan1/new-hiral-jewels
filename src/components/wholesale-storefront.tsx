"use client";

import Image from "next/image";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Check, Gem, Mail, MapPin, Menu,
  Minus, PackageCheck, Phone, Plus, Search, ShieldCheck, ShoppingBag, Trash2, Truck, X,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { Reveal } from "@/components/reveal";
import { SocialLinks } from "@/components/social-links";
import { OurStory } from "@/components/our-story";
import { formatINR, type ProductRecord, type SettingsRecord } from "@/lib/wholesale";

type BagItem = { product: ProductRecord; quantity: number };

export default function WholesaleStorefront({ products, settings }: { products: ProductRecord[]; settings: SettingsRecord }) {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [bag, setBag] = useState<BagItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [selected, setSelected] = useState<ProductRecord | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [bagOpen, setBagOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState("");
  const [enquiryNumber, setEnquiryNumber] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSending, setContactSending] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem("hiral-wholesale-bag");
        if (saved) setBag(JSON.parse(saved) as BagItem[]);
      } catch { /* Ignore unavailable or invalid local storage. */ }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => { if (hydrated) localStorage.setItem("hiral-wholesale-bag", JSON.stringify(bag)); }, [bag, hydrated]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);
  const overlay = Boolean(selected || bagOpen || menuOpen);
  useEffect(() => {
    document.body.style.overflow = overlay ? "hidden" : "";
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setSelected(null); setBagOpen(false); setMenuOpen(false); }
    };
    window.addEventListener("keydown", escape);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", escape); };
  }, [overlay]);

  const categories = ["All", ...Array.from(new Set(products.map((product) => product.category)))];
  const visible = useMemo(() => products.filter((product) => {
    const categoryMatch = filter === "All" || product.category === filter;
    const text = `${product.name} ${product.category} ${product.material} ${product.stone}`.toLowerCase();
    return categoryMatch && text.includes(query.trim().toLowerCase());
  }), [products, filter, query]);
  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);
  const bagTotal = bag.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const whatsappText = encodeURIComponent(`Hello Hiral Jewels, I would like a wholesale quote for:\n${bag.map((item) => `• ${item.product.name} — ${item.quantity} pcs`).join("\n") || "Nose pins and baby tops"}\nPlease share availability and delivery details.`);
  const social = { instagram: settings.instagramUrl, facebook: settings.facebookUrl, youtube: settings.youtubeUrl, whatsappHref: `https://wa.me/${settings.whatsapp}?text=${whatsappText}` };

  const openProduct = (product: ProductRecord) => { setSelected(product); setQuantity(product.moq); };
  const addToBag = (product: ProductRecord, amount = product.moq) => {
    setBag((current) => {
      const existing = current.find((item) => item.product.id === product.id);
      if (existing) return current.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + amount } : item);
      return [...current, { product, quantity: amount }];
    });
    setSelected(null); setToast(`${product.name} added to your enquiry bag`);
  };
  const updateQuantity = (id: number, quantityValue: number, moq: number) => {
    setBag((current) => current.map((item) => item.product.id === id ? { ...item, quantity: Math.max(moq, Math.min(100000, quantityValue)) } : item));
  };
  const closeMenuAndScroll = () => setMenuOpen(false);

  const submitBag = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSending(true); setFormError("");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: data.get("name"), businessName: data.get("business"), email: data.get("email"),
          phone: data.get("phone"), city: data.get("city"), message: data.get("message"),
          items: bag.map((item) => ({ productId: item.product.id, quantity: item.quantity })),
        }),
      });
      const result = await response.json() as { enquiry?: { enquiryNumber: string }; error?: string };
      if (!response.ok) throw new Error(result.error || "Could not send your enquiry.");
      setEnquiryNumber(result.enquiry!.enquiryNumber); setBag([]); form.reset();
    } catch (error) { setFormError(error instanceof Error ? error.message : "Could not send your enquiry."); }
    finally { setSending(false); }
  };

  const submitContact = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setContactSending(true); setContactMessage("");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerName: data.get("name"), email: data.get("email"), phone: data.get("phone"), businessName: data.get("business"), message: data.get("message"), items: [] }),
      });
      const result = await response.json() as { enquiry?: { enquiryNumber: string }; error?: string };
      if (!response.ok) throw new Error(result.error || "Could not send your message.");
      setContactMessage(`Thank you. Your enquiry ${result.enquiry!.enquiryNumber} has been received.`); form.reset();
    } catch (error) { setContactMessage(error instanceof Error ? error.message : "Could not send your message."); }
    finally { setContactSending(false); }
  };

  return (
    <>
      <div className="ws-announcement"><div className="ws-announcement-main"><span>{settings.announcement}</span><a href={`tel:${settings.phone.replace(/\s/g, "")}`}><Phone size={12} /> {settings.phone}</a></div><SocialLinks {...social} variant="bar" /></div>
      <header className="ws-header">
        <div className="ws-header-inner">
          <a href="#top" className="ws-brand" aria-label="Hiral Jewels home">
            <Image src="/images/hiral-logo.png" alt="" width={50} height={50} priority />
            <span><strong>HIRAL JEWELS</strong><small>WHOLESALE COLLECTION</small></span>
          </a>
          <nav className="ws-nav" aria-label="Main navigation"><a href="#collection">Collection</a><a href="#why-us">Why Hiral</a><a href="#story">Our story</a><a href="#contact">Contact</a></nav>
          <div className="ws-header-actions">
            <a className="ws-whatsapp-icon" href={`https://wa.me/${settings.whatsapp}?text=${whatsappText}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><FaWhatsapp size={19} /></a>
            <button className="ws-bag-button" onClick={() => setBagOpen(true)}><ShoppingBag size={18} /><span>Enquiry bag</span><b>{bag.length}</b></button>
            <button className="ws-menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={23} /></button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="ws-hero">
          <div className="ws-hero-copy">
            <Reveal><div className="ws-eyebrow"><span />{settings.heroEyebrow}</div><h1>{settings.heroTitle}<br /><em>{settings.heroItalic}</em></h1><p>{settings.heroDescription}</p><div className="ws-hero-buttons"><a href="#collection" className="ws-button ws-button-dark">Explore collection <ArrowRight size={16} /></a><a href="#contact" className="ws-text-link">Become a stockist <ArrowUpRight size={15} /></a></div></Reveal>
            <div className="ws-hero-trust"><span><BadgeCheck size={16} /> Quality checked</span><span><Truck size={16} /> Pan-India dispatch</span><span><Gem size={16} /> Retailer-first pricing</span></div>
          </div>
          <div className="ws-hero-visual">
            <Image src="/images/nose-editorials.jpg" alt="Woman wearing traditional Indian gold nose jewellery" fill priority sizes="(max-width: 800px) 100vw, 48vw" className="ws-hero-image" />
            <div className="ws-hero-overlay" />
            <div className="ws-hero-card"><span>THE EVERYDAY EDIT</span><strong>Nose pins & baby tops</strong><small>Small pieces. Beautiful possibilities.</small></div>
            <div className="ws-hero-stamp"><span>H</span><small>CRAFTED<br />WITH CARE</small></div>
          </div>
        </section>

        <div className="ws-value-strip"><div><span>NOSE PINS</span><i>✦</i><span>BABY TOPS</span><i>✦</i><span>WHOLESALE PRICING</span><i>✦</i><span>QUALITY ASSURED</span><i>✦</i><span>MADE FOR RETAILERS</span></div></div>

        <section className="ws-section ws-catalog" id="collection">
          <Reveal className="ws-section-heading"><div><div className="ws-eyebrow"><span />THE WHOLESALE COLLECTION</div><h2>Find your next<br /><em>bestseller.</em></h2></div><p>Explore our latest nose pins and baby tops. Add your favourites to an enquiry bag and we’ll help with pricing, availability and delivery.</p></Reveal>
          <Reveal className="ws-catalog-tools" delay={80}>
            <div className="ws-filters">{categories.map((category) => <button key={category} className={filter === category ? "active" : ""} onClick={() => setFilter(category)}>{category}</button>)}</div>
            <label className="ws-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search designs…" aria-label="Search products" />{query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={14} /></button>}</label>
          </Reveal>
          <div className="ws-product-grid">
            {visible.map((product, index) => <Reveal key={product.id} delay={(index % 3) * 80} className="ws-product-reveal"><article className="ws-product-card">
              <button className="ws-product-image" onClick={() => openProduct(product)} aria-label={`View ${product.name}`}>
                {product.image ? <Image src={product.image} alt={product.name} fill unoptimized sizes="(max-width: 650px) 50vw, 33vw" /> : <span className="ws-image-placeholder"><Gem size={32} />Image coming soon</span>}
                {product.featured && <span className="ws-product-badge">Bestseller</span>}
                <span className="ws-view-piece">View piece <ArrowUpRight size={15} /></span>
              </button>
              <div className="ws-product-info"><span className="ws-product-category">{product.category} · {product.material}</span><button className="ws-product-title" onClick={() => openProduct(product)}>{product.name}</button><p>{product.stone || "Thoughtfully finished for everyday wear"}</p><div className="ws-product-meta"><div><strong>{formatINR(product.price)}</strong><span> / piece</span><small>MOQ {product.moq} pcs</small></div><span className={product.stock > 0 ? "ws-stock" : "ws-stock out"}>{product.stock > 0 ? `${product.stock} in stock` : "Made to order"}</span></div><button className="ws-add-button" onClick={() => addToBag(product)}><Plus size={15} /> Add {product.moq} pcs to enquiry</button></div>
            </article></Reveal>)}
          </div>
          {!visible.length && <div className="ws-empty"><Search size={28} /><h3>No designs found</h3><p>Try another search or browse the full collection.</p><button className="ws-button ws-button-outline" onClick={() => { setQuery(""); setFilter("All"); }}>View all products</button></div>}
          <p className="ws-catalog-note"><ShieldCheck size={15} /> Prices shown are indicative wholesale prices. Final quotation depends on design, quantity and current material rates.</p>
        </section>

        <section className="ws-features" id="why-us"><div className="ws-section"><Reveal className="ws-features-heading"><div className="ws-eyebrow light"><span />THE HIRAL ADVANTAGE</div><h2>Built for your business.<br /><em>Made for your customers.</em></h2></Reveal><div className="ws-feature-grid">{[
          { icon: BadgeCheck, title: "Wholesale pricing", text: "Retailer-first rates with clear MOQs, so you can plan every order with confidence." },
          { icon: PackageCheck, title: "Quality in every piece", text: "Careful finishing and quality checks before your order leaves our studio." },
          { icon: Gem, title: "Designs that sell", text: "Wearable, giftable styles created around what your customers actually love." },
          { icon: Truck, title: "Dependable dispatch", text: "Secure packaging and tracked delivery support across India." },
        ].map((feature, index) => <Reveal key={feature.title} delay={index * 80} className="ws-feature"><feature.icon size={26} strokeWidth={1.3} /><span>0{index + 1}</span><h3>{feature.title}</h3><p>{feature.text}</p></Reveal>)}</div></div></section>

        <section className="ws-section ws-story" id="story"><div className="ws-story-grid"><Reveal className="ws-story-image"><Image src="/images/heros.jpg" alt="Traditional Indian bridal jewellery crafted with attention to detail" fill sizes="(max-width: 800px) 100vw, 50vw" /><div><strong>Beautiful jewellery.</strong><span>Honest service. Lasting trust.</span></div></Reveal><Reveal className="ws-story-copy" delay={100}><div className="ws-eyebrow"><span />OUR STORY · DHAR, MADHYA PRADESH</div><h2>{settings.aboutTitle}</h2><p>{settings.aboutText}</p><a href="#hiral-journal" className="ws-text-link">Read our full story <ArrowUpRight size={15} /></a></Reveal></div>
          <OurStory />
        </section>

        <section className="ws-contact" id="contact"><div className="ws-section ws-contact-grid"><Reveal><div className="ws-eyebrow light"><span />LET’S TALK BUSINESS</div><h2>Your next order<br /><em>starts with hello.</em></h2><p>Tell us what your customers are looking for. We’ll respond with suitable designs, wholesale pricing and availability.</p><div className="ws-contact-details"><a href={`tel:${settings.phone.replace(/\s/g, "")}`}><Phone size={18} /><span><small>PHONE / WHATSAPP</small>{settings.phone}</span></a><a href={`mailto:${settings.email}`}><Mail size={18} /><span><small>EMAIL</small>{settings.email}</span></a><div><MapPin size={18} /><span><small>STUDIO</small>{settings.address}</span></div><div><PackageCheck size={18} /><span><small>HOURS</small>{settings.hours}</span></div></div><div className="ws-contact-social"><small>FOLLOW HIRAL JEWELS</small><SocialLinks {...social} variant="contact" /></div></Reveal><Reveal delay={100}><form className="ws-contact-form" onSubmit={submitContact}><h3>Send a wholesale enquiry</h3><div className="ws-form-row"><label>Your name<input name="name" required minLength={2} placeholder="Full name" autoComplete="name" /></label><label>Business name<input name="business" placeholder="Store or company" autoComplete="organization" /></label></div><div className="ws-form-row"><label>Phone number<input name="phone" required type="tel" placeholder="+91 98765 43210" autoComplete="tel" /></label><label>Email address<input name="email" required type="email" placeholder="you@business.com" autoComplete="email" /></label></div><label>How can we help?<textarea name="message" required rows={4} placeholder="Designs, quantities, customization or delivery questions…" /></label><button className="ws-button ws-button-gold" disabled={contactSending}>{contactSending ? "Sending…" : "Send enquiry"} <ArrowRight size={16} /></button>{contactMessage && <p className="ws-form-status" role="status">{contactMessage}</p>}</form></Reveal></div></section>
      </main>

      <footer className="ws-footer"><div className="ws-footer-main"><a href="#top" className="ws-brand"><Image src="/images/hiral-logo.png" alt="" width={54} height={54} /><span><strong>HIRAL JEWELS</strong><small>WHOLESALE COLLECTION</small></span></a><p>Beautiful jewellery. Honest service. Lasting trust.</p><div><a href="#collection">Collection</a><a href="#story">Our story</a><a href="#contact">Contact</a><a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a></div></div><div className="ws-footer-social"><span>Follow Hiral Jewels</span><SocialLinks {...social} variant="footer" /></div><div className="ws-footer-bottom"><span>© {new Date().getFullYear()} Hiral Jewels · Dhar, Madhya Pradesh</span><span>Made with care for retailers across India.</span></div></footer>
      <a className="ws-floating-whatsapp" href={`https://wa.me/${settings.whatsapp}?text=${whatsappText}`} target="_blank" rel="noreferrer" aria-label="WhatsApp Hiral Jewels"><FaWhatsapp size={23} /><span>WhatsApp us</span></a>

      {selected && <div className="ws-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelected(null)}><section className="ws-product-modal" role="dialog" aria-modal="true" aria-label={selected.name}><button className="ws-modal-close" onClick={() => setSelected(null)} aria-label="Close"><X size={20} /></button><div className="ws-modal-image">{selected.image ? <Image src={selected.image} alt={selected.name} fill unoptimized sizes="50vw" /> : <Gem size={40} />}</div><div className="ws-modal-copy"><div className="ws-eyebrow"><span />{selected.category}</div><h2>{selected.name}</h2><p>{selected.description || "A thoughtfully crafted piece from the Hiral Jewels wholesale collection."}</p><div className="ws-modal-specs"><span><small>MATERIAL</small>{selected.material}</span><span><small>STONE / FINISH</small>{selected.stone || "As shown"}</span><span><small>WHOLESALE PRICE</small>{formatINR(selected.price)} / piece</span><span><small>AVAILABILITY</small>{selected.stock > 0 ? `${selected.stock} pieces in stock` : "Made to order"}</span></div><label className="ws-quantity-label">Order quantity <span>Minimum {selected.moq} pieces</span></label><div className="ws-quantity-picker"><button onClick={() => setQuantity(Math.max(selected.moq, quantity - 1))}><Minus size={16} /></button><input type="number" min={selected.moq} value={quantity} onChange={(event) => setQuantity(Math.max(selected.moq, Number(event.target.value)))} aria-label="Quantity" /><button onClick={() => setQuantity(quantity + 1)}><Plus size={16} /></button><span>pcs</span></div><div className="ws-modal-total"><span>Estimated value</span><strong>{formatINR(selected.price * quantity)}</strong></div><button className="ws-button ws-button-dark ws-full" onClick={() => addToBag(selected, quantity)}>Add to enquiry bag <ShoppingBag size={16} /></button><small className="ws-modal-note">This is an enquiry, not a confirmed order. We’ll contact you to confirm the final quote.</small></div></section></div>}

      {bagOpen && <div className="ws-drawer-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setBagOpen(false)}><aside className="ws-bag-drawer" role="dialog" aria-modal="true" aria-label="Wholesale enquiry bag"><div className="ws-drawer-header"><div><span>WHOLESALE ENQUIRY</span><h2>Your bag <small>{bag.length} designs</small></h2></div><button onClick={() => setBagOpen(false)} aria-label="Close bag"><X size={21} /></button></div>{enquiryNumber ? <div className="ws-enquiry-success"><span><Check size={30} /></span><div className="ws-eyebrow centered"><span />ENQUIRY RECEIVED<span /></div><h2>Thank you.</h2><p>Your enquiry <strong>{enquiryNumber}</strong> is now with our team. We’ll contact you shortly with availability and a final quotation.</p><a className="ws-button ws-button-dark" href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(`Hello, I just submitted enquiry ${enquiryNumber}.`)}`} target="_blank" rel="noreferrer"><FaWhatsapp size={16} /> Continue on WhatsApp</a><button className="ws-text-link" onClick={() => { setEnquiryNumber(""); setBagOpen(false); }}>Back to collection</button></div> : bag.length ? <><div className="ws-bag-items">{bag.map((item) => <div className="ws-bag-item" key={item.product.id}><div className="ws-bag-thumb">{item.product.image && <Image src={item.product.image} alt="" fill unoptimized sizes="90px" />}</div><div><div className="ws-bag-item-title"><h3>{item.product.name}</h3><button onClick={() => setBag((current) => current.filter((entry) => entry.product.id !== item.product.id))} aria-label={`Remove ${item.product.name}`}><Trash2 size={15} /></button></div><span>{item.product.category} · MOQ {item.product.moq}</span><div className="ws-bag-item-bottom"><div className="ws-mini-quantity"><button onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.product.moq)}><Minus size={12} /></button><input type="number" min={item.product.moq} value={item.quantity} onChange={(event) => updateQuantity(item.product.id, Number(event.target.value), item.product.moq)} aria-label={`${item.product.name} quantity`} /><button onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.product.moq)}><Plus size={12} /></button></div><strong>{formatINR(item.product.price * item.quantity)}</strong></div></div></div>)}</div><div className="ws-bag-summary"><div><span>Estimated value</span><strong>{formatINR(bagTotal)}</strong></div><p>{bagCount} pieces · Final quote confirmed by our team</p></div><form className="ws-bag-form" onSubmit={submitBag}><h3>Where should we send your quote?</h3><div className="ws-form-row"><input name="name" required minLength={2} placeholder="Your name *" autoComplete="name" /><input name="business" placeholder="Business name" autoComplete="organization" /></div><div className="ws-form-row"><input name="phone" required type="tel" placeholder="Phone number *" autoComplete="tel" /><input name="email" required type="email" placeholder="Email address *" autoComplete="email" /></div><input name="city" placeholder="City / State" autoComplete="address-level2" /><textarea name="message" rows={2} placeholder="Any customization or delivery questions?" />{formError && <p className="ws-form-error" role="alert">{formError}</p>}<button className="ws-button ws-button-dark ws-full" disabled={sending}>{sending ? "Sending enquiry…" : "Send wholesale enquiry"} {!sending && <ArrowRight size={16} />}</button><a className="ws-whatsapp-submit" href={`https://wa.me/${settings.whatsapp}?text=${whatsappText}`} target="_blank" rel="noreferrer"><FaWhatsapp size={15} /> Or send this bag on WhatsApp</a></form></> : <div className="ws-empty-bag"><span><ShoppingBag size={30} /></span><h3>Your enquiry bag is empty.</h3><p>Add nose pins or baby tops to request a wholesale quotation.</p><button className="ws-button ws-button-dark" onClick={() => { setBagOpen(false); document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" }); }}>Explore collection <ArrowRight size={15} /></button><a href="#contact" onClick={() => setBagOpen(false)}>Or send a general enquiry</a></div>}</aside></div>}

      {menuOpen && <div className="ws-mobile-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setMenuOpen(false)}><aside className="ws-mobile-menu"><div><a href="#top" className="ws-brand" onClick={closeMenuAndScroll}><Image src="/images/hiral-logo.png" alt="" width={45} height={45} /><span><strong>HIRAL JEWELS</strong><small>WHOLESALE</small></span></a><button onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={22} /></button></div><nav><a href="#collection" onClick={closeMenuAndScroll}>Collection <ArrowUpRight size={17} /></a><a href="#why-us" onClick={closeMenuAndScroll}>Why Hiral <ArrowUpRight size={17} /></a><a href="#story" onClick={closeMenuAndScroll}>Our story <ArrowUpRight size={17} /></a><a href="#contact" onClick={closeMenuAndScroll}>Contact <ArrowUpRight size={17} /></a></nav><button className="ws-button ws-button-dark ws-full" onClick={() => { setMenuOpen(false); setBagOpen(true); }}>Enquiry bag ({bag.length}) <ShoppingBag size={16} /></button><a className="ws-mobile-whatsapp" href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer"><FaWhatsapp size={16} /> Chat on WhatsApp</a><SocialLinks {...social} variant="menu" /></aside></div>}
      {toast && <div className="ws-toast" role="status"><Check size={15} />{toast}<button onClick={() => setToast("")}><X size={13} /></button></div>}
    </>
  );
}
