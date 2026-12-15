# Pizza Zio — intégration de la copie V4

## Référence et périmètre

La rédaction V4 du 14 décembre 2026 provient du bloc `zio` de
`copywriting-v4.json`, retenu dans la proposition privée AWP / Pizza Zio.
`data/zioCopy.ts` conserve ce bloc à l’identique, avec des types TypeScript
inférés et des valeurs en lecture seule. Les microtextes complémentaires
(navigation, légendes, champs, brouillon et actions) proviennent des modules
approuvés du dossier `source/zio-copywriting` de cette même proposition.

Cette intégration part de la branche `codex/pizza-zio-recette-lancement`,
commit `ef0b4fd2e6883c88514b35efa7edbebc555101d2`. Elle conserve la direction
visuelle ivoire / olive, les photos, les logos, la vidéo, la carte et les deux
formats. Le titre et la description de Next.js, d’Open Graph et de l’export
statique utilisent désormais la même copie centrale.

Les textes V4 des conditions, du réseau et de la FAQ sont passés explicitement
aux composants depuis le parcours fermé de `ZioHome`. La FAQ de collecte
ouverte et les données commerciales de `data/franchiseData.ts` restent
inchangées. Aucun réglage d’ouverture ou d’indexation n’est modifié ici.

## Point fiscal conservé comme incertain

Le montant du droit d’entrée reste **30 000 €**. Le fichier
`data/franchiseData.ts` porte `entryFeeTax: 'TTC'`, avec une note de validation
du 7 novembre 2026. La [page officielle de franchise Pizza Zio](https://pizza-zio.fr/devenir-franchise/)
indique **HT** pour le droit d’entrée. Ces deux sources se contredisent.

La copie V4 approuvée affiche donc **« HT ou TTC à confirmer »** à côté du
montant dans l’aperçu fermé, et rappelle ce point sous les conditions. La
donnée brute n’est ni remplacée ni recalculée. La qualification fiscale reste
à confirmer par l’équipe Pizza Zio ; cette intégration ne tranche pas.

La redevance de **5 % du chiffre d’affaires mensuel HT** et la durée de
contrat de **10 ans** proviennent toujours de `data/franchiseData.ts`.
Le droit d’entrée reste distinct de l’investissement total. Aucun apport,
budget total, résultat d’exploitation ni délai d’ouverture n’est ajouté.

## Préparation personnelle et export fermé

L’export `scripts/export-direction.tsx` conserve `available=false` à la fois
au rendu et à l’hydratation, `noindex,nofollow`, ainsi que les directives CSP
`connect-src 'none'` et `form-action 'none'`.

Le visiteur peut préparer, modifier, copier et télécharger son texte.
Les champs restent dans l’état du composant, sans sauvegarde serveur ni
stockage persistant. Les idées d’emplacement restent séparées entre
« À emporter » et « Avec restaurant ». Le lieu est facultatif. La fermeture
ou le rechargement de l’onglet perd la saisie non copiée ou téléchargée.

Les messages avant la saisie, dans la FAQ et après la copie décrivent cette
préparation personnelle. Aucun dossier n’est transmis à Pizza Zio.

## Vérification de l’intégration — 15 décembre 2026

- Relecture indépendante : égalité des 67 chaînes, rendu correct des neuf
  chaînes avec emphase ou saut de ligne, six réponses de FAQ et états
  fermé / ouvert cohérents. Aucun défaut bloquant relevé.
- `npm run lint`, `npm run build` et export statique : réussis.
- `npm run test:ui` : 16 tests réussis, avec les scénarios fonctionnels
  préexistants et cinq attentes de libellés adaptées à la V4.
- Navigateur : rendu de bureau sans débordement horizontal ; deux cadres
  de 390 et 320 pixels (largeurs utiles 375 et 305 pixels), sans débordement
  horizontal ni titre dépassant le cadre. Ce contrôle ne remplace pas un
  essai sur appareil physique.
- Vidéo chargée et commande pause vérifiée ; changement vers le format
  restaurant et contenu correspondant observés. Champs obligatoires,
  génération, modification et retour aux réponses vérifiés.
- Téléchargement du texte modifié observé dans le navigateur. Le bouton
  de copie affiche sa confirmation ; la lecture du presse-papiers virtuel
  de l’outil reste vide et empêche de vérifier le collage de bout en bout.
  Cette limite du contrôle navigateur n’est pas présentée comme une copie
  effectivement constatée dans une application tierce.

Les pages légales et les médias de l’aperçu existant sont conservés.
Cette livraison ne mesure aucun taux de conversion et n’ouvre pas la collecte.

## Corrections issues du contrôle continu

Le premier passage du workflow existant a validé `npm run check`, puis
signalé six scénarios E2E en échec sur ordinateur et mobile. Plusieurs
attentes décrivaient encore l’ancienne présentation (sélecteurs, polices,
répertoire de photos, animations et absence de préparation personnelle).
Leurs assertions sont adaptées au parcours approuvé, sans supprimer les
contrôles des pages légales, de la CSP, du refus de l’API fermée, de
l’accessibilité ou du débordement horizontal.

Le contrôle axe a également relevé des contrastes insuffisants dans la
section des formats et un décalage entre le libellé visible des repères de
la carte et leur nom accessible. Ces défauts sont corrigés à la source :
teinte de texte plus sombre dans cette seule section, et nom de lien
commençant par le numéro et la ville effectivement affichés. Les règles
du contrôle axe restent inchangées. Le résultat terminal du nouveau
workflow est à consulter dans la PR6 ; le premier échec est conservé
comme preuve de la correction et ne vaut pas validation.

Le correctif emploie les teintes déjà présentes dans la direction :
`#535d46` pour les textes secondaires des formats (5,6758:1 sur `#e8e9df`)
et `#252a23` pour la question (11,9601:1). Leur application a été relue dans
le navigateur, avec les huit nouveaux noms de lien de la carte. Les
12 scénarios E2E sont conservés et s’exécutent sur deux profils ; le test
vidéo porte désormais sur le film réellement utilisé et n’est plus ignoré.
Le lint et les types ont été revalidés après adaptation des scénarios.

Le passage E2E suivant a validé 23 contrôles sur 24. Le contrôle de nom
accessible de la carte restait en défaut sur ordinateur : les deux textes
SVG étaient concaténés sans espace dans le DOM (par exemple `1Marcq…`).
Un espace explicite sépare désormais le numéro et la ville dans le DOM,
sans modifier leurs coordonnées visuelles. Leur séquence correspond ainsi
au début du nom accessible. Le contrôle axe reste inchangé pour vérifier
cette dernière correction.

Le run suivant a validé les 24 contrôles E2E, puis le harness d’intégration
s’est arrêté sur son garde-fou de structure : il cherchait une ancienne
déclaration de la page. Il exige désormais une occurrence unique du rendu
`<ZioHome available={isLeadIntakeReady()} />` avant de l’activer uniquement
dans la copie temporaire de test. La page réelle, la configuration de
lancement et l’API de production restent inchangées.

La lecture des scénarios a également permis de rétablir les liens légaux
du pied de page en nouvel onglet lorsque la collecte sera ouverte, avec
`noopener noreferrer` et une indication accessible. Cela préserve le
formulaire en cours pendant la consultation légale. L’état fermé conserve
sa navigation habituelle. Le scénario de préservation du dossier reste
intact, comme les assertions de réception durable, d’idempotence et de
limitation Redis. L’audit npm local a retourné zéro vulnérabilité connue.
