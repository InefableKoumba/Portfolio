export interface LocalizedString {
  en: string;
  fr: string;
}

export interface LegalSection {
  id: string;
  category: "privacy" | "terms" | "permissions" | "deletion";
  title: LocalizedString;
  summary: LocalizedString;
  badge?: LocalizedString;
  content: {
    paragraphs?: LocalizedString[];
    subsections?: {
      subtitle: LocalizedString;
      text: LocalizedString;
      bullets?: LocalizedString[];
    }[];
    table?: {
      headers: LocalizedString[];
      rows: LocalizedString[][];
    };
    alert?: {
      type: "info" | "warning" | "success";
      title: LocalizedString;
      text: LocalizedString;
    };
  };
}

export interface LegalData {
  metadata: {
    title: LocalizedString;
    shortTitle: LocalizedString;
    tagline: LocalizedString;
    lastUpdated: LocalizedString;
    version: string;
    controller: {
      name: string;
      organization: string;
      role: LocalizedString;
      email: string;
      address: LocalizedString;
      registrationScope: LocalizedString;
    };
    jurisdictions: {
      name: string;
      law: string;
      scope: LocalizedString;
    }[];
  };
  navigation: {
    tabs: {
      id: "all" | "privacy" | "terms" | "permissions" | "deletion";
      label: LocalizedString;
      icon: string;
    }[];
    quickActions: {
      accountDeletion: LocalizedString;
      contactDpo: LocalizedString;
      downloadPdf: LocalizedString;
      backHome: LocalizedString;
    };
  };
  sections: LegalSection[];
}

export const LEGAL_DATA: LegalData = {
  metadata: {
    title: {
      en: "Legal Hub — Privacy Policy & Terms of Service",
      fr: "Centre Légal — Politique de Confidentialité & Conditions d'Utilisation",
    },
    shortTitle: {
      en: "Legal & Privacy Hub",
      fr: "Mentions Légales & Confidentialité",
    },
    tagline: {
      en: "Unified legal framework, privacy policy, regulatory disclosures, and terms of service governing all websites, mobile applications (iOS & Android), APIs, and digital services developed by Inefable Koumba and MAZALA-FIRM.",
      fr: "Cadre juridique unifié, politique de confidentialité, conformité réglementaire et conditions générales d'utilisation pour l'ensemble des sites web, applications mobiles (iOS et Android), API et services numériques développés par Inefable Koumba et MAZALA-FIRM.",
    },
    lastUpdated: {
      en: "September 7, 2026",
      fr: "7 Septembre 2026",
    },
    version: "2.4.0 (Unified Multi-Product Edition)",
    controller: {
      name: "Inefable Koumba (Surprise Inefable Koumba Missoundou)",
      organization: "MAZALA-FIRM / Inefable Koumba Software Engineering",
      role: {
        en: "Data Controller, Sole Software Engineer & Publisher",
        fr: "Responsable du Traitement, Ingénieur Logiciel & Éditeur",
      },
      email: "hello@inefable.dev",
      address: {
        en: "Brazzaville, Republic of the Congo",
        fr: "Brazzaville, République du Congo",
      },
      registrationScope: {
        en: "Registered publisher on Apple App Store, Google Play Store, and independent web platforms.",
        fr: "Éditeur enregistré sur l'Apple App Store, le Google Play Store et plateformes web indépendantes.",
      },
    },
    jurisdictions: [
      {
        name: "European Union & UK",
        law: "GDPR / UK GDPR (Regulation 2016/679)",
        scope: {
          en: "Full compliance with legal bases, DPO access, data subject rights, and standard contractual clauses.",
          fr: "Conformité intégrale aux bases légales, droits des personnes concernées et clauses contractuelles types.",
        },
      },
      {
        name: "United States (California)",
        law: "CCPA / CPRA & CalOPPA / COPPA",
        scope: {
          en: "Right to know, delete, correct, non-discrimination, strict under-13 protections, and explicit zero-sale declaration.",
          fr: "Droit d'accès, d'effacement, de rectification, protection stricte des mineurs et déclaration formelle de non-vente des données.",
        },
      },
      {
        name: "Republic of the Congo",
        law: "Loi n° 29-2019 du 10 octobre 2019",
        scope: {
          en: "Compliance with personal data protection and cybersecurity mandates governing Congolese entities.",
          fr: "Conformité à la loi portant protection des données à caractère personnel en République du Congo.",
        },
      },
      {
        name: "Global App Stores",
        law: "Apple Guideline 5.1 & Google Play Developer Policy",
        scope: {
          en: "Conspicuous permission justifications, transparent third-party disclosures, and direct in-app & web account deletion.",
          fr: "Justification des permissions matérielles, transparence des SDK tiers et procédure directe de suppression de compte.",
        },
      },
    ],
  },
  navigation: {
    tabs: [
      { id: "all", label: { en: "All Sections", fr: "Toutes les sections" }, icon: "library_books" },
      { id: "privacy", label: { en: "Privacy Policy", fr: "Confidentialité" }, icon: "shield" },
      { id: "terms", label: { en: "Terms of Service", fr: "Conditions d'Utilisation" }, icon: "gavel" },
      { id: "permissions", label: { en: "Mobile App Safety", fr: "Apps & Permissions" }, icon: "devices" },
      { id: "deletion", label: { en: "Account Deletion", fr: "Suppression de Compte" }, icon: "delete_sweep" },
    ],
    quickActions: {
      accountDeletion: {
        en: "Request Account Deletion",
        fr: "Demander la suppression de données",
      },
      contactDpo: {
        en: "Contact Privacy Officer",
        fr: "Contacter le Délégué à la Protection",
      },
      downloadPdf: {
        en: "Print / Save PDF",
        fr: "Imprimer / Sauvegarder PDF",
      },
      backHome: {
        en: "Back to Portfolio",
        fr: "Retour au portfolio",
      },
    },
  },
  sections: [
    {
      id: "scope-and-controller",
      category: "privacy",
      badge: { en: "Section 1", fr: "Article 1" },
      title: {
        en: "1. Scope, Applicability & Data Controller Identity",
        fr: "1. Champ d'Application & Identité du Responsable de Traitement",
      },
      summary: {
        en: "Defines the scope of this Legal Hub across all software products, mobile applications, and web platforms developed or operated by Inefable Koumba.",
        fr: "Définit le périmètre d'application du présent Centre Légal pour l'ensemble des logiciels, applications mobiles et sites développés par Inefable Koumba.",
      },
      content: {
        paragraphs: [
          {
            en: "This master legal document governs all digital platforms, mobile applications (distributed via Apple App Store, Google Play Store, or independent APK/IPA distribution), web applications, APIs, smart bots, and software services engineered, operated, or maintained by Surprise Inefable KOUMBA MISSOUNDOU (commercially operating as Inefable Koumba and MAZALA-FIRM, hereinafter referred to as 'we', 'our', or 'us').",
            fr: "Le présent document juridique régit l'ensemble des plateformes numériques, applications mobiles (distribuées via l'App Store d'Apple, le Google Play Store ou distribution indépendante), applications web, API, agents intelligents et services logiciels conçus, édités ou maintenus par Surprise Inefable KOUMBA MISSOUNDOU (opérant sous le nom d'Inefable Koumba et MAZALA-FIRM, ci-après désigné « nous », « notre » ou « l'Éditeur »).",
          },
          {
            en: "Products covered under this unified legal hub include, without limitation: Volten AI (customer automation platform), Rhodium (events & concierge booking), Koyeba (real-time trivia mobile gaming), MyBGR (AI resume & career mobile assistant), Jecontribue (solidarity & payment infrastructure), as well as municipal portals, client solutions, and personal developer utilities.",
            fr: "Sont notamment couverts par ce centre légal unifié, sans limitation : Volten AI (plateforme d'automatisation IA), Rhodium (billetterie d'événements et conciergerie), Koyeba (jeu mobile de culture générale en temps réel), MyBGR (assistant mobile de création de CV avec IA), Jecontribue (infrastructure solidaire et de paiement), ainsi que les portails municipaux, applications clientes et utilitaires développés par nos soins.",
          },
          {
            en: "For the purposes of the General Data Protection Regulation (GDPR), the California Consumer Privacy Act (CCPA/CPRA), Law No. 29-2019 of the Republic of the Congo, and related data privacy regulations, the Data Controller is Inefable Koumba, reachable directly at hello@inefable.dev.",
            fr: "Au sens du Règlement Général sur la Protection des Données (RGPD), de la loi californienne (CCPA/CPRA), de la loi n° 29-2019 de la République du Congo et des législations applicables, le Responsable de Traitement est Inefable Koumba, joignable directement à l'adresse hello@inefable.dev.",
          },
        ],
      },
    },
    {
      id: "personal-data-collected",
      category: "privacy",
      badge: { en: "Section 2", fr: "Article 2" },
      title: {
        en: "2. Categories of Personal Data Collected",
        fr: "2. Catégories de Données Personnelles Collectées",
      },
      summary: {
        en: "Transparent breakdown of information you provide directly, technical telemetry, hardware permissions, and transaction records.",
        fr: "Présentation détaillée des données fournies directement, de la télémétrie technique, des autorisations matérielles et des transactions.",
      },
      content: {
        subsections: [
          {
            subtitle: {
              en: "A. Information Provided Directly by the User",
              fr: "A. Données Fournies Directement par l'Utilisateur",
            },
            text: {
              en: "Depending on which application or website you interact with, we may collect the following user-submitted information:",
              fr: "Selon l'application ou le site web avec lequel vous interagissez, nous pouvons collecter les informations suivantes fournies par vos soins :",
            },
            bullets: [
              {
                en: "Account Identity: Full name, username, email address, phone number, profile photo, and securely salted/hashed passwords (stored using modern bcrypt or Argon2 cryptographic hashing).",
                fr: "Identité de compte : Nom complet, pseudonyme, adresse email, numéro de téléphone, photo de profil et mots de passe hachés et salés de manière cryptographique (bcrypt ou Argon2).",
              },
              {
                en: "User-Generated Content: Messages sent through contact forms, AI prompts submitted in assistant interfaces, resume details inputted into MyBGR (work experience, education, skills), or event reservations submitted in Rhodium.",
                fr: "Contenu généré par l'utilisateur : Messages envoyés via formulaires de contact, requêtes transmises aux assistants IA, détails de parcours saisis dans MyBGR (expériences, diplômes, compétences), ou réservations effectuées dans Rhodium.",
              },
              {
                en: "Customer Support & Feedback: Records of correspondence, bug reports, and diagnostic descriptions provided when requesting assistance.",
                fr: "Support client & retours : Historique des correspondances, rapports de bugs et descriptions diagnostiques transmises lors d'une demande d'assistance.",
              },
            ],
          },
          {
            subtitle: {
              en: "B. Information Collected Automatically (Telemetry & Device Diagnostics)",
              fr: "B. Données Collectées Automatiquement (Télémétrie & Diagnostic)",
            },
            text: {
              en: "To maintain service stability, prevent fraudulent abuse, and optimize performance across device form factors:",
              fr: "Afin de garantir la stabilité du service, prévenir les fraudes et optimiser l'affichage sur tous types de terminaux :",
            },
            bullets: [
              {
                en: "Network and Device Identifiers: Anonymized IP addresses, browser user agent, device model, operating system version, and system language settings.",
                fr: "Identifiants réseau et matériel : Adresses IP anonymisées, agent utilisateur du navigateur, modèle d'appareil, version du système d'exploitation et langue du système.",
              },
              {
                en: "App Performance & Crash Logs: Stack traces, memory usage events, and session anomalies collected via privacy-conscious telemetry tools (e.g. Firebase Crashlytics) to repair software bugs.",
                fr: "Performances et rapports de plantage : Traces de pile (stack traces), pics de mémoire et anomalies de session collectés via des outils respectueux de la vie privée (ex. Firebase Crashlytics) pour corriger les dysfonctionnements.",
              },
            ],
          },
          {
            subtitle: {
              en: "C. Payment and Transactional Information",
              fr: "C. Données Financières et de Transaction",
            },
            text: {
              en: "For applications featuring event ticketing (Rhodium), donations (Jecontribue), or premium digital upgrades:",
              fr: "Pour les applications proposant de la billetterie (Rhodium), des contributions participatives (Jecontribue) ou des options numériques :",
            },
            bullets: [
              {
                en: "Credit card and debit payments are processed directly by certified PCI-DSS Level 1 payment providers (such as Stripe). We NEVER collect, see, or store full credit card numbers or security CVV codes on our servers.",
                fr: "Les paiements par carte bancaire sont traités directement par des passerelles certifiées PCI-DSS Niveau 1 (telles que Stripe). Nous ne collectons, ne visualisons et ne stockons AUCUN numéro de carte complet ni code CVV sur nos serveurs.",
              },
              {
                en: "Mobile Money payments (e.g. Airtel Money, MTN Mobile Money) are transacted through licensed telecom API aggregators. Only transaction reference IDs, status tokens, and timestamps are retained for receipt delivery.",
                fr: "Les règlements par Mobile Money (ex. Airtel Money, MTN Mobile Money) sont effectués via les passerelles agréées des opérateurs télécoms. Seuls les identifiants de transaction, statuts et horodatages sont conservés pour l'émission des reçus.",
              },
              {
                en: "In-App Purchases on mobile are processed exclusively by Apple App Store (In-App Purchase) or Google Play Billing.",
                fr: "Les achats intégrés mobiles sont traités exclusivement par Apple App Store (In-App Purchase) ou Google Play Billing.",
              },
            ],
          },
        ],
      },
    },
    {
      id: "legal-bases-processing",
      category: "privacy",
      badge: { en: "Section 3", fr: "Article 3" },
      title: {
        en: "3. Legal Bases for Data Processing (GDPR Art. 6 / Law No. 29-2019)",
        fr: "3. Bases Légales du Traitement (RGPD Art. 6 / Loi n° 29-2019)",
      },
      summary: {
        en: "Clear legal grounds established under European, Congolese, and international privacy laws authorizing each data operation.",
        fr: "Fondements juridiques précis justifiant chaque opération de traitement conformément aux réglementations internationales.",
      },
      content: {
        table: {
          headers: [
            { en: "Purpose of Processing", fr: "Finalité du Traitement" },
            { en: "Categories of Data", fr: "Catégories de Données" },
            { en: "Legal Basis (GDPR Art. 6)", fr: "Base Légale (RGPD Art. 6)" },
          ],
          rows: [
            [
              { en: "Delivering core app functionality & user accounts", fr: "Fourniture du service applicatif & comptes" },
              { en: "Account credentials, profile, user inputs", fr: "Identifiants, profil, contenus saisis" },
              { en: "Performance of a Contract (Art. 6(1)(b))", fr: "Exécution d'un contrat (Art. 6(1)(b))" },
            ],
            [
              { en: "Processing payments & delivering tickets / receipts", fr: "Traitement des paiements & émission des billets" },
              { en: "Transaction reference ID, billing email, order details", fr: "ID de transaction, email de facturation, commande" },
              { en: "Contractual necessity & Legal obligation (Art. 6(1)(b)/(c))", fr: "Nécessité contractuelle & obligation légale" },
            ],
            [
              { en: "Mobile hardware access (Camera, Photo uploads, Push)", fr: "Accès matériel mobile (Caméra, Photos, Notifications)", },
              { en: "Device permission prompts & tokens", fr: "Tokens d'autorisation du système" },
              { en: "User Explicit Consent (Art. 6(1)(a))", fr: "Consentement explicite (Art. 6(1)(a))" },
            ],
            [
              { en: "Security, crash diagnostics, fraud mitigation", fr: "Sécurité, diagnostic des pannes, lutte antifraude" },
              { en: "Anonymized telemetry, IP logs, crash dumps", fr: "Télémétrie anonymisée, logs IP, traces d'erreur" },
              { en: "Legitimate Interests (Art. 6(1)(f))", fr: "Intérêts légitimes (Art. 6(1)(f))" },
            ],
            [
              { en: "Compliance with tax, financial, and legal audits", fr: "Conformité fiscale, comptable et obligations légales" },
              { en: "Accounting records, transaction logs", fr: "Pièces comptables, horodatages de transaction" },
              { en: "Compliance with Legal Obligation (Art. 6(1)(c))", fr: "Respect d'une obligation légale (Art. 6(1)(c))" },
            ],
          ],
        },
      },
    },
    {
      id: "mobile-app-permissions",
      category: "permissions",
      badge: { en: "Section 4", fr: "Article 4" },
      title: {
        en: "4. Mobile App Hardware Permissions & Safety (Apple & Google Play)",
        fr: "4. Permissions Matérielles & Sécurité Mobile (Apple & Google Play)",
      },
      summary: {
        en: "Detailed disclosure of device permissions requested by our mobile applications, why they are needed, and how they are protected.",
        fr: "Explication détaillée des autorisations matérielles demandées par nos applications mobiles et de leur finalité stricte.",
      },
      content: {
        paragraphs: [
          {
            en: "In accordance with Apple App Store Review Guidelines (Guideline 5.1.1) and Google Play Developer Policies (User Data Policy), our mobile applications only request access to device hardware features when strictly necessary for user-initiated functionality. We never access your hardware silently or in the background without explicit permission.",
            fr: "Conformément aux directives de l'App Store d'Apple (Règle 5.1.1) et du Google Play Store (Règles relatives aux données utilisateur), nos applications mobiles ne demandent l'accès aux composants matériels que lorsque cela est strictement indispensable à une action initiée par l'utilisateur. Nous n'accédons jamais à vos capteurs en tâche de fond sans votre accord explicite.",
          },
        ],
        subsections: [
          {
            subtitle: {
              en: "Camera Access (NSCameraUsageDescription / CAMERA)",
              fr: "Accès à l'Appareil Photo (NSCameraUsageDescription / CAMERA)",
            },
            text: {
              en: "Used strictly when you choose to scan a physical resume/document (e.g. MyBGR OCR engine), scan a QR entrance badge (e.g. Rhodium Ticket Scanner), or take a live profile picture. Photos are processed locally or uploaded only upon your direct confirmation.",
              fr: "Utilisé uniquement lorsque vous choisissez de numériser un CV papier (moteur OCR de MyBGR), de scanner un billet d'entrée QR (Rhodium) ou de prendre une photo de profil. Les images sont traitées localement ou téléversées uniquement sur votre action directe.",
            },
          },
          {
            subtitle: {
              en: "Photo Library / Storage (NSPhotoLibraryUsageDescription / READ_MEDIA_IMAGES)",
              fr: "Galerie Photos & Fichiers (NSPhotoLibraryUsageDescription / READ_MEDIA_IMAGES)",
            },
            text: {
              en: "Allows you to select and upload an existing document, avatar image, or PDF file into the app, or to save an exported file (such as an ATS-compliant resume from MyBGR or an event ticket receipt from Rhodium).",
              fr: "Permet de sélectionner un document existant, un avatar ou un fichier PDF depuis votre appareil, ou de sauvegarder un document généré (ex. un CV au format PDF prêt pour recruteur ou un billet Rhodium).",
            },
          },
          {
            subtitle: {
              en: "Push Notifications (APNs / Firebase Cloud Messaging)",
              fr: "Notifications Push (Apple APNs / Google FCM)",
            },
            text: {
              en: "Used to send transactional alerts, such as event booking confirmations, critical security notices, tournament start notifications (Koyeba), or customer service updates. You may revoke push notification permissions at any time in your device settings.",
              fr: "Utilisées pour vous transmettre des alertes transactionnelles (confirmation de billet, alerte de sécurité critique, lancement d'un tournoi sur Koyeba ou réponse client). Vous pouvez révoquer cette autorisation à tout moment dans les réglages de votre smartphone.",
            },
          },
          {
            subtitle: {
              en: "Location Services (NSLocationWhenInUseUsageDescription / ACCESS_COARSE_LOCATION)",
              fr: "Services de Localisation (NSLocationWhenInUseUsageDescription / ACCESS_COARSE_LOCATION)",
            },
            text: {
              en: "Where applicable (e.g. event discovery nearby in Rhodium), coarse or fine location is requested strictly while the app is in use to show venues within your geographic vicinity. Background location is NOT collected.",
              fr: "Le cas échéant (ex. découverte d'événements proches sur Rhodium), la localisation est sollicitée uniquement pendant l'utilisation de l'application pour afficher les salles à proximité. Aucune géolocalisation en tâche de fond n'est effectuée.",
            },
          },
        ],
        alert: {
          type: "success",
          title: {
            en: "Zero Background Eavesdropping & Zero Data Selling Guarantee",
            fr: "Garantie de Non-Surveillance & Zéro Revente de Données",
          },
          text: {
            en: "We do NOT record your microphone in the background, we do NOT track your device across third-party apps or websites (IDFA tracking is NOT used without ATT consent), and we NEVER sell your personal data to data brokers or ad networks.",
            fr: "Nous n'enregistrons JAMAIS votre microphone en arrière-plan, nous ne suivons PAS votre appareil sur d'autres applications ou sites tiers (l'identifiant publicitaire IDFA n'est pas pisté sans consentement ATT), et nous ne revendons JAMAIS vos données à des courtiers ou régies publicitaires.",
          },
        },
      },
    },
    {
      id: "third-party-processors",
      category: "privacy",
      badge: { en: "Section 5", fr: "Article 5" },
      title: {
        en: "5. Subprocessors, Cloud Infrastructure & Third-Party SDKs",
        fr: "5. Sous-traitants, Infrastructure Cloud & SDK Tiers",
      },
      summary: {
        en: "Transparent inventory of reputable infrastructure and cloud providers handling data on our behalf.",
        fr: "Inventaire complet et transparent des prestataires d'infrastructure et d'hébergement intervenant pour notre compte.",
      },
      content: {
        paragraphs: [
          {
            en: "We partner only with industry-recognized cloud platforms that adhere to rigorous security standards (ISO 27001, SOC 2 Type II, GDPR alignment):",
            fr: "Nous sélectionnons exclusivement des prestataires d'infrastructure réputés pour leur très haut niveau de sécurité (ISO 27001, SOC 2 Type II, conformité RGPD) :",
          },
        ],
        subsections: [
          {
            subtitle: {
              en: "Hosting, Edge Compute & Security",
              fr: "Hébergement, Réseau Edge & Sécurité",
            },
            text: {
              en: "Cloudflare Inc. (Global CDN, SSL/TLS termination, DDoS mitigation, R2 storage) and AWS / Render / IONOS (cloud virtual machines and managed microservices).",
              fr: "Cloudflare Inc. (CDN mondial, terminaison SSL/TLS, atténuation DDoS, stockage R2) et AWS / Render / IONOS (machines virtuelles cloud et microservices gérés).",
            },
          },
          {
            subtitle: {
              en: "Database & Backend Storage",
              fr: "Bases de Données & Stockage Backend",
            },
            text: {
              en: "PostgreSQL, Turso / LibSQL (distributed edge SQL), Redis (caching and pub/sub), and Supabase. All databases feature hardware encryption at rest and mandatory TLS in transit.",
              fr: "PostgreSQL, Turso / LibSQL (SQL distribué à la périphérie), Redis (mise en cache) et Supabase. Toutes nos bases de données sont chiffrées au repos et utilisent obligatoirement TLS en transit.",
            },
          },
          {
            subtitle: {
              en: "Mobile Services & Push Infrastructure",
              fr: "Services Mobiles & Infrastructure Push",
            },
            text: {
              en: "Google Firebase (Firebase Authentication, Cloud Messaging FCM, Crashlytics) and Apple Push Notification service (APNs).",
              fr: "Google Firebase (Authentification, Firebase Cloud Messaging, Crashlytics) et le service Apple Push Notification (APNs).",
            },
          },
          {
            subtitle: {
              en: "Payment Gateways",
              fr: "Passerelles de Paiement",
            },
            text: {
              en: "Stripe Inc. (for card processing) and telecom Mobile Money operators (Airtel Money, MTN Mobile Money). Payment handling is restricted to PCI-DSS certified conduits.",
              fr: "Stripe Inc. (pour les cartes de crédit/débit) et les opérateurs de télécommunication Mobile Money (Airtel Money, MTN). Les flux financiers sont confinés aux réseaux certifiés PCI-DSS.",
            },
          },
        ],
      },
    },
    {
      id: "data-subject-rights",
      category: "privacy",
      badge: { en: "Section 6", fr: "Article 6" },
      title: {
        en: "6. Your Global Privacy Rights (GDPR, CCPA/CPRA & Local Laws)",
        fr: "6. Vos Droits Fondamentaux (RGPD, CCPA/CPRA & Lois Locales)",
      },
      summary: {
        en: "Full enumeration of individual rights to access, correct, delete, port, and restrict the use of your personal data.",
        fr: "Énumération complète de vos droits d'accès, de rectification, d'effacement, de portabilité et de limitation.",
      },
      content: {
        subsections: [
          {
            subtitle: {
              en: "Rights Under GDPR (European Union & UK Citizens)",
              fr: "Droits Garantis par le RGPD (Résidents de l'UE et du Royaume-Uni)",
            },
            text: {
              en: "Under Regulation (EU) 2016/679, you hold the following rights:",
              fr: "En vertu du Règlement (UE) 2016/679, vous bénéficiez des prérogatives suivantes :",
            },
            bullets: [
              {
                en: "Right of Access (Art. 15): Obtain confirmation of whether your data is processed, and receive a portable copy.",
                fr: "Droit d'accès (Art. 15) : Obtenir la confirmation que vos données sont traitées et en recevoir une copie complète.",
              },
              {
                en: "Right to Rectification (Art. 16): Request correction of inaccurate or incomplete personal records.",
                fr: "Droit de rectification (Art. 16) : Exiger la mise à jour de données inexactes ou incomplètes.",
              },
              {
                en: "Right to Erasure / 'Right to be Forgotten' (Art. 17): Request permanent deletion of your data when no longer necessary.",
                fr: "Droit à l'effacement / « Droit à l'oubli » (Art. 17) : Demander la suppression irréversible de vos informations personnelles.",
              },
              {
                en: "Right to Restriction of Processing (Art. 18): Restrict processing during verification of data accuracy or objections.",
                fr: "Droit à la limitation du traitement (Art. 18) : Suspendre temporairement l'utilisation de vos données en cas de contestation.",
              },
              {
                en: "Right to Data Portability (Art. 20): Receive your personal data in a structured, machine-readable format (JSON/CSV).",
                fr: "Droit à la portabilité (Art. 20) : Récupérer vos données dans un format structuré et lisible par machine (JSON/CSV).",
              },
              {
                en: "Right to Object (Art. 21): Object at any time to processing based on legitimate interests.",
                fr: "Droit d'opposition (Art. 21) : Vous opposer à tout moment au traitement fondé sur un intérêt légitime.",
              },
              {
                en: "Right to Lodge a Complaint: You have the right to lodge a complaint with an official Supervisory Authority (such as the CNIL in France, the ICO in the UK, or your local data protection agency).",
                fr: "Droit de réclamation : Vous avez le droit d'introduire une réclamation auprès d'une autorité de contrôle compétente (telle que la CNIL en France, l'APD en Belgique ou l'autorité de votre pays).",
              },
            ],
          },
          {
            subtitle: {
              en: "California Consumer Privacy Act (CCPA / CPRA Disclosures)",
              fr: "Droits des Résidents de Californie (CCPA / CPRA)",
            },
            text: {
              en: "If you reside in California, United States, California law grants specific protections:",
              fr: "Si vous résidez en Californie, la législation de cet État vous octroie des protections spécifiques :",
            },
            bullets: [
              {
                en: "Right to Know & Access: Learn the categories and specific pieces of personal information collected over the preceding 12 months.",
                fr: "Droit d'accès et d'information sur les catégories de données collectées au cours des 12 derniers mois.",
              },
              {
                en: "Right to Delete: Request deletion of personal information collected from you.",
                fr: "Droit de suppression de vos données personnelles collectées.",
              },
              {
                en: "Right to Correct: Request correction of inaccurate personal data.",
                fr: "Droit de rectification des informations personnelles inexactes.",
              },
              {
                en: "Do Not Sell or Share My Personal Information: We declare under penalty of perjury that we DO NOT sell personal information to third parties, and we DO NOT share your data for cross-context behavioral advertising.",
                fr: "Non-vente de données : Nous déclarons formellement que nous ne vendons PAS vos informations personnelles à des tiers et ne les partageons PAS à des fins de ciblage publicitaire.",
              },
              {
                en: "Non-Discrimination: We will never discriminate against you (deny services, charge different prices, or degrade quality) for exercising any of your CCPA rights.",
                fr: "Non-discrimination : Nous ne vous pénaliserons jamais (ni refus de service, ni tarification différente) pour avoir exercé vos droits.",
              },
            ],
          },
          {
            subtitle: {
              en: "Republic of the Congo (Law No. 29-2019 Protection)",
              fr: "République du Congo (Protection selon la Loi n° 29-2019)",
            },
            text: {
              en: "In accordance with Law No. 29-2019 of October 10, 2019 on the Protection of Personal Data in the Republic of the Congo, all Congolese citizens and residents are guaranteed the right to confidentiality, human dignity, and secure processing of personal identifiers.",
              fr: "Conformément à la loi n° 29-2019 du 10 octobre 2019 portant protection des données à caractère personnel en République du Congo, tout citoyen et résident congolais dispose d'un droit inaliénable à la confidentialité, au respect de la vie privée et à la sécurité de ses identifiants numériques.",
            },
          },
          {
            subtitle: {
              en: "Children's Privacy Protection (COPPA & CalOPPA Compliance)",
              fr: "Protection des Enfants (Conformité COPPA & CalOPPA)",
            },
            text: {
              en: "Our applications and services are not directed at children under the age of 13 (or under 16 within the European Economic Area). We do not knowingly collect personal information from minors. If you believe that a minor has provided us with personal data without parental consent, please contact hello@inefable.dev immediately, and we will delete the data without delay.",
              fr: "Nos applications et services ne sont pas destinés aux enfants de moins de 13 ans (ou moins de 16 ans au sein de l'Espace Économique Européen). Nous ne collectons pas sciemment de données relatives à des mineurs. Si vous pensez qu'un mineur nous a transmis des informations sans accord parental, contactez immédiatement hello@inefable.dev pour suppression immédiate.",
            },
          },
        ],
      },
    },
    {
      id: "account-and-data-deletion",
      category: "deletion",
      badge: { en: "Section 7 — Mandatory", fr: "Article 7 — Procédure Obligatoire" },
      title: {
        en: "7. Account & Data Deletion Procedure (Apple Guideline 5.1.1(v) & Google Play)",
        fr: "7. Procédure de Suppression de Compte & Données (Apple 5.1.1(v) & Google Play)",
      },
      summary: {
        en: "Explicit instructions for permanently deleting user accounts and purging personal data both in-app and via web/email.",
        fr: "Instructions pas à pas pour supprimer définitivement votre compte utilisateur et purger vos données depuis l'application ou par le web.",
      },
      content: {
        paragraphs: [
          {
            en: "In compliance with Apple App Store Review Guideline 5.1.1(v) and Google Play Developer Data Safety mandates, every user has the absolute right to terminate their account and permanently erase all associated personal data at any time, easily and without unnecessary hurdles.",
            fr: "En stricte conformité avec la directive 5.1.1(v) de l'Apple App Store et les règles de sécurité des données de Google Play, tout utilisateur a le droit absolu de clôturer son compte et d'effacer définitivement toutes les données personnelles associées, à tout moment et sans démarche complexe.",
          },
        ],
        subsections: [
          {
            subtitle: {
              en: "Method 1: Direct In-App Deletion",
              fr: "Méthode 1 : Suppression Directe dans l'Application Mobile",
            },
            text: {
              en: "If you are using any of our mobile applications with user registration (e.g. Rhodium, Koyeba, MyBGR):",
              fr: "Si vous utilisez l'une de nos applications mobiles comportant un compte utilisateur (ex. Rhodium, Koyeba, MyBGR) :",
            },
            bullets: [
              {
                en: "1. Open the mobile app on your iOS or Android device.",
                fr: "1. Ouvrez l'application sur votre appareil iOS ou Android.",
              },
              {
                en: "2. Navigate to Profile / Settings > Security & Account.",
                fr: "2. Rendez-vous dans Profil / Paramètres > Sécurité & Compte.",
              },
              {
                en: "3. Tap 'Delete Account' (or 'Supprimer mon compte').",
                fr: "3. Appuyez sur « Supprimer mon compte ».",
              },
              {
                en: "4. Confirm your selection. Your authentication credentials, profile information, and active tokens are purged immediately from production databases.",
                fr: "4. Confirmez votre choix. Vos identifiants d'authentification, informations de profil et tokens actifs sont immédiatement purgés des bases de production.",
              },
            ],
          },
          {
            subtitle: {
              en: "Method 2: Web & Email Self-Serve Deletion Request",
              fr: "Méthode 2 : Demande Web & Email Autonome",
            },
            text: {
              en: "If you cannot access your mobile device or prefer a web-based deletion request:",
              fr: "Si vous n'avez plus accès à votre appareil mobile ou préférez effectuer une demande par écrit :",
            },
            bullets: [
              {
                en: "Send an email to hello@inefable.dev with the subject line: 'Account & Data Deletion Request'.",
                fr: "Envoyez un email à hello@inefable.dev avec pour objet : « Demande de suppression de compte et données ».",
              },
              {
                en: "Include the name of the application (e.g. Volten AI, Rhodium, Koyeba, MyBGR) and your registered email address or username.",
                fr: "Indiquez le nom de l'application concernée (ex. Volten AI, Rhodium, Koyeba, MyBGR) ainsi que votre adresse email ou pseudonyme associé.",
              },
              {
                en: "Service Level Agreement (SLA): We acknowledge receipt within 48 hours and permanently delete all records within 30 days. You will receive a formal confirmation receipt once deletion is completed.",
                fr: "Délai de traitement : Nous accusons réception sous 48 heures et procédons à la suppression irréversible sous 30 jours au plus tard. Un récépissé de confirmation vous est adressé à l'issue de l'opération.",
              },
            ],
          },
          {
            subtitle: {
              en: "Data Retention & Post-Deletion Purge Details",
              fr: "Détails de la Purge et Rétention Résiduelle",
            },
            text: {
              en: "Upon account deletion, all active databases immediately sever links to your identity. Encrypted system backups overwrite naturally on a rolling 30-day lifecycle, after which no copies remain.",
              fr: "Dès la validation de la suppression, les bases actives rompent immédiatement tout lien avec votre identité. Les sauvegardes chiffrées du système s'écrasent naturellement selon un cycle de 30 jours, après quoi aucune copie ne subsiste.",
            },
          },
        ],
        alert: {
          type: "warning",
          title: {
            en: "Irreversible Action",
            fr: "Action Irréversible",
          },
          text: {
            en: "Deleting your account is permanent. It removes active subscriptions, saved resumes, tournament scores, and ticket purchase history. This action cannot be undone.",
            fr: "La suppression de votre compte est définitive. Elle entraîne l'effacement de vos abonnements actifs, de vos CV enregistrés, de vos scores de tournois et de l'historique de vos billets. Cette action ne peut pas être annulée.",
          },
        },
      },
    },
    {
      id: "terms-of-service",
      category: "terms",
      badge: { en: "Section 8 — Terms", fr: "Article 8 — Conditions" },
      title: {
        en: "8. Terms of Service — Acceptance, License & Permitted Use",
        fr: "8. Conditions Générales d'Utilisation — Acceptation, Licence & Usage",
      },
      summary: {
        en: "Binding contractual terms governing your rights to install, access, and interact with our applications and websites.",
        fr: "Dispositions contractuelles régissant vos droits d'installation, d'accès et d'utilisation de nos applications et sites.",
      },
      content: {
        paragraphs: [
          {
            en: "By accessing, downloading, browsing, or utilizing any website, mobile application, or digital service developed or operated by Inefable Koumba and MAZALA-FIRM, you expressly agree to be bound by these Terms of Service. If you do not agree to these terms, you must refrain from accessing or installing our software.",
            fr: "En accédant, téléchargeant, consultant ou utilisant tout site web, application mobile ou service numérique développé ou édité par Inefable Koumba et MAZALA-FIRM, vous acceptez expressément d'être lié par les présentes Conditions Générales d'Utilisation. Si vous n'adhérez pas à ces dispositions, vous devez renoncer à utiliser nos logiciels.",
          },
        ],
        subsections: [
          {
            subtitle: {
              en: "License Grant",
              fr: "Concession de Licence",
            },
            text: {
              en: "We grant you a personal, revocable, non-exclusive, non-transferable, non-sublicensable, limited license to download and run our applications on personal devices strictly for personal or authorized professional use, subject to these Terms.",
              fr: "Nous vous accordons une licence personnelle, révocable, non exclusive, non transférable et limitée vous autorisant à télécharger et exécuter nos applications sur vos appareils personnels pour un usage privé ou professionnel autorisé, sous réserve du respect des présentes conditions.",
            },
          },
          {
            subtitle: {
              en: "Prohibited Uses & User Conduct",
              fr: "Comportements Interdits & Règles de Conduite",
            },
            text: {
              en: "When using our applications or platforms, you agree that you will NOT:",
              fr: "En utilisant nos applications ou plateformes, vous vous engagez formellement à NE PAS :",
            },
            bullets: [
              {
                en: "Reverse engineer, decompile, disassemble, or attempt to derive source code from any compiled binary, bytecode, or proprietary API without prior written consent.",
                fr: "Rétro-ingénier, décompiler, désassembler ou tenter d'extraire le code source de tout binaire ou API propriétaire sans accord écrit préalable.",
              },
              {
                en: "Deploy automated bots, scrapers, web spiders, or crawlers that disrupt service performance, bypass rate limits, or harvest user data.",
                fr: "Déployer des robots, scrapers ou scripts automatisés perturbant le service, contournant les limites d'appels ou aspirant des données utilisateurs.",
              },
              {
                en: "Exploit, scan, or probe software vulnerabilities or transmit viruses, worms, malware, or destructive code.",
                fr: "Exploiter ou tester des vulnérabilités de sécurité, ou transmettre des virus, malwares ou charges destructrices.",
              },
              {
                en: "Impersonate any person or entity, forge header tokens, or misrepresent affiliation with Inefable Koumba, MAZALA-FIRM, or partner entities.",
                fr: "Usurper l'identité d'un tiers, falsifier des en-têtes d'authentification ou prétendre fallacieusement représenter Inefable Koumba ou MAZALA-FIRM.",
              },
              {
                en: "Utilize our services for illegal activities, illicit money laundering, distribution of abusive or unlawful material, or violation of third-party intellectual property.",
                fr: "Utiliser nos services à des fins illégales, de blanchiment d'argent, de diffusion de contenus illicites ou de violation de propriété intellectuelle.",
              },
            ],
          },
        ],
      },
    },
    {
      id: "purchases-and-subscriptions",
      category: "terms",
      badge: { en: "Section 9 — Terms", fr: "Article 9 — Conditions" },
      title: {
        en: "9. In-App Purchases, Subscriptions & Financial Transactions",
        fr: "9. Achats Intégrés, Abonnements & Transactions Financières",
      },
      summary: {
        en: "Rules governing digital goods, mobile app billing through Apple & Google, telecom mobile money, and refund mechanisms.",
        fr: "Règles applicables aux biens numériques, à la facturation via Apple & Google, aux paiements Mobile Money et aux remboursements.",
      },
      content: {
        subsections: [
          {
            subtitle: {
              en: "Apple App Store & Google Play In-App Purchases",
              fr: "Achats Intégrés Apple App Store & Google Play",
            },
            text: {
              en: "All digital purchases and recurring subscriptions conducted within our iOS or Android applications are processed through the official billing mechanisms of Apple Inc. (Apple Media Services Terms and Conditions) or Google LLC (Google Play Terms of Service). Subscriptions automatically renew unless canceled at least 24 hours prior to the end of the current billing cycle via your App Store or Google Play account management settings.",
              fr: "Tous les achats de biens numériques et abonnements récurrents réalisés au sein de nos applications iOS ou Android sont gérés par les mécanismes de facturation d'Apple Inc. ou de Google LLC. Les abonnements sont renouvelés automatiquement sauf résiliation au moins 24 heures avant l'échéance dans les paramètres de votre compte App Store ou Google Play.",
            },
          },
          {
            subtitle: {
              en: "Mobile Money & Direct Web Purchases",
              fr: "Paiements Mobile Money & Transactions Web Directes",
            },
            text: {
              en: "For web-based services, event tickets (Rhodium), or donation transactions (Jecontribue), payment is executed via verified Mobile Money operators or authorized payment gateways. All prices are clearly quoted prior to order confirmation, including applicable taxes or telecom fees.",
              fr: "Pour les services web, la billetterie (Rhodium) ou les dons (Jecontribue), les paiements sont exécutés via les opérateurs Mobile Money agréés ou passerelles de paiement partenaires. Les tarifs sont toujours affichés clairement avant validation.",
            },
          },
          {
            subtitle: {
              en: "Refund Policy",
              fr: "Politique de Remboursement",
            },
            text: {
              en: "For in-app purchases through mobile stores, refunds are governed strictly by Apple's or Google's respective refund policies. For direct transactions, refunds are granted if an event is cancelled by the organizer or if an unresolvable technical failure on our end prevented the delivery of the purchased service.",
              fr: "Pour les achats mobiles intégrés, les remboursements relèvent exclusivement des politiques d'Apple ou de Google. Pour les règlements directs, un remboursement est accordé en cas d'annulation d'un événement par l'organisateur ou de défaillance technique majeure imputable à notre infrastructure.",
            },
          },
        ],
      },
    },
    {
      id: "intellectual-property",
      category: "terms",
      badge: { en: "Section 10 — Terms", fr: "Article 10 — Propriété" },
      title: {
        en: "10. Intellectual Property Rights & Ownership",
        fr: "10. Droits de Propriété Intellectuelle & Titularité",
      },
      summary: {
        en: "Protection of software code, algorithms, UI designs, brand marks, and proprietary systems created by Inefable Koumba.",
        fr: "Protection du code source, des algorithmes, de l'interface utilisateur, des marques et des architectures conçues par Inefable Koumba.",
      },
      content: {
        paragraphs: [
          {
            en: "All intellectual property rights in and to our applications, websites, codebases, microservices, APIs, algorithms, visual layouts, graphical assets, icons, logos, brand names (including Inefable Koumba, MAZALA-FIRM, Volten AI, Rhodium, Koyeba, MyBGR, and Jecontribue) are and remain the exclusive property of Inefable Koumba (or our licensors and project partners).",
            fr: "Tous les droits de propriété intellectuelle relatifs à nos applications, sites, bases de code, microservices, API, algorithmes, interfaces graphiques, icônes, logos et dénominations commerciales (notamment Inefable Koumba, MAZALA-FIRM, Volten AI, Rhodium, Koyeba, MyBGR et Jecontribue) sont et demeurent la propriété exclusive d'Inefable Koumba (ou de ses partenaires et donneurs de licence).",
          },
          {
            en: "Nothing in these Terms grants you any right, title, or interest in our trademarks, trade secrets, copyrighted software, or patented systems, except for the limited license granted herein.",
            fr: "Aucune disposition des présentes ne saurait vous conférer un quelconque droit de propriété sur nos marques, secrets d'affaires ou codes protégés, en dehors de la licence d'usage strictement concédée.",
          },
        ],
      },
    },
    {
      id: "disclaimer-and-liability",
      category: "terms",
      badge: { en: "Section 11 — Terms", fr: "Article 11 — Responsabilité" },
      title: {
        en: "11. Disclaimer of Warranties & Limitation of Liability",
        fr: "11. Exclusion de Garanties & Limitation de Responsabilité",
      },
      summary: {
        en: "Standard legal disclaimer governing service availability, performance, and maximum statutory liability limits.",
        fr: "Clauses légales régissant la disponibilité du service, la performance et les plafonds légaux de responsabilité.",
      },
      content: {
        paragraphs: [
          {
            en: "OUR APPLICATIONS, WEBSITES, AND DIGITAL SERVICES ARE PROVIDED ON AN 'AS IS' AND 'AS AVAILABLE' BASIS, WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, STATUTORY, OR OTHERWISE, INCLUDING WITHOUT LIMITATION ANY IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, OR NON-INFRINGEMENT.",
            fr: "NOS APPLICATIONS, SITES ET SERVICES SONT FOURNIS « EN L'ÉTAT » ET « SELON DISPONIBILITÉ », SANS GARANTIE D'AUCUNE SORTE, EXPRESSE OU TACITE, Y COMPRIS LES GARANTIES DE QUALITÉ MARCHANDE, D'ADÉQUATION À UN USAGE PARTICULIER OU DE NON-CONTREFAÇON.",
          },
          {
            en: "TO THE MAXIMUM EXTENT PERMITTED UNDER APPLICABLE LAW, INEFABLE KOUMBA AND MAZALA-FIRM SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES (INCLUDING LOSS OF PROFITS, LOSS OF DATA, DEVICE MALFUNCTION, OR BUSINESS INTERRUPTION) ARISING OUT OF OR RELATING TO YOUR ACCESS TO OR USE OF (OR INABILITY TO ACCESS OR USE) OUR SERVICES.",
            fr: "DANS TOUTE LA MESURE PERMISE PAR LE DROIT APPLICABLE, INEFABLE KOUMBA ET MAZALA-FIRM NE POURRONT EN AUCUN CAS ÊTRE TENUS RESPONSABLES DES DOMMAGES INDIRECTS, ACCESSOIRES, SPÉCIAUX OU CONSÉCUTIFS (NOTAMMENT PERTE DE PROFITS, PERTE DE DONNÉES, DYSFONCTIONNEMENT DE MATÉRIEL OU INTERRUPTION D'ACTIVITÉ) RÉSULTANT DE L'UTILISATION OU DE L'IMPOSSIBILITÉ D'UTILISER NOS SERVICES.",
          },
        ],
      },
    },
    {
      id: "governing-law-and-contact",
      category: "privacy",
      badge: { en: "Section 12 — Final", fr: "Article 12 — Litiges & Contact" },
      title: {
        en: "12. Governing Law, Dispute Resolution & Contact Information",
        fr: "12. Loi Applicable, Règlement des Différends & Contact Officiel",
      },
      summary: {
        en: "Jurisdiction, dispute settlement mechanisms, and official communication channels for privacy inquiries and legal notices.",
        fr: "Juridiction compétente, modalités de résolution amiable des litiges et coordonnées officielles du DPO.",
      },
      content: {
        paragraphs: [
          {
            en: "These Terms and all matters arising out of our Privacy Policy shall be governed by and construed in accordance with the laws of the Republic of the Congo, without regard to conflict of law principles, alongside international data protection norms applicable to cross-border consumers (including mandatory consumer protection statutes in the user's country of habitual residence).",
            fr: "Les présentes conditions et toute question relative à la protection des données sont régies par le droit de la République du Congo, sans préjudice des dispositions impératives d'ordre public protectrices des consommateurs dans leur pays de résidence habituelle.",
          },
          {
            en: "Before filing any formal legal proceeding, you agree to contact us in good faith to seek an amicable, swift resolution.",
            fr: "Avant toute action judiciaire, vous convenez de nous contacter de bonne foi afin de rechercher une issue amiable et rapide au différend.",
          },
        ],
        subsections: [
          {
            subtitle: {
              en: "Official Contact & Data Protection Inquiries",
              fr: "Contact Officiel & Délégué aux Données",
            },
            text: {
              en: "For any privacy questions, exercise of GDPR/CCPA rights, app compliance verification, or legal notices:",
              fr: "Pour toute question relative à la confidentialité, l'exercice de vos droits ou une notification légale :",
            },
            bullets: [
              {
                en: "Full Name: Surprise Inefable KOUMBA MISSOUNDOU (Inefable Koumba)",
                fr: "Nom complet : Surprise Inefable KOUMBA MISSOUNDOU (Inefable Koumba)",
              },
              {
                en: "Professional Entity: MAZALA-FIRM / Inefable Koumba",
                fr: "Structure : MAZALA-FIRM / Inefable Koumba",
              },
              {
                en: "Location: Brazzaville, Republic of the Congo",
                fr: "Localisation : Brazzaville, République du Congo",
              },
              {
                en: "Direct Legal / DPO Email: hello@inefable.dev",
                fr: "Email direct DPO / Légal : hello@inefable.dev",
              },
              {
                en: "Response Time Guarantee: All legitimate privacy requests are answered and acknowledged within 48 hours and fulfilled within 30 days maximum.",
                fr: "Engagement de réponse : Toute demande légitime est prise en compte sous 48h et traitée sous 30 jours maximum.",
              },
            ],
          },
        ],
      },
    },
  ],
};
