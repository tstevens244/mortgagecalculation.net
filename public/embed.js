/* MortgageCalculation.net embed helper: sizes our calculator iframes to fit their content.
   Optional; the iframe works without it at its fixed height. */
(function () {
  if (window.__mcEmbed) return;
  window.__mcEmbed = true;
  var ORIGIN = "https://mortgagecalculation.net";
  window.addEventListener("message", function (e) {
    if (e.origin !== ORIGIN || !e.data || e.data.type !== "mc-embed:height") return;
    var h = Number(e.data.height);
    if (!(h > 100 && h < 10000)) return;
    var frames = document.getElementsByTagName("iframe");
    for (var i = 0; i < frames.length; i++) {
      if (frames[i].contentWindow === e.source) frames[i].style.height = Math.ceil(h) + "px";
    }
  });
})();
