/* RELAIS TURN DU SITE : le seul endroit a modifier.
   Creer un compte chez un fournisseur TURN (ou installer coturn), puis
   remplacer la liste vide par les valeurs fournies, par exemple :
   window.__YY_TURN = [
     { urls: "turn:HOTE:80", username: "IDENTIFIANT", credential: "MOT_DE_PASSE" },
     { urls: "turns:HOTE:443?transport=tcp", username: "IDENTIFIANT", credential: "MOT_DE_PASSE" }
   ];
   Ces valeurs sont visibles par tous les visiteurs : prendre un quota limite.
   Liste vide = comportement d'origine (reglages de PeerJS). */
window.__YY_TURN = [];
