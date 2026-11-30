# Mata Beauty — Direction IA (architecture de fondation)

> Statut : conception et fondations hors production. Aucun appel à un fournisseur IA, aucune campagne, aucun message client et aucune dépense ne sont déclenchés par ce socle.

## 1. Objectif et périmètre

Ajouter une Direction IA au Super Admin Mata Beauty existant, dans la rubrique **Pilotage**. Cette fonctionnalité ne remplace aucun module existant et ne modifie pas les parcours client/pro.

Marchés : Sénégal (référence), France et Côte d’Ivoire (expansion prioritaire). Prévoir pays, devise, langue, fuseau horaire, règles de conformité et configuration commerciale propres à chaque marché.

## 2. Organisation des agents

| Agent | Responsabilité | Livrables autorisés par défaut |
|---|---|---|
| Directeur IA | Orchestration, priorités, contrôle qualité, synthèse | Plans, arbitrages proposés, rapports |
| Marketing | Positionnement, calendrier éditorial, campagnes | Brouillons, variantes, analyses |
| Commercial | Prospection B2B, qualification, suivi | Prospects issus de sources autorisées, fiches et scripts |
| Partenariats | Salons, instituts, écoles, marques, réseaux | Cartographie, propositions, dossiers de partenariat |
| Relation client | Assistance, fidélisation, analyse des retours | Brouillons de réponses, catégorisation, recommandations |

Le Directeur IA distribue les missions et consolide les résultats. Les agents spécialisés ne peuvent pas modifier leurs propres permissions ni contourner les validations.

## 3. Niveaux d’autonomie et approbations

**Sans approbation** : analyser les données autorisées, préparer des contenus, proposer des segments, classer des demandes, créer des tâches internes et produire des rapports.

**Approbation obligatoire du Super Admin** avant :
- dépense, achat média, souscription ou engagement financier ;
- contrat, prix négocié ou engagement commercial au nom de Mata Beauty ;
- envoi externe à grande échelle, campagne ou message automatisé ;
- publication publique ou réponse sensible au nom de la marque ;
- export ou partage de données personnelles ;
- toute action irréversible ou affectant les comptes et droits d’accès.

Les actions externes doivent être enregistrées comme propositions en attente. Un refus ou une expiration ne doit jamais être interprété comme une approbation.

## 4. Architecture logique

- **Interface** : module Direction IA intégré au Super Admin, avec vue globale, agents, missions, validations, marchés, historique et paramètres.
- **Orchestrateur serveur** : reçoit une mission, vérifie l’identité et le rôle, applique les règles, choisit l’agent, appelle le modèle uniquement si la configuration fournisseur est présente, puis enregistre le résultat.
- **Registre des agents** : identifiants, rôle, instructions versionnées, capacités permises, statut et modèle configuré.
- **Missions** : demande, marché, priorité, propriétaire, agent, état, résultat, erreurs, dates et traces.
- **Mémoire partagée contrôlée** : faits métier utiles, décisions validées, préférences opérationnelles et connaissances approuvées. Pas de copie indiscriminée des conversations ni de données sensibles.
- **Passerelle d’actions** : outils internes explicitement autorisés. Aucun accès direct arbitraire à la base ou aux systèmes externes depuis les prompts.
- **Journal d’audit** : acteur, action, objet, horodatage, décision d’approbation, version de consigne et identifiant de corrélation.
- **Planificateur** : missions périodiques désactivées par défaut jusqu’à activation explicite, limites de fréquence et mécanisme anti-doublon.

## 5. Modèle de données proposé

Les tables doivent être créées dans un schéma privé non exposé au Data API, avec RLS/droits minimaux adaptés. Ce document est une spécification ; aucune migration n’est appliquée par ce commit.

- `ai_agents` : `id`, `key`, `name`, `description`, `system_prompt_version`, `enabled`, `capabilities`, `created_at`, `updated_at`.
- `ai_markets` : `id`, `code` (SN/FR/CI), `name`, `currency`, `language`, `timezone`, `compliance_profile`, `enabled`.
- `ai_tasks` : `id`, `agent_id`, `market_id`, `created_by`, `title`, `input`, `status`, `priority`, `result`, `error_code`, `created_at`, `started_at`, `completed_at`.
- `ai_approvals` : `id`, `task_id`, `action_type`, `payload_summary`, `status` (pending/approved/rejected/expired), `requested_at`, `decided_by`, `decided_at`, `decision_note`.
- `ai_memory_items` : `id`, `market_id` nullable, `category`, `content`, `source_task_id`, `approved_by`, `sensitivity`, `expires_at`, `created_at`.
- `ai_audit_logs` : `id`, `actor_id`, `agent_id`, `task_id`, `event_type`, `target`, `metadata`, `created_at`.
- `ai_provider_settings` : statut/configuration non secrète du fournisseur, modèle choisi, limites et activation. La clé secrète n'est jamais stockée dans une table ni renvoyée au navigateur.

Prévoir des index sur les états, marchés, agents et dates. Ajouter des contraintes FK, enums contrôlés et politiques d'accès explicites. Les données personnelles doivent être minimisées et avoir une durée de conservation définie.

## 6. Cycle de vie d’une mission

`draft → queued → running → completed`

États alternatifs : `needs_approval`, `rejected`, `failed`, `cancelled`, `expired`.

Une mission qui nécessite une approbation reste bloquée jusqu’à une décision explicite d’un Super Admin autorisé. L’exécution doit être idempotente : un même identifiant de mission ne déclenche pas deux fois la même action externe.

## 7. Contrat serveur proposé

- `POST /api/super-admin/ai/tasks` : créer une mission après contrôle d’accès.
- `GET /api/super-admin/ai/tasks` : lister les missions selon les droits.
- `GET /api/super-admin/ai/tasks/:id` : consulter une mission.
- `POST /api/super-admin/ai/approvals/:id/decision` : approuver ou refuser, avec vérification du rôle et journalisation.
- `GET /api/super-admin/ai/agents` : lire le registre des agents.
- `PATCH /api/super-admin/ai/agents/:id` : modification réservée au Super Admin.
- `GET /api/super-admin/ai/health` : état de configuration sans exposer de secret.

Chaque route doit utiliser la session serveur existante, vérifier le rôle depuis une source d’autorisation fiable (jamais depuis des métadonnées utilisateur modifiables), valider les entrées et appliquer une limitation de débit.

## 8. Fournisseur IA et mode sans clé

Le mode actuel est **simulation/préparation** : les écrans, rôles, missions de démonstration et validations peuvent être développés sans appeler de modèle payant.

Lorsque le propriétaire fournira une clé :
1. la saisir directement dans les secrets du fournisseur/hébergement, jamais dans le chat, le code source, une variable `NEXT_PUBLIC_*` ou la base ;
2. utiliser une seule intégration serveur partagée pour les cinq agents ;
3. sélectionner un modèle et définir plafonds, alertes, quotas par agent et arrêt automatique ;
4. tester avec des données fictives, puis activer progressivement les tâches autorisées.

Aucune clé n’est requise pour préparer le code. Aucun modèle, tarif ou crédit n’est présumé disponible.

## 9. Marchés et conformité

- **Sénégal** : XOF, français par défaut ; adapter les textes et pratiques au droit local applicable.
- **France** : EUR, français ; appliquer notamment RGPD et règles CNIL pour prospection, consentement, opposition et conservation.
- **Côte d’Ivoire** : XOF, français ; vérifier les exigences locales de protection des données et de prospection avant activation.

La prospection doit utiliser des sources licites, respecter les oppositions et préférences de contact, identifier Mata Beauty, limiter la fréquence et conserver la preuve de la base légale. Pas de collecte ou d’achat de fichiers personnels non autorisés.

## 10. Sécurité et fiabilité

- Secrets exclusivement côté serveur, rotation possible, aucun secret dans les logs.
- Rôles et autorisations vérifiés côté serveur ; accès minimal par agent.
- RLS sur toute table exposée ; schéma privé de préférence pour les tables internes.
- Validation stricte des entrées/sorties et filtrage des instructions provenant de contenus externes.
- Journal d’audit append-only autant que possible ; aucune suppression silencieuse des traces.
- Limites de coût, temps, taille de contexte, nombre de tentatives et concurrence.
- Protection contre prompt injection, exfiltration, doublons, boucles d’agents et actions hors périmètre.
- Données de test fictives ; pas de décision automatisée défavorable à une cliente ou professionnelle.

## 11. Plan de réalisation

1. Finaliser l’interface et vérifier l’accès Super Admin.
2. Ajouter les types, contrats API et tests sans fournisseur.
3. Concevoir et valider la migration privée et les politiques d’accès.
4. Construire le service d’orchestration en mode simulation.
5. Ajouter les missions, approbations et journaux.
6. Connecter le fournisseur via secret serveur quand la clé sera disponible.
7. Tester sur données fictives, puis pilote interne Sénégal.
8. Activer progressivement France et Côte d’Ivoire après vérification conformité et paramétrage local.
9. N’activer la planification continue qu’après validation des quotas, alertes et mécanismes d’arrêt.

## 12. Critères d’acceptation

- Aucun changement au fonctionnement des modules existants.
- Le module est visible uniquement pour le Super Admin.
- Les cinq agents ont des responsabilités et capacités distinctes.
- Toute action sensible reste bloquée en attente d’approbation.
- Sans clé, aucun appel fournisseur n’est effectué et l’interface indique clairement le mode simulation.
- Aucun secret n’est visible côté navigateur.
- Les missions et décisions sont consultables dans un journal.
- Les tests couvrent accès interdit, approbation/refus, doublons, erreur fournisseur et mode sans clé.
