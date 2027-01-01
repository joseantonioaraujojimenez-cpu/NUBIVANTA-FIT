/* Iconos SVG coherentes. Sólo cambia la presentación del menú existente. */
(function(){
 const icons={
  hoy:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  entrenos:'<path d="M6.5 6.5 17.5 17.5M4 10l6-6M14 20l6-6M2 12l10-10M12 22l10-10"/>',
  nutricion:'<path d="M12 22V12M12 12C6 12 4 9 4 4c5 0 8 3 8 8ZM12 15c0-5 3-9 8-9 0 5-2 9-8 9Z"/>',
  evolucion:'<path d="M3 19V5M3 19h18M7 15l4-4 3 2 6-7M17 6h3v3"/>',
  compra:'<path d="m3 5 2 1 2.5 11h11l2-8H6M10 21h.01M18 21h.01"/>'
 };
 const svg=paths=>'<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg>';
 document.querySelectorAll('.tabs button[data-tab]').forEach(button=>{
  const art=icons[button.dataset.tab],old=button.querySelector('b');
  if(art&&old)old.outerHTML=svg(art);
 });
 const settings=document.querySelector('.headControls button[aria-label="Gestionar perfil"]');
 if(settings)settings.innerHTML=svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.8 1.8 0 0 0 .36 1.98l.06.06-2 2-.06-.06A1.8 1.8 0 0 0 15.8 18l-.06.02V21h-3v-3a1.8 1.8 0 0 0-1.6-1.04 1.8 1.8 0 0 0-1.36.52l-.06.06-2-2 .06-.06A1.8 1.8 0 0 0 8 13.5L5 13.5v-3h3a1.8 1.8 0 0 0-.36-2l-.06-.06 2-2 .06.06A1.8 1.8 0 0 0 11.6 6L11.7 3h3v3a1.8 1.8 0 0 0 1.6 1.04 1.8 1.8 0 0 0 1.36-.52l.06-.06 2 2-.06.06A1.8 1.8 0 0 0 19.4 10.5H22v3h-2.6z"/>');
})();
