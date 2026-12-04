# OnSeCapte 🚀 (v2.0.0)

> **Note :** Ce projet a été réalisé en mode **Vibe Coding** ! Il est né d'un besoin concret au sein de notre groupe d'amis : nous ne trouvions aucun logiciel ou application adapté pour organiser facilement nos sorties et activités ensemble.

🌐 **Application déployée :** [https://onsecapte-25bae.web.app](https://onsecapte-25bae.web.app)

## 🛠️ Stack Technique

- **Frontend :** React (Vite) + TypeScript (mode strict)
- **Style :** Tailwind CSS + Lucide Icons + React-Markdown
- **Backend / BaaS :** Firebase (Authentication & Cloud Firestore)

---

## ✨ Fonctionnalités Principales

### 1. Authentification & Profil (`Auth`)
- Connexion / Inscription sécurisée avec Firebase Auth (Google & Email/Mot de passe).
- Protection des routes privées.
- **Gestion du Pseudo :** Les utilisateurs peuvent modifier leur pseudo (nom d'affichage) à tout moment via une modale dédiée.
- **Synchronisation Globale :** Les pseudos sont synchronisés en temps réel dans une collection globale `users` sur Firestore, garantissant que tout l'historique d'événements et de votes reflète toujours le nom actuel de l'utilisateur.

### 2. Gestion des Groupes (`Dashboard`)
- **Création de Groupe :** Limite stricte de 3 groupes créés par utilisateur.
- **Rejoindre un groupe :** Système de code d'invitation unique (ex: `A8X9K2`) avec protection rate-limiting contre les tentatives abusives.
- **Vue Dashboard :** Visualisation élégante de tous les groupes dont l'utilisateur est membre.

### 3. Vue Détaillée d'un Groupe & Administration (`GroupDetails`)

L'interface est organisée en quatre **onglets** : **Événements**, **Planning**, **Membres** et **Statistiques**.

#### Onglet Événements
- **Administration du Groupe & Transfert :**
  - **Édition des informations (`EditGroupModal`) :** Le gérant peut modifier le nom, la description (avec support du Markdown) et importer une **photo de groupe ainsi qu'une bannière personnalisée** avec un **système de recadrage intégré**.
  - **Interface Profil de Groupe :** Affichage riche type "Twitter/X" avec une bannière pleine largeur, la photo de profil, et la description Markdown.
  - **Suppression :** Le gérant peut supprimer définitivement son groupe avec confirmation visuelle.
  - **Transfert de propriété (`TransferOwnershipModal`) :** Le gérant peut transférer la propriété avec affichage explicite des **noms réels des membres**.
- **Lien d'invitation partageable (`InviteLinkButton`) :**
  - En plus du code court, le gérant peut copier un **lien d'invitation direct** (ex: `https://app.example.com/join/ABCD1234`) d'un simple clic avec retour visuel immédiat ("Lien copié !").
  - La route `/join/:inviteCode` gère l'adhésion directe et idempotente pour les utilisateurs connectés (redirection automatique ou bouton d'accès direct).
  - Pour les visiteurs non connectés, l'invitation est conservée en `sessionStorage` et l'utilisateur est automatiquement redirigé vers l'invitation dès sa connexion via Google.
- **Gestion, Filtrage & Consultation des Événements (`GroupEventsTab`) :**
  - **Désengorgement de la vue "Tous" & Catégorie "Passés" dédiée :**
    - Le filtre **"Tous"** n'affiche désormais que les **événements actifs** (*En recherche* et *À venir*), évitant la surcharge visuelle avec d'anciens événements obsolètes.
    - Les événements passés sont isolés dans leur propre catégorie / onglet **"Passés"**.
    - **Compteurs dynamiques :** Chaque bouton de statut affiche un badge de comptage en temps réel (*Tous (N)*, *En recherche (N)*, *À venir (N)*, *Passés (N)*).
    - **Bannière d'accès rapide aux archives :** Lorsqu'on consulte "Tous" et que des événements passés existent, un encart discret en bas de liste permet de basculer en un clic vers la vue des événements passés.
  - **Bascule Grille vs Liste (`EventViewToggle`) & Vue Liste sur 2 niveaux (`EventListItem`, `EventActionsMenu`, `EventListDateBadge`, `EventListDescription`) :**
    - **Bouton Bascule Unique (`EventViewToggle`) :** Un seul bouton icône élégant et accessible (`aria-label`, `title`), sans texte parasite, dont l'icône reflète le mode vers lequel basculer (icône grille ↔ icône liste). Mémorisation automatique de la préférence dans le `localStorage` via `useEventsViewMode`.
    - **Disposition Structurée sur Deux Niveaux & Alignement Parfait des Colonnes :**
      - **Ligne 1 (En-tête aligné) :** 
        - **Prix** à largeur fixe (`w-14 sm:w-16 shrink-0 text-center`) et **Catégorie** à largeur fixe (`w-24 sm:w-28 shrink-0`), positionnés **avant le titre** pour garantir un alignement vertical parfait des titres d'une ligne à l'autre.
        - **Titre** prenant tout l'espace disponible restant avec troncature intelligente par ellipsis (`text-overflow: ellipsis`) évitant tout saut de ligne indésirable.
        - **Menu « ⋯ » discret (`EventActionsMenu`) :** Regroupement des actions secondaires (Modifier, Supprimer) dans un menu contextuel déroulant, libérant un espace précieux à l'écran.
      - **Ligne 2 (Consensus, Date, Statut, Lieu & Participants) :**
        - Statut & date sous forme de badge horizontal compact (`EventListDateBadge`), lieu tronqué avec icône.
        - Résumé des participants (`EventParticipationBadge` en mode compact) et boutons de participation rapide (*Présent* / *Je ne sais pas* / *Pas dispo*).
      - **Ligne 3 (Description repliable) :** Si renseignée, aperçu textuel fluide avec possibilité de dépliage instantané en Markdown riche (`MarkdownView`) sans quitter la liste.
      - **Optimisation Mobile-First (360 px) :** Aucun débordement, aucun chevauchement, même sur les écrans les plus étroits.
  - **Tri Intelligent des Événements (`EventSortDropdown` & `eventSortUtils`) :** Menu déroulant moderne avec tri chronologique par date (*Prochains événements d'abord*, *Plus lointains d'abord*), par date de création récente, par prix (croissant / décroissant), ainsi que le **tri alphabétique par Catégorie** (*Catégorie : Ordre alphabétique* avec tri secondaire par date).
  - **Nombre de Participants & Réponses en Direct (`EventParticipationBadge`) :** Chaque carte et chaque ligne affiche un badge récapitulatif clair indiquant le nombre de participants confirmés (*ex: "4 participants"*), les réponses incertaines (*ex: "1 incertain"* / *"1 ?"*) ainsi que les réponses en attente (*ex: "2 en attente"*), offrant une visibilité immédiate sans ouvrir l'événement.
  - **Actions rapides :** Possibilité de répondre directement (*Je participe* / *Je ne sais pas* / *Pas dispo*) et d'accéder aux actions de modification/suppression depuis les cartes et lignes.
  - **Création & Détails complets :** Gestion avec modales, filtres par catégorie (`CategoryDropdown`) et par statut (*Tous*, *En recherche*, *À venir*, *Passés*). Lieu (avec lien Google Maps) et lien externe (réservation, menu...) intégrés.

#### Onglet Planning & Visualisation des Événements (`GroupPlanningTab`, `GroupPlanningCalendarGrid`, `GroupPlanningWeekButton`)
- **Remplissage Rapide par Semaine & par Jour de Semaine (`planningBulkUtils` & `GroupPlanningWeekButton`) :**
  - **Sélection d'une semaine complète en un clic :** Chaque ligne du calendrier dispose désormais d'un bouton dédié affichant le numéro de semaine ISO (`S40`, `S41`, etc.) à gauche de la ligne. Un clic bascule instantanément les 3 créneaux (*Matin*, *Après-midi*, *Soirée*) de tous les jours modifiables de cette semaine selon le cycle *Dispo* ➔ *À confirmer* ➔ *Indispo* (avec mise à niveau automatique en *Dispo* si la semaine était partiellement remplie).
  - **Sélection par colonne de jour de semaine (`Lun`–`Dim`) unifiée :** Cliquer sur l'en-tête d'un jour (ex: *Mar*) applique la même bascule intelligente à toutes les occurrences futures de ce jour dans le mois.
  - **Protection des jours passés & Retour visuel immédiat :** Les jours déjà passés ne sont jamais altérés lors d'une sélection en masse, les semaines entièrement passées sont désactivées, et les boutons reflètent en temps réel l'état consolidé de la semaine ou de la colonne (vert, ambre ou neutre), accessibles au clavier et optimisés dès 320 px de largeur.
- **Visualisation Immédiate des Sorties dans le Calendrier (`CalendarEventChip` & `calendarEventUtils`) :**
  - **Affichage sur chaque date concernée :** Un événement à date unique apparaît sur son jour. Un événement à $N$ dates (jours arbitraires ponctuels, récurrents ou plage) apparaît exactement sur chacun de ses $N$ jours.
  - **Pastilles Intelligentes & Signaux Visuels Clairs :**
    - Titre de l'événement tronqué avec pastille à la couleur de la catégorie.
    - **Validé (`state: 'planifie'`) :** Style plein très contrasté et bordure nette.
    - **En sondage (`state: 'sondage'`) :** Style atténué translucide avec bordure pointillée (`border-dashed`) et affichage discret du consensus de présence (ex: `4/5`).
    - **Passé (`state: 'passe'`) :** Style grisé et estompé pour un confort de lecture optimal.
  - **Accessibilité Totale :** `aria-label` complet décrivant la sortie, la date, le consensus et le statut (ex: *"D&D, 20 septembre 2026, 4 sur 5 disponibles, en sondage"*), navigation complète au clavier (`Enter` / `Espace`) et `title` au survol.
  - **Gestion du Débordement (« +N autres ») :** Chaque cellule de calendrier conserve une hauteur stable (`min-h-[112px]`) garantissant l'alignement parfait de la grille. Les 2 premières pastilles sont affichées, puis un bouton compact `+N autre(s)` permet d'ouvrir la vue complète.
  - **Version Mobile Responsive (dès 360 px) (`CalendarDayEventDots`) :** Sur petit écran, les pastilles texte se condensent automatiquement en puces de couleur sous le numéro du jour. Un tap sur la case ouvre le panneau complet.
  - **Panneau Détail du Jour & Saisie Rapide de Disponibilité (`DayEventsModal`) :**
    - En un clic sur `+N` ou au tap sur mobile, ouverture d'un panneau listant toutes les sorties de la journée (catégorie, statut, consensus, bouton direct pour voir le détail).
    - **Lien direct avec la disponibilité :** Trois boutons instantanés (*Dispo*, *À confirmer*, *Indispo*) permettent d'ajuster sa disponibilité pour le jour en 1 seconde sans quitter la vue.
  - **Contrôles d'Affichage Dédiés (`GroupPlanningHeader`) :**
    - **Interrupteur Sorties :** Permet de masquer ou afficher les pastilles pour visualiser uniquement la grille de disponibilité brute sans perturbation.
    - **Interrupteur Passés :** Permet de masquer ou d'afficher les sorties passées.
    - **Préservation des fuseaux horaires :** Utilisation stricte de dates locales non altérées par les décalages UTC (`YYYY-MM-DD`).
- **Synchronisation en Temps Réel & Sauvegarde Automatique Débouncée :** Enregistrement automatique des disponibilités avec indicateur d'état en direct (*Enregistrement...*, *À jour*).

#### Onglet Membres (`MemberManagementPanel` & `MemberRow`)
- **Exclusion systématique et temps réel (Kick) :** Le gérant peut exclure un membre du groupe avec confirmation. Grâce à la synchronisation temps réel `onSnapshot` du groupe, **l'accès du membre est immédiatement révoqué sur son écran sans qu'il ait besoin de rafraîchir la page**. Toute modale ouverte est fermée, et la création ou modification d'événements est bloquée instantanément à 3 niveaux (UI, Service et Règles Firestore). Le membre exclu peut rejoindre à nouveau via le code ou le lien d'invitation.
- **Bannissement définitif (Ban) :** Le gérant peut bannir un membre. Son UID est ajouté à la liste `bannedMemberIds` et retiré de `members`. Toute tentative de réadhésion est bloquée côté service **et** dans les règles Firestore avec un message explicite : *"Vous ne pouvez pas rejoindre ce groupe car vous en avez été banni"*.
- **Levée de bannissement (Unban) :** Le gérant peut consulter la liste des membres bannis (avec récupération complète de leurs pseudos) et lever leur bannissement.
- **Quitter le groupe :** Chaque membre peut quitter volontairement le groupe avec confirmation modale. Le gérant est informé qu'il doit d'abord transférer la propriété avant de pouvoir quitter.
- **Transmission Automatique de la Propriété des Événements :** Lorsqu'un membre quitte un groupe (de son plein gré) ou en est exclu (kick ou ban), la propriété (`createdBy`, `createdByName`, `createdByPhoto`) de **l'ensemble des événements qu'il a créés est automatiquement transmise au gérant du groupe**. Les événements restent ainsi pérennes et gérables par le propriétaire du groupe, tandis que les votes et participations du membre sortant sont proprement purgés.

#### Onglet Statistiques (`GroupStatsPanel`)
- **Résumé global :** Nombre total d'événements avec répartition par statut (*En recherche*, *À venir*, *Passés*).
- **Activités favorites :** Répartition par catégorie avec barres de progression visuelles.
- **Membres les plus actifs :** Classement (Top 5) avec compteurs d'événements créés et de réponses de disponibilité.

### 4. Saisie des Disponibilités, Sondage & Heatmap de Dates (`EventDetails`)
- **Contrôles Stricts de Dates & Protection Anti-Erreur :**
  - **Interdiction Formelle des Dates Passées :** Impossible de fixer une date à un jour déjà passé (que ce soit via la Heatmap, la sélection rapide du podium ou les formulaires de création et modification). Le podium (Top 3) exclut automatiquement toute date passée.
  - **Respect Strict de la Plage Définie (`dateMode: 'range'`) :** Lorsqu'un événement a une plage de dates définie, il est strictement impossible de valider une date en dehors de cette plage (contrôle à 2 niveaux : validation JS en temps réel et garde-fou strict côté service `lockEventDate`).
  - **Transition Automatique vers l'État "Passé" (`state: 'passe'`) & Vue Épurée (`PastEventView`) :**
    - Dès qu'un événement confirmé voit sa date dépassée, il bascule automatiquement à l'état `passe`. Il est immédiatement sorti de la liste "Tous" pour désencombrer l'écran et reçoit le statut archivé avec persistance en base de données.
    - **Clôture Totale des Interactions de Présence :** Sur un événement passé, il est désormais **impossible d'interagir sur sa présence** (aucun bouton de vote, formulaires de disponibilité retirés, boutons rapides masqués sur les cartes et les lignes, et rejet strict côté service).
    - **Affichage Dédié en Lecture Seule :** La page de détails affiche une vue épurée et ciblée présentant uniquement :
      1. La **date exacte où l'événement s'est produit** (avec le créneau horaire).
      2. La **liste des personnes présentes** (avatars, pseudos et nombre de participants confirmés).
      3. La **description complète de l'événement** (au format Markdown).
- **Fenêtre de Recherche, Plage de Dates & Moment Souhaité à la Création (`EventDateModeSelector`, `EventTimePreferencePicker`, `EventTimePreferenceBadge`) :**
  - **3 choix de date à la création et modification :**
    1. **Sans restriction :** L'algorithme analyse l'ensemble des plannings partagés glissants pour identifier les meilleures dates futures.
    2. **Plage de dates (Période restreinte) :** L'organisateur définit une fenêtre précise avec sélecteurs de *Date de début* et *Date de fin* (ex: *"Entre le 10 et le 25 du mois"*). Le calcul des scores, le podium et l'affichage interactif se restreignent automatiquement à cet intervalle (les dates extérieures sont atténuées et désactivées).
    3. **Date fixe :** Événement arrêté à un jour et un créneau horaire précis (contraint aux dates futures).
  - **Moment de la journée souhaité (`timePreference`) :**
    - Pour les modes *Sans restriction* et *Plage de dates*, l'organisateur peut préciser à la création comme à la modification le ou les moments souhaités en **multi-sélection** (*Matin*, *Après-midi*, *Soirée* ou *Peu importe* par défaut). Les événements existants sans champ sont automatiquement traités comme *Peu importe*.
    - **Badge contextuel unifié (`EventTimePreferenceBadge`) :** Lorsqu'un ou plusieurs créneaux spécifiques sont souhaités (ex: *« Soirée »*, *« Après-midi • Soirée »*), un badge dédié s'affiche sur les cartes (`EventCard`), les lignes de liste (`EventListItem`) et dans l'en-tête de la page de détails (`EventDetails`), tout en restant masqué si *Peu importe* pour préserver la sobriété visuelle.
    - **Prise en compte intelligente dans le Podium & la Heatmap :** Le calcul du Podium Top 3 (`assignPodiumRanks`) ainsi que l'intensité de la *Vue Jour* (`calculateDayAggregatedScore`) ne retiennent que les créneaux souhaités par l'organisateur (évitant par exemple de recommander un mardi matin pour un dîner souhaité en soirée).
  - **Indicateur visuel de plage :** Badge bleu informatif présent dans les listes d'événements et dans l'en-tête de la page de détails (*"Plage : 10 oct. - 25 oct."*).
- **Disponibilité Granulaire par Créneau Horaire (Matin, Après-midi, Soirée) :**
  - **3 créneaux horaires par jour :**
    - **Matin :** `8h - 12h`
    - **Après-midi :** `12h - 18h`
    - **Soirée :** `18h - 00h`
  - **Rétrocompatibilité totale & Zéro casse :** Les anciens votes exprimés en "jour entier" sont automatiquement lus comme disponibles sur les 3 créneaux sans nécessiter de migration lourde.
  - **Saisie Rapide & Accessible (`DaySlotAvailabilityPicker`, `GroupPlanningDayCell`) :**
    - Dans chaque cellule du calendrier de planning : 3 pastilles compactes `M`, `A`, `S` permettent de basculer l'état de chaque créneau en un clic direct sans ouvrir de modale.
    - Sur mobile et dans la modale du jour (`DayEventsModal`) : interface tactile avec sélecteur de créneaux et bouton rapide **« Toute la journée »** pour voter sur l'ensemble de la journée en un geste.
  - **Règle d'Agrégation Synthétique en Vue Jour :** Sans créneau spécifique ciblé, un membre compte comme disponible pour la journée s'il l'est sur **au moins un créneau** (approche souple et permissive).
- **Calendrier Choroplèthe & Heatmap Haute Lisibilité avec Bascule Vue Jour / Créneaux (`AvailabilityHeatmapCalendar`, `AvailabilityHeatmapCell` & `AvailabilityHeatmapLegend`) :**
  - **Bascule Instantanée Vue Jour / Vue Créneaux :**
    - **Vue Jour :** Vision globale de la journée avec intensité choroplèthe de présence consolidée.
    - **Vue Créneaux :** Chaque cellule est **scindée en 3 segments visuels distincts** (*Matin*, *Après-midi*, *Soirée*). Sur desktop, 3 colonnes interactives. Sur mobile, 3 micro-lignes horizontales pleine largeur évitant tout écrasement et débordement.
  - **Ergonomie Mobile & Cibles Tactiles (> 44px) :**
    - **Planning Groupe (`GroupPlanningDayCell`) :** Remplacement des 3 micro-boutons par une jauge visuelle continue à 3 segments colorés, sans aucun débordement horizontal. Clic direct sur la case ouvrant le sélecteur dédié `DaySlotAvailabilityPicker`.
    - **Saisie par Créneau (`DaySlotAvailabilityPicker`) :** Boutons de vote *Dispo*, *Peut-être*, *Indispo* et *Toute la journée* calibrés à une hauteur minimale de 44px pour une manipulation au pouce rapide, sans raté ni micro-clic accidentel.
    - **Ventilation (`DayAvailabilityDetails`) :** Onglets de créneaux agencés en grille 2x2 symétrique et cibles de verrouillage tactiles adaptées aux écrans tactiles.
  - **Échelle Séquentielle à Fort Contraste (Norme WCAG AA & AAA) :**
    - Calcul de l'intensité strictement **relatif au nombre de membres du groupe** (ex. 4 membres sur 5 = 80%).
    - 5 paliers bien tranchés avec saut de luminance marqué, permettant de repérer les meilleurs créneaux en moins de 2 secondes :
      - `0%` : Fond sombre neutre de calendrier (`bg-slate-900/50 border-slate-800/80`), sans aucune teinte verte pour ne pas fausser la perception, bien distinct des jours hors plage et passés.
      - `25%` : Faible disponibilité (`bg-emerald-950/70 border-emerald-800/90 text-emerald-200`), teinte émeraude subtile avec bordure nette.
      - `50%` : Disponibilité modérée (`bg-emerald-800/80 border-emerald-600 text-white`), vert moyen franc tranchant nettement avec le palier précédent.
      - `75%` : Bonne disponibilité (`bg-emerald-600 border-emerald-400 text-white font-extrabold`), vert émeraude vif et lumineux.
      - `100%` : Présence optimale / unanime (`bg-emerald-400 border-emerald-200 text-slate-950 font-black`), couleur menthe éclatante avec texte noir très contrasté (> 11:1, conforme WCAG AAA) qui attire immédiatement le regard.
  - **Contenu des Cases Sans Troncature (`X/Y`) :**
    - Remplacement des badges texte coupés (`3 di…`) par un affichage synthétique et universel **`X/Y`** (ex. `3/5`, `4/5`), garanti sans aucun retour ni texte tronqué dès 320px de largeur d'écran.
    - Numéro du jour mis en valeur en gras en en-tête, ratio de présence affiché en secondaire.
    - Tooltip desktop complet au survol (ex: *"Mercredi 14 octobre 2026 : 4 membre(s) disponible(s) sur 5 (80%) • Rang #1 au podium"*).
  - **Séparation Nette des Signaux Visuels & Accessibilité :**
    - **Remplissage de fond :** Indique uniquement le niveau d'intensité des disponibilités (0% à 100%).
    - **Podium (Top 3 par Date et Créneau) :** Médaille colorée compacte dans son cadre individuel (`🥇`, `🥈`, `🥉`) en haut à droite, sans débordement ni bordure sur la case pour éviter toute confusion avec la sélection ou le hover.
    - **Sélection :** Anneau bleu épais avec décalage franc (`ring-2 ring-primary-400 ring-offset-2 ring-offset-slate-950`), immédiatement dissociable du podium.
    - **Aujourd'hui :** Point indicateur bleu ciel dédié (`ring-2 ring-sky-400/40`) à côté du numéro du jour.
    - **Jours passés & Hors plage :** Traitement différencié (opacité à 45% et libellé "passé" pour les jours passés, hachures en bordure pointillée pour les jours hors intervalle).
  - **Légende Unifiée & Pliable (`AvailabilityHeatmapLegend`) :**
    - Zone unique dynamique connectée directement aux styles de la heatmap, regroupant les 5 paliers d'intensité avec leurs pourcentages exacts et la clé de tous les indicateurs (Podium, Sélection, Aujourd'hui, Inactif / Passé).
    - Volet accordéon repliable sur mobile pour libérer l'espace visuel au besoin.
  - **Encart « Meilleurs créneaux » Recommandés (`PodiumShortcuts`) :**
    - Cartes d'accès rapide au Top 3 présentant la date, le créneau horaire précis, le rang et le ratio de présence (`4/5 (80%) • Soirée`).
    - Clic direct pour sélectionner la date et le créneau, basculant automatiquement le calendrier sur le mois adéquat.
- **Détails Nominatifs & Ventilation par Créneau Haute Ergonomie (`DayAvailabilityDetails`, `DayMemberChip`, `DayStatusAccordion`, `DayLockFooter`, `DayLockConfirmModal`) :**
  - **En-tête Enrichi & Consensus Synthétique :**
    - Rappel automatique du nom de l'événement en en-tête de carte.
    - Suppression du doublon icône SVG / emoji sur le badge de classement du podium (*1ère place • Meilleur choix*), enrichi d'un tooltip d'explication accessible.
    - Résumé du consensus de présence en temps réel (*ex: 4 disponibles · 1 à confirmer · 6 indisponibles (4/11 membres)*) avec mini-barre de progression segmentée.
  - **Chips Membres sans Débordement & Badge « Moi » Dédié (`DayMemberChip`) :**
    - Troncature fluide (`truncate`) avec `title` affichant le nom complet au survol : aucun débordement de bordure même avec un pseudo de plus de 30 caractères.
    - Remplacement du suffixe brut `(Moi)` par un badge distinct (*Moi*) stylisé avec contour, préservant la netteté du pseudo.
    - Avatars agrandis (24px) avec hauteur de chip stable et signaux visuels explicites (`CheckCircle`, `HelpCircle`, `XCircle`) garantissant l'accessibilité sans dépendre uniquement de la couleur.
  - **Disposition Responsive Mobile-First & Accordéon Dépliable (`DayStatusAccordion`) :**
    - **Sur mobile (dès 360 px) :** Remplacement des colonnes compressées par des volets accordéon empilés. « Disponibles » et « À confirmer » ouverts par défaut, « Indisponibles » replié par défaut pour désencombrer l'écran.
    - **Gestion des grands groupes (15-20 membres) :** Limitation aux 8 premiers membres affichés avec bouton compact de dépliage `+X autre(s) membre(s)` / `Voir moins`.
    - **Contraste rehaussé :** Section des indisponibles retravaillée avec un contraste texte/fond élevé (`text-slate-200`, bordure `border-slate-600`).
  - **Pied de Panneau Ancré & Modale de Confirmation avant Verrouillage (`DayLockFooter` & `DayLockConfirmModal`) :**
    - Sélecteur de créneau et bouton d'action clairement rattachés au bas de la carte (pleine largeur sur mobile) avec explication claire des conséquences.
    - Restriction aux personnes habilitées (organisateur / chef de groupe) avec note informative sinon.
    - **Modale de confirmation obligatoire :** Récapitule la date et le créneau choisis, rappelle le décompte de présence, prévient en cas de membres absents ou non confirmés, et rappelle la possibilité de réouverture du sondage en cas d'imprévu.

- **Décompte Automatique des Conflits d'Événements Confirmés ou à Date Fixe (`eventConflictUtils`, `AvailabilityService` & `DayMemberChip`) :**
  - **Priorité aux sorties arrêtées :** Dès qu'un membre indique **« Je participe »** sur un événement à date fixe (ex. *Nouvel An le 31*) ou sur un événement dont la date a été confirmée (`state: 'planifie'`), sa disponibilité est **automatiquement décomptée sur toute cette journée** pour l'ensemble des autres événements du groupe (sans écraser ses saisies dans son planning personnel).
  - **Répercussion intégrale en temps réel :** La décrémentation s'applique simultanément sur l'intensité de la Heatmap (Vue Jour et Vue Créneaux), le classement du Podium Top 3, les listes nominatives du jour et les pastilles de consensus de l'onglet Planning (`X/Y`).
  - **Réversibilité transparente & Badge explicatif « Déjà pris » :** Si l'événement fixe/confirmé est supprimé, rouvert au sondage ou si le membre passe à *« Pas dispo »*, sa disponibilité redevient immédiatement comptabilisée ailleurs. Dans la ventilation nominative du jour (`DayAvailabilityDetails`), un badge **« Déjà pris »** (avec infobulle précisant le nom de la sortie retenue) explique clairement l'indisponibilité du membre.
- **Architecture Ports & Adapters (`IAvailabilityService` & `AvailabilityService`) :**
  - Calcul algorithmique pur isolé dans un service TypeScript strict (zéro `any`, sans effet de bord, indépendant de React et de Firebase), garantissant une testabilité unitaire totale.
- **Gestion Unifiée des Disponibilités & Initialisation à la Volée :**
  - **Comportement 100% identique entre Liste et Détail :** Factorisation de la saisie de présence via `EventParticipationButtons`, le hook `useEventParticipation` et le service `processEventParticipation`.
  - **Prise en charge du calendrier vide :** Un utilisateur n'ayant pas encore renseigné de dates dans son planning peut désormais voter et donner sa disponibilité directement depuis la liste des événements sans blocage ni erreur console. Son entrée de planning est initialisée à la volée de façon transparente.
  - **Feedback non bloquant :** Notification Toast instantanée confirmant la participation tout en rappelant avec bienveillance d'indiquer ses dates dans l'onglet Planning.
- **Gestion de l'indisponibilité globale & Imprévus après date fixée :**
  - Possibilité de déclarer son indisponibilité totale en un clic.
  - **Maintien de la modification post-verrouillage :** Même lorsqu'une date définitive a été sélectionnée et l'événement verrouillé (`planifie`), chaque membre conserve la possibilité de se déclarer indisponible ("Pas dispo"), incertain ("Je ne sais pas") ou de reconfirmer sa présence ("Je participe") à tout moment en cas d'imprévu tant que l'événement n'est pas passé.
  - **Corrélation « Je ne sais pas » ➔ Heatmap (« À confirmer ») :** Lorsqu'un membre répond *« Je ne sais pas »* sur un événement, ses créneaux *Dispo* dans son planning de groupe sont automatiquement plafonnés à *Peut-être / À confirmer* (+1 pt au lieu de +2 pts) dans le calcul des dates et le consensus de cet événement uniquement, sans jamais altérer son planning global ni ses disponibilités pour les autres sorties.
- **Retour Visuel Immédiat & Statut des Membres en Direct sous les Boutons (`UserAvailabilityForm` & `EventMemberStatusList`) :**
  - **Proximité Immédiate Action / Résultat :** Le bloc **« Statut des membres (N) »** est positionné directement sous les boutons **Je participe** / **Je ne sais pas** / **Pas dispo** au sein de la carte *« Ta participation »* (sans doublon dans la colonne de droite `EventSynthesis`), évitant tout aller-retour ou défilement inutile sur desktop comme sur mobile.
  - **Mise à Jour Optimiste & Temps Réel :** Dès qu'un membre clique sur ses boutons, sa propre ligne (affichée en tête avec le badge distinctif **Moi** et le statut *Participe* / *Je ne sais pas* / *Pas dispo*) ainsi que le compteur se mettent à jour instantanément, tout en reflétant en direct les réponses des autres membres via Firestore (`onSnapshot`).
  - **Gestion Sans Scroll Imbriqué des Grands Groupes :** Affichage épuré des 5 premières réponses avec bouton dépliable **« Voir tout (+X) » / « Voir moins »** évitant tout piège de double défilement tactile sur mobile, et troncature fluide garantie sans débordement dès `320px` de largeur.
  - État de chargement explicite et désactivation des boutons pendant la sauvegarde, accompagnés d'une notification Toast flottante auto-temporisée (3,5 secondes).
  - Badge dynamique dans la bannière d'événement confirmé indiquant clairement le statut individuel du membre (*Inscrit*, *Je ne sais pas*, *Indisponible* ou *Réponse en attente*).
- **Affichage Épuré pour les Événements à Date Fixe (`EventFixedParticipantsList`) :**
  - Pour les événements créés avec une date fixe (`dateMode: 'fixed'`), la vue calendrier de sondage est masquée au profit d'une liste claire et ciblée des participants inscrits, incertains (*Je ne sais pas*) et indisponibles.
- **Verrouillage & Annulation (`unlockEventDate`) :** Le créateur ou le gérant peut fixer puis annuler la date finale avec confirmation modale (réservé aux événements issus d'un sondage de dates non encore passés).

### 5. Ergonomie, UI/UX & Responsive Design (Mobile 320px+ & Desktop)
- **Barre de Navigation Globale Unifiée (`Navbar`, `NavUserMenu`, `NavMobileDrawer`) :**
  - **Composant Unique & Cohérent :** Une seule et même barre de navigation responsive utilisée à travers toute l'application (landing page publique et application connectée), évitant toute impression de rupture entre la vitrine et l'espace membre.
  - **Stabilité Dimensionnelle & Zéro Saut de Mise en Page :** Hauteur fixe et garantie (`h-16`, 64px), positionnement sticky (`sticky top-0`), flou d'arrière-plan (`bg-slate-900/80 backdrop-blur-md border-b border-slate-800`), typographie et placement du logo strictement identiques.
  - **Variantes de Contenu selon l'État d'Authentification :**
    - *Visiteur déconnecté :* Logo OnSeCapte (redirection accueil `/`), lien de navigation rapide « Fonctionnalités » avec défilement fluide vers la section de présentation, et bouton stylisé « Connexion avec Google ».
    - *Utilisateur connecté :* Logo OnSeCapte (redirection tableau de bord `/dashboard`), lien direct applicatif « Mes Groupes » avec état actif, et menu profil déroulant ergonomique (`NavUserMenu`) regroupant l'avatar, l'identité, la modification du pseudo et la déconnexion.
  - **Expérience Mobile Symétrique & Tactile (`NavMobileDrawer`) :** Tiroir latéral coulissant unifié (*drawer*) accessible depuis le bouton burger ou l'avatar mobile, offrant le même confort d'utilisation en mode connecté comme déconnecté avec fermeture automatique lors de la navigation.
  - **Hiérarchie Stricte des Z-Index :** Navbar fixée à `z-40`, menus flottants et drawer à `z-50`, et sélecteurs de page harmonisés à `z-30` (ex: `EventSortDropdown`), assurant que la barre de navigation reste continuellement et proprement au-dessus de tout le contenu défilant.
- **Identité Visuelle & Logo / Favicon Unifié (`Logo` & Assets Multi-supports) :**
  - **Source Unique Vectorielle :** Remplacement des anciennes icônes hétérogènes de la navbar (`Users` / `Calendar`) par le visuel officiel de la marque issu directement de la même source SVG (`/favicon.svg`), assurant une reconnaissance immédiate et une identité de marque cohérente.
  - **Composant UI Réutilisable (`Logo.tsx`) :** Conforme aux principes SOLID, modulable en plusieurs tailles (`sm`, `md`, `lg`, `xl`), avec conteneur protecteur optionnel (`withContainer`) assurant un contraste et une lisibilité parfaits sur fonds sombres comme clairs.
  - **Accessibilité & Sémantique :** Intégration d'un lien sémantique `<Link>` avec `aria-label` descriptif pour les lecteurs d'écran et navigation clavier optimale.
  - **Couverture Complète des Formats :**
    - `favicon.svg` : Favicon vectoriel haute définition pour navigateurs modernes.
    - `favicon.ico` : Icône multi-résolution (16x16, 32x32, 48x48) pour la compatibilité avec les anciens navigateurs, agrégateurs et moteurs de recherche.
    - `apple-touch-icon.png` : Format 180x180 optimisé pour l'écran d'accueil iOS avec fond plein `#0f172a` évitant le fond noir par défaut d'Apple.
    - `manifest.json` & Icônes PWA : Fichiers `pwa-192x192.png`, `pwa-512x512.png` et `pwa-maskable-512x512.png` (icône adaptative Android avec marges de sécurité).
- **Gestion des Images avec Transparence (PNG & WebP) :**
  - Préservation intégrale et sans perte du format PNG (`image/png` lossless) et du canal alpha lors du téléversement, du recadrage client (`ImageCropperModal`) et de la compression client (`compressImage`).
  - Détection automatique des pixels transparents et intégration d'un dégradé linéaire vibrant (`#6366f1` Indigo ➔ `#a855f7` Violet ➔ `#ec4899` Rose) combiné à la classe dédiée `.photo-gradient-bg`, garantissant un rendu moderne et éclatant sur tous les conteneurs (profil de groupe, dashboard, modale d'édition et avatars).
- **Barre de Navigation Interne Parfaitement Alignée (`GroupNavigationTabs`) :**
  - Navigation par onglets fluide, accessible et sans marge négative parasite.
  - Alignement au pixel près avec le header du groupe (`GroupHeader`) et les panneaux de contenu (`max-w-6xl`).
  - Aucun retour à la ligne chaotique ni écrasement du texte (`whitespace-nowrap`), cibles tactiles confortables (`min-h-[44px]`).
  - Balisage WAI-ARIA complet (`role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`).
- **Couleurs Distinctes par Catégorie d'Événement (`CategoryBadge` & `categoryTheme`) :**
  - Palette colorimétrique dédiée pour chaque catégorie (Restaurant: orange chaud, Jeux de rôle: violet, Soirée: rose vif, Repas: jaune ambré, Sport: vert émeraude, Gaming: cyan, Autres: ardoise neutre).
  - Fond translucide doux, bordure vive et texte contrasté adapté aux thèmes sombres et clairs pour une scannabilité visuelle instantanée des listes d'événements.
- **Filtre de Catégories Déroulant Stylisé (`CategoryDropdown`) :**
  - Remplacement de l'ancienne barre horizontale de catégories surchargée par un sélecteur déroulant compact et accessible.
  - Option par défaut *"Toutes les catégories"*, pastilles de couleurs vives (*color dots*), icônes Lucide et indicateurs de sélection actifs.
  - Gestion accessible complète (fermeture au clic extérieur, touche Échap, WAI-ARIA `role="listbox"`).
- **Partage du Groupe Ouvert à Tous les Membres (`InviteLinkButton`) :**
  - Le bouton d'invitation / copie de lien n'est plus restreint au seul créateur mais désormais accessible et visible par **tous les membres du groupe**.
  - Libellé mobile clarifié (*"Inviter"*) avec retour visuel immédiat (*"Lien copié !"*).
- **Menu d'Administration Propriétaire Rendu via Portal (`GroupOwnerActionsMenu` & `useFloatingMenu`) :**
  - Rendu via un **Portal React** à la racine (`document.body`) avec gestion dynamique du positionnement (`useFloatingMenu`), éliminant définitivement tout rognage par `overflow: hidden` et tout conflit de contexte d'empilement (*stacking context*).
  - Détection dynamique des bords d'écran avec bascule automatique vers le haut lorsque l'espace inférieur est restreint, et synchronisation continue lors du redimensionnement et du défilement.
  - Regroupe l'édition des infos (sur mobile), le transfert de propriété et la suppression définitive avec des zones tactiles généreuses (`min-h-[44px]`).
  - Standardisation de l'échelle d'empilement CSS globale (`--z-sticky: 40`, `--z-dropdown: 50`, `--z-modal: 60`, `--z-toast: 70`).
- **Interface Produit Finie :** Suppression des indicateurs techniques de test (Firebase) sur la page d'accueil.
- **Stabilisation du Bouton de Tri :** Largeur minimale calibrée (`min-w-[145px]`) et contenu centré (`whitespace-nowrap`) garantissant une stabilité dimensionnelle parfaite lors de l'alternance *Croissant* / *Décroissant*.
- **Navigation Optimisée au Pouce :**
  - Zones tactiles conformes aux recommandations d'accessibilité mobile (minimum 36px à 44px).
  - Défilement horizontal fluide des barres de filtres (statuts et catégories) avec `overflow-x-auto touch-pan-x` et protection `min-w-0` contre tout débordement d'écran.
  - Toutes les modales sont adaptatives avec défilement interne sécurisé (`max-h-[92vh] overflow-y-auto`) pour s'adapter aux claviers virtuels et à l'orientation paysage.
- **Design Système des Barres de Défilement (Scrollbar Cross-Browser & A11y) :**
  - **Personnalisation Fine & Discrète :** Remplacement des scrollbars système par défaut par un style moderne, fin (`8px`) et arrondi en pilule (`border-radius: 9999px`), parfaitement intégré aux teintes de l'application (Slate 400 à 35% en thème sombre avec surbrillance dynamique au survol et au glissement).
  - **Compatibilité Universelle (Firefox, Chrome, Safari, Edge) :**
    - *Firefox :* Prise en charge standard via `scrollbar-width: thin; scrollbar-color: var(--thumb) transparent;` sous condition `@supports not selector(::-webkit-scrollbar)` garantissant un rendu propre et évitant d'annuler les pseudo-éléments WebKit sur Chromium 121+.
    - *Chrome / Safari / Edge :* Prise en charge complète via `::-webkit-scrollbar`, `::-webkit-scrollbar-thumb` (+ `:hover` et `:active`), coins arrondis et `background-clip: padding-box`.
  - **Thématisation Dynamique (Clair / Sombre) :** Variables CSS globales (`--scrollbar-thumb`, `--scrollbar-thumb-hover`, `--scrollbar-track`, `--thumb`) ajustant automatiquement le contraste selon les préférences du système (`@media (prefers-color-scheme: light)`) ou les classes `.light` / `.dark`.
  - **Zéro Saut de Mise en Page (`scrollbar-gutter: stable`) :** Appliqué sur `html` pour réserver l'espace de défilement sans décalage horizontal intempestif du contenu lors des transitions de pages ou du filtrage d'événements, avec classe `.scrollbar-stable` disponible pour les conteneurs et modales.
  - **Respect Strict de l'Accessibilité (A11y) :** La barre de défilement n'est jamais masquée sur les contenus déroulants principaux, assurant que l'utilisateur repère immédiatement la capacité de défilement.
- **Zéro Débordement Horizontal :** Intégration de `overflow-x-hidden` et de règles de retour à la ligne propres sur tous les conteneurs principaux.

### 6. Conformité Légale & Accessibilité (RGPD / WCAG)
- **Pages Légales dédiées :** Mentions Légales, Politique de Confidentialité, Politique des Cookies.
- **Bannière de Consentement (Cookies) :** Gestion via le `localStorage`.
- **Accessibilité Universelle (A11y) :**
  - Structure HTML5 sémantique (`<main>`, `<header>`, `<footer>`).
  - Accessibilité clavier 100% avec styles de focus globaux explicites.
  - `aria-label` explicites sur tous les boutons d'action (exclure, bannir, débannir, quitter, copier le lien).
  - Balisage `role="tablist"`, `role="tab"`, `role="tabpanel"` pour le système d'onglets.
  - `role="progressbar"` pour les barres de statistiques.
  - `role="alert"` pour les messages d'erreur inline.
  - Contraste de couleurs respectant la norme WCAG AA.

---

## 🛡️ Qualité & Sécurité (Clean Code & SOLID)
- **Sécurité et variables d'environnement** : Toutes les clés API sont sécurisées via `.env` exclues de Git.
- **Principes SOLID & DRY** :
  - Découpage strict des composants respectant la limite de 150-200 lignes (`GroupHeader`, `GroupEventsTab`, `EventListItem`, `EventCard`, `EventSortDropdown`, `EventViewToggle`, `EventFixedParticipantsList`, `MemberRow`, `MemberManagementPanel`, `GroupStatsPanel`).
  - **Inversion des Dépendances (DIP)** : Ni les composants React ni les Custom Hooks ne dépendent directement de Firebase Firestore. Tout transite par les interfaces de services (`IGroupService`, `IEventService`, etc.).
- **Typage Strict** : TypeScript strict, zéro `any`, gestion sécurisée des erreurs.
- **Logique métier isolée** : `eventSortUtils.ts` (tri chronologique intelligent), `eventConflictUtils.ts` (détection pure des conflits de dates confirmées/fixes), `eventParticipationUtils.ts` (calcul des participations) et `eventStatsUtils.ts` sont des fonctions **pures** (zéro effet de bord, zéro dépendance externe), hautement modulaires et testables.
- **Architecture de Sécurité & Règles Firestore Durcies** :
  - **Cloisonnement Strict des Groupes Privés** : Seuls les membres actifs et le propriétaire peuvent lire ou lister un groupe (`allow list` et `allow get` restreints). Aucun non-membre ne peut sonder ou inspecter les groupes privés.
  - **Registre Anti-Énumération (`inviteCodes`)** : Les codes d'invitation sont isolés dans une collection dédiée indexée par code (`O(1)`). L'énumération globale est formellement interdite (`allow list: if false`), bloquant tout moissonage ou scraping automatisé.
  - **Validation Cryptographique de l'Adhésion** : L'adhésion à un groupe exige de fournir la preuve du code d'invitation (`joinCodeAttempt == resource.data.inviteCode`). Il est impossible pour un attaquant ou un script de s'injecter dans un groupe sans posséder le code valide.
  - **Intégrité Granulaire des Événements** :
    - Seuls le créateur de l'événement ou le propriétaire du groupe peuvent modifier ses détails (titre, dates, état, verrouillage).
    - Les membres ordinaires ont uniquement le droit de modifier **leur propre participation** (`participations[request.auth.uid]` avec support complet de `'participating'`, `'not_participating'`, `'pending'`), sans pouvoir altérer les votes des autres ni le contenu de l'événement.
    - Seuls les membres du groupe peuvent lire les événements associés.
  - **Protection des Plannings & Profils** : Les disponibilités partagées sont cloisonnées aux membres du groupe, et les profils utilisateurs sont protégés en écriture avec validation stricte des champs.
  - **Règles Cloud Storage Renforcées** : Filtrage strict des types MIME (`image/jpeg`, `image/png`, `image/webp`), restriction de taille (5 Mo max) et chemins autorisés uniquement (`photo.jpg`, `banner.webp`).
- **Gestion de la Mémoire** : Nettoyage systématique des écouteurs temps réel Firestore (`onSnapshot`) et des timers de redirection (`useRef` / `clearTimeout`).

---

## 🚀 Lancement en local

```bash
# Installation des dépendances
npm install

# Lancement du serveur de développement Vite
npm run dev

# Vérification du typage TypeScript
npx tsc --noEmit

# Build de production
npm run build
```

---

## 🌐 Déploiement en Production

### Option A — Firebase Hosting
```bash
# 1. Connexion au CLI Firebase (si pas déjà fait)
npx firebase login

# 2. Build de production
npm run build

# 3. Déploiement du site et des règles de sécurité
npx firebase deploy --only hosting,firestore:rules,storage
```

### Option B — Vercel
```bash
# 1. Déploiement direct (avec le fichier vercel.json inclus)
npx vercel --prod
```
