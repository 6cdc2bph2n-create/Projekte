// Gewähltes Design vor dem ersten Zeichnen setzen, damit nichts aufblitzt.
document.documentElement.dataset.theme = localStorage.getItem('theme') || '';
