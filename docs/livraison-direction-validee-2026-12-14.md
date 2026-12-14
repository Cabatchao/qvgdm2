# Pizza Zio — intégration de la direction validée

## Périmètre livré

La direction approuvée dans le comparatif AWP/Zio est intégrée à la page de recrutement : ivoire et olive, logo d’origine, typographies Manrope et Cormorant Garamond, récit familial, photographies de la marque et vidéo d’ouverture. Les conditions, les huit adresses et la FAQ utilisent toujours les données du projet. Aucune promesse de rendement ni condition commerciale nouvelle.

La source est `components/zio/ZioHome.tsx`. Les styles sont limités à `.zio` pour préserver les pages légales. Le même composant produit la version Next.js et l’export interactif de consultation (`scripts/export-direction.tsx`). Les images natives permettent cet export sans serveur d’optimisation Next.js ; les dimensions de présentation sont réservées par CSS et les photographies sous la ligne de flottaison sont chargées à la demande.

## Parcours en attente d’ouverture

La collecte réelle reste fermée selon les règles existantes du projet. L’utilisateur peut préparer un texte, choisir son format, le modifier, le copier ou le télécharger. La page indique clairement qu’aucune candidature n’est envoyée. La saisie reste en mémoire dans l’onglet ; elle disparaît au rechargement. Les détails d’un comptoir et ceux d’un restaurant sont conservés séparément lors d’un changement de format.

La branche serveur conserve le formulaire et les contrôles d’ouverture existants. L’export de consultation est toujours compilé avec `available=false` et interdit les connexions réseau et les soumissions par sa politique CSP. Il n’embarque ni configuration serveur ni données de candidats.

## Médias et provenance

- Direction de référence : Site `appgprj_6b1eea5aa07c8191b97bfd11199ecccd`, commit `f52a179b8ab2411affc2bfd287d094226e9e6c57`.
- Photos et logo repris à l’identique de cette direction validée, issus du site Pizza Zio ; crédit conservé : Pizza Zio / Mundo Studio.
- Film source : https://pizza-zio.fr/wp-content/uploads/2024/10/pizza_zio.mp4. Copie déjà préparée pour le comparatif : H.264, 1280 × 720, 25 images/s, 39,48 secondes, sans son, faststart, 10 920 570 octets. Aucun nouvel abonnement média.
- Polices locales avec leurs licences OFL dans `public/zio/`.

La vidéo se met en pause hors écran et quand l’onglet est masqué. La pause manuelle est conservée. La préférence de mouvement réduit ou l’économie de données évite le chargement automatique. Un bouton permet de demander la lecture. La photographie reste le repli si le film ne démarre pas.

## Vérifications du 14 décembre 2026

| Contrôle | Résultat observé |
| --- | --- |
| `npm run build` | Compilation Next.js 16.5.1 et vérification TypeScript réussies ; accueil, API et pages légales construits. |
| `npm run lint` | Réussi, aucune erreur ni avertissement. Exception documentée limitée aux images natives nécessaires à l’export. |
| Tests existants | 67 tests serveur et 13 tests d’interface réussis après la mise à jour Next.js. |
| Nouveaux tests de préparation | 3 réussis : saisie vide/espaces et absence d’appel réseau ; détails distincts par format ; chargement manuel en mouvement réduit. |
| `npm audit --json` | 0 vulnérabilité signalée par le registre lors de ce contrôle. Ce résultat ne constitue pas un audit de sécurité exhaustif. |
| Chrome, export interactif | Film chargé (`readyState=4`), lecture et pause observées ; navigation vers conditions, FAQ, carte et mentions légales fonctionnelles. |
| Cadres de 320, 390, 768, 1440 px | Largeurs de contenu 305, 375, 753, 1425 px avec barre de défilement ; aucune largeur horizontale excédentaire. Vérification visuelle de l’ouverture et du dialogue sur petit écran. |
| Préparation dans le navigateur | Ville composée d’espaces refusée ; texte restaurant puis comptoir correct ; changement de format sans mélange ; copie dans le presse-papiers vérifiée ; fermeture par Échap. |

Corrections issues des vérifications : suppression du bouton d’en-tête dupliqué sur mobile, espace dans le texte d’introduction mobile, séparation des détails par format, validation des chaînes composées d’espaces. Le typage du nouveau test a été corrigé puis sa compilation et son exécution ont été rejouées.

Le téléchargement TXT est implémenté mais n’a pas été vérifié dans un appareil utilisateur. Les cadres Chrome ne remplacent pas un test sur iPhone/Safari ou Android physique. Réseau lent et métriques de performance terrain non mesurés. Aucun email réel ni candidature réelle n’a été envoyé pendant cette recette.

## Maintenance et limites de publication

Next.js et son plugin ESLint passent de 16.4.3 à 16.5.1 après le blocage de compilation de la version vulnérable. Les corrections compatibles des dépendances sont verrouillées ; minimatch est forcé à 11.0.13. L’analyse npm finale est sans alerte.

La base de travail est `codex/pizza-zio-recette-lancement` au commit `55fca16de98d9bb25ddb1abb7e6fec5b68abdaae` dans `Cabatchao/qvgdm2`. La branche `main` contient un autre projet : ne pas y fusionner ce travail.

Avant toute ouverture des candidatures, les éléments déjà requis restent à compléter : identité/mentions de l’éditeur, circuit de réception et accès autorisés, paramètres serveur de collecte, puis preuve d’un envoi reçu et enregistré. La préparation visuelle n’atteste pas cette ouverture. Aucun changement n’est apporté au WordPress `pizza-zio.fr`.

La transmission des règles et compétences à John Do est reportée après la livraison, conformément à la dernière instruction de Maxence.
