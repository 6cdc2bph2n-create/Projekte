// Gewähltes Design vor dem ersten Zeichnen setzen, damit nichts aufblitzt.
// Standard ist der Karteikasten; frühere Werte ("" = altes Standard-Design) landen dort.
(function () {
  const saved = localStorage.getItem('theme');
  document.documentElement.dataset.theme = ['karteikasten', 'nacht', 'hell'].includes(saved) ? saved : 'karteikasten';
})();
