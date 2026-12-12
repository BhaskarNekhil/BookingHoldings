export function Hero() {
  return <>
    <section className="hero" aria-label="Welcome">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-dot" /> GROUP TRAVEL, BETTER MATCHED</div>
        <h1>Go further with <em>the right people.</em></h1>
        <p>TravelMate turns shared destinations, dates, budgets, and interests into a group you’ll actually want to explore with.</p>
        <div className="hero-actions"><a href="#auth" className="hero-button">Find my travel people <span>↗</span></a><span className="hero-proof"><strong>4.9/5</strong> from curious travellers</span></div>
      </div>
      <div className="hero-visual">
        <div className="hero-photo">
          <img src="/images/hotels/HOTEL-RYOKAN-1.jpg" alt="A peaceful Japanese ryokan" />
          <div className="photo-caption"><span className="caption-kicker">TRAVEL TOGETHER</span><strong>A slower kind of getaway</strong><span>Find your next chapter in good company.</span></div>
        </div>
        <div className="float-card match-float"><span className="mini-icon">✦</span><div><strong>92% match</strong><small>Kyoto · April 2027</small></div></div>
        <div className="float-card people-float"><div className="avatar-stack"><span>R</span><span>M</span><span>J</span><span>+</span></div><strong>12k+<small>travellers</small></strong></div>
      </div>
    </section>
    <div className="trust-strip"><span><b>01</b> Tell us where you’re going</span><span><b>02</b> Meet compatible people</span><span><b>03</b> Make the plan together</span></div>
  </>;
}
