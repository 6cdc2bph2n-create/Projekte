/* EA.seed – Beispieldaten für den ersten Start (lokal) oder zum Übernehmen nach SharePoint (Admin → Daten) */
(function (EA) {
  'use strict';

  const PDF_AVB = { source: 'upload', fileName: 'AVB_Muster_Rahmenvertrag.pdf', size: 1575, uploadedAt: '2026-12-01T09:00:00.000Z', dataBase64: 'JVBERi0xLjQKJeLjz9MKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA1OTUgODQyXSAvUmVzb3VyY2VzIDw8IC9Gb250IDw8IC9GMSA0IDAgUiAvRjIgNSAwIFIgPj4gPj4gL0NvbnRlbnRzIDYgMCBSID4+CmVuZG9iago0IDAgb2JqCjw8IC9UeXBlIC9Gb250IC9TdWJ0eXBlIC9UeXBlMSAvQmFzZUZvbnQgL0hlbHZldGljYSAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyA+PgplbmRvYmoKNSAwIG9iago8PCAvVHlwZSAvRm9udCAvU3VidHlwZSAvVHlwZTEgL0Jhc2VGb250IC9IZWx2ZXRpY2EtQm9sZCAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyA+PgplbmRvYmoKNiAwIG9iago8PCAvTGVuZ3RoIDc3NCA+PgpzdHJlYW0KQlQKL0YyIDIwIFRmCjU2IDc3MCBUZAooQWxsZ2VtZWluZSBWZXJ0cmFnc2JlZGluZ3VuZ2VuKSBUagovRjEgMTEgVGYKMCAtMjIgVGQKKE11c3RlciBcMjI2IFJhaG1lbnZlcnRyYWcpIFRqCjAgLTE0IFRkCkVUCjAuMTMgMC40NSAwLjU1IFJHIDIgdyA1NiA3MjggbSA1MzkgNzI4IGwgUwpCVAovRjEgMTEgVGYKNTYgNzAwIFRkCjE2IFRMCi9GMiAxMSBUZiAoMS4gR2VsdHVuZ3NiZXJlaWNoKSBUaiBUKiAvRjEgMTEgVGYKKERpZXNlIEJlZGluZ3VuZ2VuIGdlbHRlbiBmXDM3NHIgYWxsZSBMZWlzdHVuZ2VuIGF1cyBkZW0gUmFobWVudmVydHJhZy4pIFRqIFQqClQqCi9GMiAxMSBUZiAoMi4gTGF1ZnplaXQgdW5kIEtcMzc0bmRpZ3VuZykgVGogVCogL0YxIDExIFRmCihNaW5kZXN0bGF1ZnplaXQgMjQgTW9uYXRlLCBLXDM3NG5kaWd1bmdzZnJpc3QgMyBNb25hdGUgenVtIExhdWZ6ZWl0ZW5kZS4pIFRqIFQqClQqCi9GMiAxMSBUZiAoMy4gVmVyZ1wzNzR0dW5nKSBUaiBUKiAvRjEgMTEgVGYKKEFicmVjaG51bmcgbW9uYXRsaWNoIGltIFZvcmF1cywgWmFobHVuZ3N6aWVsIDE0IFRhZ2UgbmV0dG8uKSBUaiBUKgpUKgovRjIgMTEgVGYgKDQuIERhdGVuc2NodXR6KSBUaiBUKiAvRjEgMTEgVGYKKERpZSBWZXJhcmJlaXR1bmcgcGVyc29uZW5iZXpvZ2VuZXIgRGF0ZW4gZXJmb2xndCBnZW1cMzQ0XDMzNyBEU0dWTy4pIFRqIFQqClQqCihEaWVzZXMgRG9rdW1lbnQgaXN0IGVpbiBCZWlzcGllbCBmXDM3NHIgZGVuIEUtTWFpbC1Bc3Npc3RlbnRlbi4pIFRqIFQqCkVUCmVuZHN0cmVhbQplbmRvYmoKeHJlZgowIDcKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDE1IDAwMDAwIG4gCjAwMDAwMDAwNjQgMDAwMDAgbiAKMDAwMDAwMDEyMSAwMDAwMCBuIAowMDAwMDAwMjU3IDAwMDAwIG4gCjAwMDAwMDAzNTQgMDAwMDAgbiAKMDAwMDAwMDQ1NiAwMDAwMCBuIAp0cmFpbGVyCjw8IC9TaXplIDcgL1Jvb3QgMSAwIFIgL0luZm8gPDwgL1RpdGxlIChBbGxnZW1laW5lIFZlcnRyYWdzYmVkaW5ndW5nZW4pIC9Qcm9kdWNlciAoRS1NYWlsLUFzc2lzdGVudCBCZWlzcGllbCkgPj4gPj4Kc3RhcnR4cmVmCjEyODEKJSVFT0YK' };
  const PDF_EU = { source: 'upload', fileName: 'EU_Datenschutzanhang_Muster.pdf', size: 1447, uploadedAt: '2026-12-01T09:00:00.000Z', dataBase64: 'JVBERi0xLjQKJeLjz9MKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA1OTUgODQyXSAvUmVzb3VyY2VzIDw8IC9Gb250IDw8IC9GMSA0IDAgUiAvRjIgNSAwIFIgPj4gPj4gL0NvbnRlbnRzIDYgMCBSID4+CmVuZG9iago0IDAgb2JqCjw8IC9UeXBlIC9Gb250IC9TdWJ0eXBlIC9UeXBlMSAvQmFzZUZvbnQgL0hlbHZldGljYSAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyA+PgplbmRvYmoKNSAwIG9iago8PCAvVHlwZSAvRm9udCAvU3VidHlwZSAvVHlwZTEgL0Jhc2VGb250IC9IZWx2ZXRpY2EtQm9sZCAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyA+PgplbmRvYmoKNiAwIG9iago8PCAvTGVuZ3RoIDY1MSA+PgpzdHJlYW0KQlQKL0YyIDIwIFRmCjU2IDc3MCBUZAooQW5oYW5nIERhdGVuc2NodXR6IFwoRVVcKSkgVGoKL0YxIDExIFRmCjAgLTIyIFRkCihNdXN0ZXIgXDIyNiBBdWZ0cmFnc3ZlcmFyYmVpdHVuZyBuYWNoIEFydC4gMjggRFNHVk8pIFRqCjAgLTE0IFRkCkVUCjAuMTMgMC40NSAwLjU1IFJHIDIgdyA1NiA3MjggbSA1MzkgNzI4IGwgUwpCVAovRjEgMTEgVGYKNTYgNzAwIFRkCjE2IFRMCi9GMiAxMSBUZiAoMS4gR2VnZW5zdGFuZCkgVGogVCogL0YxIDExIFRmCihWZXJhcmJlaXR1bmcgdm9uIEtvbnRha3RkYXRlbiB6dXIgVmVydHJhZ3NhYndpY2tsdW5nLikgVGogVCoKVCoKL0YyIDExIFRmICgyLiBUZWNobmlzY2hlIHVuZCBvcmdhbmlzYXRvcmlzY2hlIE1hXDMzN25haG1lbikgVGogVCogL0YxIDExIFRmCihWZXJzY2hsXDM3NHNzZWx1bmcsIFp1Z3JpZmZza29udHJvbGxlLCBQcm90b2tvbGxpZXJ1bmcuKSBUaiBUKgpUKgovRjIgMTEgVGYgKDMuIFVudGVyYXVmdHJhZ3N2ZXJhcmJlaXRlcikgVGogVCogL0YxIDExIFRmCihOdXIgbmFjaCB2b3JoZXJpZ2VyIHNjaHJpZnRsaWNoZXIgWnVzdGltbXVuZy4pIFRqIFQqClQqCihEaWVzZXMgRG9rdW1lbnQgaXN0IGVpbiBCZWlzcGllbCBmXDM3NHIgZGVuIEUtTWFpbC1Bc3Npc3RlbnRlbi4pIFRqIFQqCkVUCmVuZHN0cmVhbQplbmRvYmoKeHJlZgowIDcKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDE1IDAwMDAwIG4gCjAwMDAwMDAwNjQgMDAwMDAgbiAKMDAwMDAwMDEyMSAwMDAwMCBuIAowMDAwMDAwMjU3IDAwMDAwIG4gCjAwMDAwMDAzNTQgMDAwMDAgbiAKMDAwMDAwMDQ1NiAwMDAwMCBuIAp0cmFpbGVyCjw8IC9TaXplIDcgL1Jvb3QgMSAwIFIgL0luZm8gPDwgL1RpdGxlIChBbmhhbmcgRGF0ZW5zY2h1dHogXChFVVwpKSAvUHJvZHVjZXIgKEUtTWFpbC1Bc3Npc3RlbnQgQmVpc3BpZWwpID4+ID4+CnN0YXJ0eHJlZgoxMTU4CiUlRU9GCg==' };

  const SIGNATUR = '<p>Mit freundlichen Grüßen<br>Ihr Vertragsteam</p>';

  const BLOCKS_STANDARD = {
    Kunde: '<p>Als Kunde profitieren Sie von unserem persönlichen Ansprechpartner im Kundenservice. Bei Fragen zum Vertrag erreichen Sie uns werktags von 8 bis 18 Uhr.</p>',
    Partner: '<p>Als Vertriebspartner erhalten Sie zusätzlich unsere aktuellen Partnerkonditionen. Provisionen werden quartalsweise abgerechnet.</p>',
    EU: '<p>Da Ihr Unternehmen seinen Sitz in einem anderen EU-Mitgliedstaat hat, gilt das Reverse-Charge-Verfahren. Bitte teilen Sie uns Ihre USt-IdNr. mit, falls noch nicht geschehen. Die weiteren Ansprechpartner haben wir in Kopie gesetzt:</p>{{EU_Liste}}',
    Intern: '<p>Interner Hinweis: Bitte die Kostenstelle im Feld „Produkt“ ergänzen und die Freigabe durch die Bereichsleitung dokumentieren.</p>',
  };

  EA.seed = {
    settings: {
      adminPasswordHash: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918',
      partnerTypes: ['Kunde', 'Partner', 'EU', 'Intern'],
      crmLinks: [
        { label: 'Kundenakte öffnen', url: 'https://crm.example.com/kunden/{{Kundennummer}}' },
        { label: 'Neue Aktivität anlegen', url: 'https://crm.example.com/aktivitaet/neu?kunde={{Kundennummer}}&betreff={{Vorlage}}&datum={{Datum}}' },
        { label: 'Vertragsübersicht', url: 'https://crm.example.com/vertraege?kunde={{Kundennummer}}&produkt={{Produkt}}' },
      ],
      crmSummaryTemplate: [
        'Vorgang {{VorgangsID}}',
        'Vorlage: {{Vorlage}}',
        'Kundennummer: {{Kundennummer}}',
        'Produkt: {{Produkt}}',
        'Datum: {{Datum}}',
        'Gesprächspartner: {{Gespraechspartner}} ({{Gespraechspartnertyp}})',
        'Empfänger: {{Empfaenger}}',
        'Versandart: {{Modus}}',
        'Anhang: {{Anhang}}',
        'Erstellt: {{Zeitstempel}}',
      ].join('\n'),
      adminMail: {
        to: 'vertragsadministration@example.com',
        cc: '',
        subject: 'Neuer Vorgang {{Kundennummer}} – {{Vorlage}} ({{Datum}})',
        intro: '<p>Hallo Vertragsadministration,</p><p>bitte folgenden Vorgang im System anlegen. Die Kunden-E-Mail wurde mit dem unten genannten Anhang erstellt.</p>',
      },
    },

    templates: [
      {
        id: 'std_angebot', name: 'Vertragsunterlagen versenden', category: 'standard', partnerType: null, active: true, sortOrder: 10,
        contractNotes: [
          'Nur die aktuell gültige AVB-Version (Stand 12/2026) versenden.',
          'Preise und Rabatte müssen mit dem Angebot im CRM übereinstimmen.',
          'Bei Vertragswert über 50.000 € ist das Vier-Augen-Prinzip Pflicht.',
        ],
        processDescription: 'Der Kunde erhält die Vertragsunterlagen mit den AVB als PDF.\nNach Rücklauf der unterschriebenen Unterlagen wird der Vertrag im CRM aktiviert.\nDie Vertragsadministration legt den Vertrag im Abrechnungssystem an.',
        checklist: [
          { id: 'c1', text: 'Angebot ist im CRM freigegeben' },
          { id: 'c2', text: 'Bonität des Kunden wurde geprüft' },
          { id: 'c3', text: 'Ansprechpartner und E-Mail-Adresse sind verifiziert' },
          { id: 'c4', text: 'Vertragswert und Laufzeit stimmen mit dem Angebot überein' },
        ],
        mail: {
          to: '{{Email}}', cc: '',
          subject: 'Ihre Vertragsunterlagen zu {{Produkt}} – Kundennr. {{Kundennummer}}',
          bodyHtml: '<p>{{Briefanrede}},</p><p>vielen Dank für das Gespräch am {{Datum}}. Wie besprochen erhalten Sie anbei die Vertragsunterlagen für <b>{{Produkt}}</b> sowie unsere Allgemeinen Vertragsbedingungen.</p><p>Bitte senden Sie uns die unterschriebenen Unterlagen innerhalb von 14 Tagen zurück. Ihre Kundennummer für Rückfragen lautet <b>{{Kundennummer}}</b>.</p>' + SIGNATUR,
        },
        textBlocks: {}, euPairsAs: 'cc', pdf: PDF_AVB,
      },
      {
        id: 'std_kuendigung', name: 'Kündigungsbestätigung', category: 'standard', partnerType: null, active: true, sortOrder: 20,
        contractNotes: [
          'Kündigungsfrist im Vertrag prüfen – verspätete Kündigungen nur zum nächsten Termin bestätigen.',
          'Keine Rückgewinnungsangebote in diese E-Mail aufnehmen.',
        ],
        processDescription: 'Die Kündigung wird schriftlich bestätigt.\nDas Vertragsende wird im CRM eingetragen.\nDie Abrechnung erhält automatisch eine Kopie über die Administrations-E-Mail.',
        checklist: [
          { id: 'c1', text: 'Kündigung liegt schriftlich vor' },
          { id: 'c2', text: 'Kündigungsberechtigung der Person ist geprüft' },
          { id: 'c3', text: 'Vertragsende wurde berechnet' },
        ],
        mail: {
          to: '{{Email}}', cc: '',
          subject: 'Bestätigung Ihrer Kündigung – {{Produkt}}',
          bodyHtml: '<p>{{Briefanrede}},</p><p>hiermit bestätigen wir den Eingang Ihrer Kündigung für <b>{{Produkt}}</b> (Kundennr. {{Kundennummer}}). Der Vertrag endet zum {{Datum}}.</p><p>Wir bedauern Ihre Entscheidung und danken für die bisherige Zusammenarbeit.</p>' + SIGNATUR,
        },
        textBlocks: {}, euPairsAs: 'cc', pdf: { source: 'none' },
      },
      {
        id: 'ap_kunde', name: 'Rahmenvertrag Kunde', category: 'ansprechpartner', partnerType: 'Kunde', active: true, sortOrder: 30,
        contractNotes: [
          'Rahmenvertrag nur mit gültiger Kundennummer versenden.',
          'Mindestlaufzeit 24 Monate – abweichende Laufzeiten benötigen Freigabe.',
          'Sonderkonditionen ausschließlich über das Angebot, nicht in der E-Mail.',
        ],
        processDescription: 'Versand des Rahmenvertrags inklusive AVB.\nTextbaustein passend zum Gesprächspartnertyp wird automatisch eingefügt.\nNach Unterschrift: Vertrag im CRM auf „aktiv“ setzen und archivieren.',
        checklist: [
          { id: 'c1', text: 'Kundenstammdaten sind vollständig' },
          { id: 'c2', text: 'Rahmenvertrags-Nummer wurde im CRM vergeben' },
          { id: 'c3', text: 'Gesprächsnotiz ist im CRM hinterlegt' },
        ],
        mail: {
          to: '{{Email}}', cc: '',
          subject: 'Rahmenvertrag {{Produkt}} – Kundennr. {{Kundennummer}}',
          bodyHtml: '<p>{{Briefanrede}},</p><p>anbei erhalten Sie den Rahmenvertrag für <b>{{Produkt}}</b> auf Grundlage unseres Gesprächs vom {{Datum}}.</p>{{Textbaustein}}<p>Für Rückfragen stehen wir Ihnen jederzeit zur Verfügung.</p>' + SIGNATUR,
        },
        textBlocks: BLOCKS_STANDARD, euPairsAs: 'cc', pdf: PDF_AVB,
      },
      {
        id: 'ap_partner', name: 'Kooperationsvereinbarung Partner', category: 'ansprechpartner', partnerType: 'Partner', active: true, sortOrder: 40,
        contractNotes: [
          'Partnerstatus muss im Partnerportal bestätigt sein.',
          'Provisionsmodell (Standard / Premium) vor Versand festlegen.',
        ],
        processDescription: 'Der Partner erhält die Kooperationsvereinbarung.\nNach Rücklauf wird der Partner im Partnerportal freigeschaltet.\nDie Administration legt die Provisionsstufe an.',
        checklist: [
          { id: 'c1', text: 'Partnerantrag liegt vollständig vor' },
          { id: 'c2', text: 'Provisionsmodell ist mit der Partnerbetreuung abgestimmt' },
        ],
        mail: {
          to: '{{Email}}', cc: '',
          subject: 'Ihre Kooperationsvereinbarung – {{Produkt}}',
          bodyHtml: '<p>{{Briefanrede}},</p><p>wir freuen uns auf die Zusammenarbeit. Anbei erhalten Sie die Kooperationsvereinbarung für <b>{{Produkt}}</b>.</p>{{Textbaustein}}' + SIGNATUR,
        },
        textBlocks: BLOCKS_STANDARD, euPairsAs: 'cc', pdf: { source: 'none' },
      },
      {
        id: 'ap_eu', name: 'Vertrag EU-Geschäftskunde', category: 'ansprechpartner', partnerType: 'EU', active: true, sortOrder: 50,
        contractNotes: [
          'USt-IdNr. des Kunden muss qualifiziert bestätigt sein (BZSt).',
          'Alle weiteren Ansprechpartner des Kunden erhalten die E-Mail in Kopie.',
          'Der Datenschutzanhang (Art. 28 DSGVO) ist zwingend beizufügen.',
        ],
        processDescription: 'Versand an den Hauptansprechpartner, weitere Ansprechpartner automatisch in CC.\nDie Rechnung wird im Reverse-Charge-Verfahren gestellt.\nDie Administration prüft die USt-IdNr. vor Vertragsaktivierung.',
        checklist: [
          { id: 'c1', text: 'USt-IdNr. wurde qualifiziert bestätigt' },
          { id: 'c2', text: 'Alle Ansprechpartner des Kunden sind bekannt' },
          { id: 'c3', text: 'Vertragssprache ist mit dem Kunden abgestimmt' },
          { id: 'c4', text: 'Datenschutzanhang ist aktuell' },
        ],
        mail: {
          to: '{{Email}}', cc: '',
          subject: 'Vertrag {{Produkt}} – Kundennr. {{Kundennummer}}',
          bodyHtml: '<p>{{Briefanrede}},</p><p>wie am {{Datum}} besprochen, erhalten Sie anbei die Vertragsunterlagen für <b>{{Produkt}}</b> einschließlich des Datenschutzanhangs.</p>{{Textbaustein}}' + SIGNATUR,
        },
        textBlocks: BLOCKS_STANDARD, euPairsAs: 'cc', pdf: PDF_EU,
      },
      {
        id: 'ap_intern', name: 'Interne Vertragsfreigabe', category: 'ansprechpartner', partnerType: 'Intern', active: true, sortOrder: 60,
        contractNotes: [
          'Nur für interne Empfänger – keine externen Adressen eintragen.',
          'Kostenstelle und Budgetverantwortung müssen benannt sein.',
        ],
        processDescription: 'Die Fachabteilung erhält die Unterlagen zur Freigabe.\nNach Freigabe wird der Vertrag von der Vertragsadministration angelegt.',
        checklist: [
          { id: 'c1', text: 'Kostenstelle ist bekannt' },
          { id: 'c2', text: 'Budgetfreigabe liegt vor' },
        ],
        mail: {
          to: '{{Email}}', cc: '',
          subject: 'Bitte um Freigabe: {{Produkt}} (Kundennr. {{Kundennummer}})',
          bodyHtml: '<p>Hallo {{Gespraechspartner}},</p><p>bitte gib den Vertrag für <b>{{Produkt}}</b> bis zum {{Datum}} frei.</p>{{Textbaustein}}<p>Danke und viele Grüße</p>',
        },
        textBlocks: BLOCKS_STANDARD, euPairsAs: 'cc', pdf: { source: 'none' },
      },
    ],
  };
})(window.EA = window.EA || {});
