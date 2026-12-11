// Folienportal – Einstellungen. Als config.js neben Folienportal.html ablegen.
// Bleibt clientId leer, startet das Portal im Demo-Modus (ohne Microsoft 365, Daten nur in diesem Browser).
window.FOLIENPORTAL_CONFIG = {
  // Entra ID › App-Registrierungen › Folienportal › Übersicht
  tenantId: '',            // Verzeichnis-ID (Mandant), z. B. '0f3c…'
  clientId: '',            // Anwendungs-ID (Client), z. B. '8a1d…'

  // SharePoint-Site und Dokumentbibliothek, in der die Versionen liegen
  siteUrl: 'https://contoso.sharepoint.com/sites/Vertrieb',
  library: 'Folienportal',

  // SharePoint-Gruppen der Site: Leser bekommen die Benachrichtigung, Admins dürfen veröffentlichen
  userGroup: 'Folienportal Leser',
  adminGroup: 'Folienportal Admins',

  // Teams-Kanal für die Ankündigung (siehe README, „Team- und Kanal-ID finden“). Leer = nur E-Mail.
  teamId: '',
  channelId: '',

  // Optional
  title: '',               // Name der Präsentation; leer = Titel der ersten Folie
  appUrl: '',              // Link in der Benachrichtigung, z. B. Ablageort des Portals im Intranet
};
