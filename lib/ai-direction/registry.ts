/**
 * Mata Beauty AI Direction — configuration locale sans fournisseur IA.
 * Aucun appel réseau ni effet externe dans ce module.
 */

export type AgentKey = "director" | "marketing" | "sales" | "partnerships" | "customer-care";
export type MarketCode = "SN" | "FR" | "CI";
export type ApprovalStatus = "pending" | "approved" | "rejected" | "expired";

export type AgentDefinition = {
  key: AgentKey;
  name: string;
  mission: string;
  allowedOutputs: readonly string[];
  enabledByDefault: false;
};

export const AI_AGENTS: readonly AgentDefinition[] = [
  { key: "director", name: "Directeur IA", mission: "Coordonner les missions, priorités, contrôles qualité et rapports.", allowedOutputs: ["plan", "internal_report", "task_routing"], enabledByDefault: false },
  { key: "marketing", name: "Marketing", mission: "Préparer le positionnement, les contenus et campagnes par marché.", allowedOutputs: ["content_draft", "campaign_plan", "market_analysis"], enabledByDefault: false },
  { key: "sales", name: "Commercial", mission: "Qualifier les opportunités B2B et préparer le suivi commercial.", allowedOutputs: ["lead_research", "qualification", "sales_script"], enabledByDefault: false },
  { key: "partnerships", name: "Partenariats", mission: "Identifier et préparer des partenariats locaux.", allowedOutputs: ["partner_research", "proposal_draft", "meeting_brief"], enabledByDefault: false },
  { key: "customer-care", name: "Relation client", mission: "Préparer l’assistance, la fidélisation et l’analyse des retours.", allowedOutputs: ["reply_draft", "feedback_summary", "service_recommendation"], enabledByDefault: false },
] as const;

export const AI_MARKETS = [
  { code: "SN", name: "Sénégal", currency: "XOF", language: "fr", timezone: "Africa/Dakar", priority: "reference" },
  { code: "FR", name: "France", currency: "EUR", language: "fr", timezone: "Europe/Paris", priority: "expansion" },
  { code: "CI", name: "Côte d’Ivoire", currency: "XOF", language: "fr", timezone: "Africa/Abidjan", priority: "expansion" },
] as const;

const APPROVAL_REQUIRED = new Set([
  "spend", "ad_purchase", "contract", "commercial_commitment",
  "bulk_message", "public_publish", "sensitive_reply",
  "personal_data_export", "permission_change", "irreversible_action",
]);

/** Toute action externe sensible doit être bloquée tant qu’un Super Admin ne l’a pas approuvée. */
export function requiresHumanApproval(actionType: string): boolean {
  return APPROVAL_REQUIRED.has(actionType);
}

/** La simulation est le seul état initial : aucun agent n’est actif par défaut. */
export const AI_DIRECTION_DEFAULTS = {
  mode: "simulation" as const,
  providerConfigured: false,
  schedulingEnabled: false,
  externalActionsEnabled: false,
  maxRetries: 1,
  requireSuperAdminForApprovals: true,
};

/** Évite de considérer une décision absente ou invalide comme une autorisation. */
export function isApprovalGranted(status: ApprovalStatus): boolean {
  return status === "approved";
}

/** Aucun secret ne doit être transmis à l’interface cliente. */
export const SERVER_ONLY_SECRET_NAMES = ["OPENAI_API_KEY"] as const;
