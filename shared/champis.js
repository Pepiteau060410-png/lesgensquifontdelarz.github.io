/* Les champignons dessines (dossier champignons/web) : utilises par le marais et par Fungan.
   T[n-1] = [largeur, hauteur, position du pied] */
(function () {
  var T = [[288,460,0.76],[333,460,0.65],[362,460,0.5],[289,460,0.56],[334,460,0.51],[298,460,0.58],[237,460,0.28],[207,460,0.49],[255,460,0.71],[327,460,0.71],[383,460,0.46],[411,460,0.54],[299,460,0.51],[445,460,0.59],[421,460,0.51],[373,460,0.54],[264,460,0.53],[289,460,0.48],[288,460,0.32],[187,460,0.6],[184,460,0.33],[395,460,0.45],[190,460,0.49],[439,460,0.53],[342,460,0.58],[231,460,0.69],[355,460,0.67],[292,460,0.51],[299,460,0.36],[425,460,0.48],[203,460,0.48],[326,460,0.54],[401,460,0.46],[330,460,0.55],[297,460,0.61],[225,460,0.47],[318,460,0.46],[479,460,0.57],[422,453,0.56],[201,460,0.52],[500,442,0.45],[344,460,0.48],[380,460,0.57],[239,460,0.51],[296,460,0.52],[342,460,0.61],[189,460,0.51],[500,360,0.49],[445,460,0.56],[371,460,0.55],[500,373,0.53],[386,460,0.58]];
  function src(n) { return "champignons/web/" + (n < 10 ? "0" : "") + n + ".webp"; }
  window.YYChampi = {
    ratio: function (n) { return T[n - 1][0] / T[n - 1][1]; },
    pied: function (n) { return T[n - 1][2]; },
    html: function (n, extra) {
      return '<div style="position:relative;filter:drop-shadow(0 3px 0 rgba(0,0,0,.3))"><img alt="" draggable="false" src="' + src(n) + '" width="' + T[n - 1][0] + '" height="' + T[n - 1][1] + '" style="display:block;width:100%;height:auto">' + (extra || "") + '</div>';
    },
    /* porte et fenetre posees au pied, pour en faire une maison */
    porte: function (n) {
      return '<div style="position:absolute;left:' + (T[n - 1][2] * 100) + '%;bottom:4%;width:20%;transform:translateX(-50%)"><svg viewBox="0 0 16 34" style="display:block;width:100%" shape-rendering="crispEdges"><rect x="3" y="0" width="10" height="10" fill="#2b1d14"/><rect x="4" y="1" width="8" height="8" fill="#ffd24a"/><rect x="7" y="1" width="1" height="8" fill="#2b1d14"/><rect x="1" y="14" width="14" height="20" fill="#2b1d14"/><rect x="2" y="15" width="12" height="19" fill="#7a4e2a"/><rect x="11" y="24" width="2" height="2" fill="#ffd24a"/></svg></div>';
    }
  };
})();
