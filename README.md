# TP 16 : Projet React avec GraphQL et Apollo Client

Ouvrez le lab 176. Démarrez le backend GraphQL du TP 15 au port 8082, puis lancez `npm ci` et `npm run dev`. L’origine du backend est configurable avec `BANK_GRAPHQL_ORIGIN`. Les requêtes et mutations sont définies dans `src/graphql/operations.js`.

Créez un compte, effectuez un dépôt ou un retrait et contrôlez le solde ainsi que l’historique. Sélectionnez un compte pour limiter l’historique à ce compte. Le cache Apollo est mis à jour après les mutations via une actualisation de la requête du tableau de bord.
