"use client";

const agents = [
  { name: "Directeur IA", role: "Coordination, priorités, contrôle qualité et rapports", icon: "✧", tone: "lead" },
  { name: "Marketing", role: "Positionnement, contenus et campagnes par marché", icon: "◈", tone: "pink" },
  { name: "Commercial", role: "Prospection, qualification et suivi des opportunités", icon: "↗", tone: "gold" },
  { name: "Partenariats", role: "Salons, instituts, écoles, marques et réseaux locaux", icon: "◇", tone: "violet" },
  { name: "Relation client", role: "Accueil, assistance, fidélisation et retours", icon: "♡", tone: "green" },
];

const markets = [
  { country: "Sénégal", code: "SN", currency: "XOF", language: "Français", status: "Marché de référence" },
  { country: "France", code: "FR", currency: "EUR", language: "Français", status: "Expansion prioritaire" },
  { country: "Côte d’Ivoire", code: "CI", currency: "XOF", language: "Français", status: "Expansion prioritaire" },
];

export function AIDirectionModule() {
  return (
    <main className="ai-direction" aria-labelledby="ai-direction-title">
      <section className="ai-direction-hero">
        <div className="ai-direction-orb" aria-hidden="true">✧</div>
        <div className="ai-direction-hero-copy">
          <p className="ai-direction-eyebrow">MATA BEAUTY · GLOBAL CONTROL CENTER</p>
          <h2 id="ai-direction-title">Direction IA</h2>
          <p>Le centre de coordination de la croissance de Mata Beauty au Sénégal, en France et en Côte d’Ivoire.</p>
          <span className="ai-direction-phase">Fondations en cours de mise en place</span>
        </div>
      </section>

      <section className="ai-direction-section" aria-labelledby="ai-agents-title">
        <div className="ai-direction-section-heading">
          <div><p className="ai-direction-kicker">ORGANISATION</p><h3 id="ai-agents-title">Les cinq agents</h3></div>
          <span className="ai-direction-count">5 rôles définis</span>
        </div>
        <div className="ai-direction-agents">
          {agents.map((agent) => (
            <article className="ai-direction-agent" key={agent.name}>
              <span className={`ai-direction-agent-icon ${agent.tone}`} aria-hidden="true">{agent.icon}</span>
              <div><h4>{agent.name}</h4><p>{agent.role}</p><span className="ai-direction-status">Connexion technique à réaliser</span></div>
            </article>
          ))}
        </div>
      </section>

      <section className="ai-direction-section" aria-labelledby="ai-markets-title">
        <div className="ai-direction-section-heading">
          <div><p className="ai-direction-kicker">DÉPLOIEMENT INTERNATIONAL</p><h3 id="ai-markets-title">Marchés prioritaires</h3></div>
        </div>
        <div className="ai-direction-markets">
          {markets.map((market) => (
            <article className="ai-direction-market" key={market.code}>
              <span className="ai-direction-market-code">{market.code}</span>
              <div><h4>{market.country}</h4><p>{market.status}</p><small>{market.language} · {market.currency}</small></div>
            </article>
          ))}
        </div>
      </section>

      <section className="ai-direction-section ai-direction-guardrails" aria-labelledby="ai-approval-title">
        <div><p className="ai-direction-kicker">CONTRÔLE DU SUPER ADMIN</p><h3 id="ai-approval-title">Autonomie encadrée</h3>
          <p>Les agents pourront préparer des analyses, des campagnes, des listes de prospects et des recommandations. Les actions externes engageantes resteront soumises à validation.</p>
        </div>
        <ul>
          <li>Validation avant dépenses ou achat publicitaire</li>
          <li>Validation avant contrats et engagements commerciaux</li>
          <li>Validation avant envois massifs ou publications sensibles</li>
          <li>Journalisation des missions et des actions</li>
        </ul>
      </section>

      <p className="ai-direction-footnote">Les agents et les marchés sont définis dans cette première interface. Aucun agent n’est encore connecté à un moteur IA, à un CRM de prospection ou à des campagnes réelles. Les statistiques apparaîtront lorsqu’une source de données fiable sera reliée.</p>
    </main>
  );
}
