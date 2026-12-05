/* EA.storage – eine API, zwei Backends: SharePoint-Listen (zentral) oder localStorage (lokale Tests) */
(function (EA) {
  'use strict';
  const U = EA.util;
  const SP = EA.sp;

  const CFG = Object.assign({ siteUrl: '', templatesList: 'EmailTemplates', archiveList: 'EmailArchiv', forceLocal: false }, window.EA_CONFIG || {});
  const LS = { templates: 'ea.v1.templates', settings: 'ea.v1.settings', archive: 'ea.v1.archive' };
  const SETTINGS_KEY = '__settings';

  const state = {
    mode: 'local',          // 'sharepoint' | 'local'
    message: '',            // Hinweis für die Statusanzeige
    needsSetup: false,      // SharePoint-Liste leer → Admin soll Daten anlegen
    spIds: new Map(),       // TemplateKey → Listen-Element-ID
    settingsSpId: null,
    pdfCache: new Map(),
  };

  /* ---------- localStorage mit Fallback auf Speicher im RAM ---------- */
  const mem = {};
  const ls = {
    get(k) { try { const v = localStorage.getItem(k); return v == null ? mem[k] : JSON.parse(v); } catch (e) { return mem[k]; } },
    set(k, v) {
      mem[k] = v;
      try { localStorage.setItem(k, JSON.stringify(v)); }
      catch (e) {
        if (e && (e.name === 'QuotaExceededError' || e.code === 22)) throw new Error('Browserspeicher voll – PDFs bitte kleiner halten oder auf SharePoint arbeiten.');
      }
    },
  };

  /** Template ohne Binärdaten (für ConfigJson) */
  function stripForList(tpl) {
    const c = U.clone(tpl);
    if (c.pdf) delete c.pdf.dataBase64;
    return c;
  }

  function normalizeTemplate(t) {
    const d = {
      id: '', name: 'Neues Template', category: 'standard', partnerType: null, active: true, sortOrder: 100,
      contractNotes: [], processDescription: '', checklist: [],
      mail: { to: '{{Email}}', cc: '', subject: '', bodyHtml: '' },
      textBlocks: {}, euPairsAs: 'cc', pdf: { source: 'none' },
    };
    const o = Object.assign(d, t || {});
    o.mail = Object.assign({ to: '', cc: '', subject: '', bodyHtml: '' }, o.mail || {});
    o.pdf = Object.assign({ source: 'none' }, o.pdf || {});
    o.checklist = (o.checklist || []).map((c) => (typeof c === 'string' ? { id: U.uuid().slice(0, 8), text: c } : c));
    return o;
  }

  function normalizeSettings(s) {
    const seed = (EA.seed && EA.seed.settings) || {};
    const o = Object.assign({}, U.clone(seed), s || {});
    if (!Array.isArray(o.crmLinks)) o.crmLinks = [];
    while (o.crmLinks.length < 3) o.crmLinks.push({ label: '', url: '' });
    if (!Array.isArray(o.partnerTypes) || !o.partnerTypes.length) o.partnerTypes = ['Kunde', 'Partner', 'EU', 'Intern'];
    o.adminMail = Object.assign({ to: '', cc: '', subject: '', intro: '' }, o.adminMail || {});
    return o;
  }

  const sortTemplates = (list) => list.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || a.name.localeCompare(b.name, 'de'));

  /* ---------- Initialisierung ---------- */
  async function init() {
    if (!CFG.forceLocal && SP.isSharePointHost()) {
      try {
        SP.setSite(SP.detectSiteUrl(CFG.siteUrl));
        await SP.ping();
        await SP.request(`/_api/web/lists/getbytitle('${CFG.templatesList}')?$select=Id`);
        state.mode = 'sharepoint';
        state.message = 'Zentrale Daten aus SharePoint: ' + SP.getSite();
      } catch (e) {
        state.mode = 'local';
        state.message = `SharePoint erkannt, aber Liste „${CFG.templatesList}“ nicht erreichbar (${e.message}). Lokaler Modus aktiv.`;
      }
    } else {
      state.mode = 'local';
      state.message = 'Lokaler Testmodus: Daten liegen nur in diesem Browser.';
    }
    return loadAll();
  }

  async function loadAll() {
    if (state.mode === 'sharepoint') return loadSp();
    let templates = ls.get(LS.templates);
    let settings = ls.get(LS.settings);
    if (!templates || !settings) {
      templates = U.clone((EA.seed && EA.seed.templates) || []);
      settings = U.clone((EA.seed && EA.seed.settings) || {});
      ls.set(LS.templates, templates);
      ls.set(LS.settings, settings);
    }
    return { templates: sortTemplates(templates.map(normalizeTemplate)), settings: normalizeSettings(settings) };
  }

  async function loadSp() {
    const items = await SP.getItems(CFG.templatesList, '$select=Id,Title,TemplateKey,Category,PartnerType,SortOrder,IsActive,ConfigJson,PdfFileName,PdfUrl&$top=500');
    state.spIds.clear();
    state.settingsSpId = null;
    let settings = null;
    const templates = [];
    items.forEach((it) => {
      let cfg = {};
      try { cfg = it.ConfigJson ? JSON.parse(it.ConfigJson) : {}; } catch (e) { console.warn('ConfigJson ungültig in Element', it.Id); }
      if (it.TemplateKey === SETTINGS_KEY || it.Category === SETTINGS_KEY) { settings = cfg; state.settingsSpId = it.Id; return; }
      const t = normalizeTemplate(Object.assign({
        id: it.TemplateKey || 'tpl_' + it.Id,
        name: it.Title,
        category: it.Category || 'standard',
        partnerType: it.PartnerType || null,
        sortOrder: it.SortOrder,
        active: it.IsActive !== false,
      }, cfg));
      if (it.PdfUrl && (!t.pdf || t.pdf.source === 'none')) t.pdf = { source: 'url', url: it.PdfUrl, fileName: it.PdfFileName || it.PdfUrl.split('/').pop() };
      state.spIds.set(t.id, it.Id);
      templates.push(t);
    });
    state.needsSetup = !settings && !templates.length;
    return { templates: sortTemplates(templates), settings: normalizeSettings(settings) };
  }

  /* ---------- Templates ---------- */
  async function saveTemplate(tpl) {
    tpl = normalizeTemplate(tpl);
    if (!tpl.id) tpl.id = 'tpl_' + U.uuid().slice(0, 8);
    if (state.mode === 'sharepoint') {
      const configJson = JSON.stringify(stripForList(tpl));
      if (configJson.length > MAX_NOTE) throw new Error(`Template zu groß für die Listenspalte (${configJson.length} Zeichen, max. ${MAX_NOTE}). Bitte Texte kürzen.`);
      const fields = {
        Title: tpl.name, TemplateKey: tpl.id, Category: tpl.category, PartnerType: tpl.partnerType || '',
        SortOrder: Number(tpl.sortOrder) || 0, IsActive: !!tpl.active,
        ConfigJson: configJson,
        PdfFileName: tpl.pdf.source !== 'none' ? (tpl.pdf.fileName || '') : '',
        PdfUrl: tpl.pdf.source === 'url' ? (tpl.pdf.url || '') : '',
      };
      const spId = state.spIds.get(tpl.id);
      if (spId) await SP.updateItem(CFG.templatesList, spId, fields);
      else { const r = await SP.addItem(CFG.templatesList, fields); state.spIds.set(tpl.id, r.Id || r.ID); }
      state.needsSetup = false;
      return tpl;
    }
    const list = (ls.get(LS.templates) || []).filter((t) => t.id !== tpl.id);
    list.push(tpl);
    ls.set(LS.templates, list);
    return tpl;
  }

  async function deleteTemplate(id) {
    if (state.mode === 'sharepoint') {
      const spId = state.spIds.get(id);
      if (spId) await SP.deleteItem(CFG.templatesList, spId);
      state.spIds.delete(id);
      return;
    }
    ls.set(LS.templates, (ls.get(LS.templates) || []).filter((t) => t.id !== id));
  }

  async function saveSettings(settings) {
    if (state.mode === 'sharepoint') {
      const fields = { Title: 'Einstellungen (nicht löschen)', TemplateKey: SETTINGS_KEY, Category: SETTINGS_KEY, ConfigJson: JSON.stringify(settings), IsActive: false };
      if (state.settingsSpId) await SP.updateItem(CFG.templatesList, state.settingsSpId, fields);
      else { const r = await SP.addItem(CFG.templatesList, fields); state.settingsSpId = r.Id || r.ID; }
      state.needsSetup = false;
      return settings;
    }
    ls.set(LS.settings, settings);
    return settings;
  }

  /* ---------- PDFs ---------- */
  /** file: { name, bytes:Uint8Array } – ersetzt ein vorhandenes PDF */
  async function setPdfUpload(tpl, file) {
    tpl = normalizeTemplate(tpl);
    state.pdfCache.delete(tpl.id);
    if (state.mode === 'sharepoint') {
      if (!state.spIds.get(tpl.id)) tpl = await saveTemplate(tpl);
      const spId = state.spIds.get(tpl.id);
      const existing = await SP.listAttachments(CFG.templatesList, spId);
      for (const a of existing) await SP.deleteAttachment(CFG.templatesList, spId, a.FileName);
      await SP.addAttachment(CFG.templatesList, spId, file.name, file.bytes.buffer.slice(file.bytes.byteOffset, file.bytes.byteOffset + file.bytes.byteLength));
      tpl.pdf = { source: 'upload', fileName: file.name, size: file.bytes.length, uploadedAt: new Date().toISOString() };
    } else {
      tpl.pdf = { source: 'upload', fileName: file.name, size: file.bytes.length, uploadedAt: new Date().toISOString(), dataBase64: U.bytesToBase64(file.bytes) };
    }
    return saveTemplate(tpl);
  }

  async function setPdfUrl(tpl, url) {
    tpl = normalizeTemplate(tpl);
    state.pdfCache.delete(tpl.id);
    if (state.mode === 'sharepoint' && tpl.pdf.source === 'upload' && state.spIds.get(tpl.id)) {
      const spId = state.spIds.get(tpl.id);
      const existing = await SP.listAttachments(CFG.templatesList, spId);
      for (const a of existing) await SP.deleteAttachment(CFG.templatesList, spId, a.FileName);
    }
    const name = decodeURIComponent(String(url).split('?')[0].split('/').pop() || 'dokument.pdf');
    tpl.pdf = { source: 'url', url: url.trim(), fileName: name };
    return saveTemplate(tpl);
  }

  async function removePdf(tpl) {
    tpl = normalizeTemplate(tpl);
    state.pdfCache.delete(tpl.id);
    if (state.mode === 'sharepoint' && state.spIds.get(tpl.id) && tpl.pdf.source === 'upload') {
      const spId = state.spIds.get(tpl.id);
      const existing = await SP.listAttachments(CFG.templatesList, spId);
      for (const a of existing) await SP.deleteAttachment(CFG.templatesList, spId, a.FileName);
    }
    tpl.pdf = { source: 'none' };
    return saveTemplate(tpl);
  }

  /** Liefert die PDF-Bytes des Templates oder null */
  async function getPdfBytes(tpl) {
    if (!tpl || !tpl.pdf || tpl.pdf.source === 'none') return null;
    const cacheKey = tpl.id + '|' + (tpl.pdf.fileName || '') + '|' + (tpl.pdf.url || '') + '|' + (tpl.pdf.uploadedAt || '');
    if (state.pdfCache.has(cacheKey)) return state.pdfCache.get(cacheKey);
    let bytes = null;
    if (tpl.pdf.source === 'upload') {
      if (tpl.pdf.dataBase64) bytes = U.base64ToBytes(tpl.pdf.dataBase64);
      else if (state.mode === 'sharepoint') bytes = await SP.getAttachmentBytes(CFG.templatesList, state.spIds.get(tpl.id), tpl.pdf.fileName);
      else throw new Error('PDF-Daten fehlen');
    } else if (tpl.pdf.source === 'url') {
      if (/^data:application\/pdf;base64,/i.test(tpl.pdf.url)) bytes = U.base64ToBytes(tpl.pdf.url.split(',')[1]);
      else bytes = await SP.getFileBytes(tpl.pdf.url);
    }
    if (bytes) state.pdfCache.set(cacheKey, bytes);
    return bytes;
  }

  /* ---------- Archiv ---------- */
  const MAX_NOTE = 60000; // mehrzeilige Textspalten fassen ca. 64.000 Zeichen

  /** Protokoll-JSON so kürzen, dass es in eine Textspalte passt */
  function compactProtocol(record) {
    let json = JSON.stringify(record);
    if (json.length <= MAX_NOTE) return json;
    const r = U.clone(record);
    r.mails.forEach((m, i) => { if (i > 0 && m.kind !== 'admin') delete m.text; });
    r.mails = r.mails.map((m) => Object.assign({}, m, { text: m.text ? m.text.slice(0, 4000) : undefined }));
    json = JSON.stringify(r);
    if (json.length <= MAX_NOTE) return json;
    r.mails = r.mails.slice(0, 1).concat(r.mails.filter((m) => m.kind === 'admin'));
    r.truncated = true;
    return JSON.stringify(r).slice(0, MAX_NOTE);
  }

  async function archive(record) {
    if (state.mode === 'sharepoint') {
      const r = await SP.addItem(CFG.archiveList, {
        Title: record.id,
        Kundennummer: record.fields.kundennummer || '',
        Produkt: record.fields.produkt || '',
        Vorgangsdatum: record.fields.datumIso ? record.fields.datumIso + 'T12:00:00Z' : null,
        Gespraechspartner: record.mode === 'series' ? `${record.recipients.length} Empfänger (Serie)` : (record.fields.gespraechspartner || ''),
        Gespraechspartnertyp: record.fields.typ || '',
        Vorlage: record.template.name,
        Modus: record.mode === 'series' ? 'Serie' : 'Einzel',
        Empfaengeranzahl: record.recipients.length,
        AdminMailErstellt: !!record.adminMail,
        Protokoll: compactProtocol(record),
      });
      return { where: 'SharePoint-Liste „' + CFG.archiveList + '“', itemId: r && (r.Id || r.ID) };
    }
    const list = ls.get(LS.archive) || [];
    list.unshift(record);
    ls.set(LS.archive, list.slice(0, 200));
    return { where: 'Browserspeicher (lokal)', itemId: null };
  }

  async function listArchive() {
    if (state.mode === 'sharepoint') {
      const items = await SP.getItems(CFG.archiveList, '$select=Id,Title,Kundennummer,Produkt,Vorgangsdatum,Gespraechspartner,Gespraechspartnertyp,Vorlage,Modus,Empfaengeranzahl,Created,Author/Title&$expand=Author&$orderby=Created desc&$top=100');
      return items.map((it) => ({
        id: it.Title, kundennummer: it.Kundennummer, produkt: it.Produkt, datum: it.Vorgangsdatum ? U.isoToDe(it.Vorgangsdatum) : '',
        partner: it.Gespraechspartner, typ: it.Gespraechspartnertyp, vorlage: it.Vorlage, modus: it.Modus,
        anzahl: it.Empfaengeranzahl, erstellt: it.Created ? U.stamp(new Date(it.Created)) : '', von: it.Author ? it.Author.Title : '', spId: it.Id,
      }));
    }
    return (ls.get(LS.archive) || []).map((r) => ({
      id: r.id, kundennummer: r.fields.kundennummer, produkt: r.fields.produkt, datum: U.isoToDe(r.fields.datumIso),
      partner: r.mode === 'series' ? `${r.recipients.length} Empfänger (Serie)` : r.fields.gespraechspartner, typ: r.fields.typ,
      vorlage: r.template.name, modus: r.mode === 'series' ? 'Serie' : 'Einzel', anzahl: r.recipients.length,
      erstellt: U.stamp(new Date(r.createdAt)), von: '', record: r,
    }));
  }

  async function getArchiveRecord(entry) {
    if (entry.record) return entry.record;
    const it = await SP.request(`/_api/web/lists/getbytitle('${CFG.archiveList}')/items(${entry.spId})?$select=Protokoll`);
    return JSON.parse(it.Protokoll);
  }

  /* ---------- Export / Import ---------- */
  async function exportJson(data) {
    const templates = [];
    for (const t of data.templates) {
      const c = U.clone(t);
      if (c.pdf && c.pdf.source === 'upload' && !c.pdf.dataBase64) {
        try { const b = await getPdfBytes(t); if (b) c.pdf.dataBase64 = U.bytesToBase64(b); } catch (e) { console.warn('PDF nicht exportiert', t.id, e); }
      }
      templates.push(c);
    }
    return { format: 'email-assistent-export', version: 1, exportedAt: new Date().toISOString(), source: state.mode, settings: data.settings, templates };
  }

  /** replace:true → vorhandene Templates, die nicht im Import sind, werden gelöscht */
  async function importJson(obj, opts) {
    if (!obj || !Array.isArray(obj.templates)) throw new Error('Keine gültige Exportdatei (templates fehlt).');
    opts = opts || {};
    if (opts.replace) {
      const current = await loadAll();
      const keep = new Set(obj.templates.map((t) => t.id));
      for (const t of current.templates) if (!keep.has(t.id)) await deleteTemplate(t.id);
    }
    for (const raw of obj.templates) {
      const t = normalizeTemplate(raw);
      const b64 = t.pdf && t.pdf.dataBase64;
      if (t.pdf.source === 'upload' && b64) {
        if (state.mode === 'sharepoint') {
          const pdfMeta = t.pdf; t.pdf = { source: 'none' };
          const saved = await saveTemplate(t);
          await setPdfUpload(saved, { name: pdfMeta.fileName || 'dokument.pdf', bytes: U.base64ToBytes(b64) });
          continue;
        }
      }
      await saveTemplate(t);
    }
    if (obj.settings) await saveSettings(normalizeSettings(obj.settings));
    return loadAll();
  }

  EA.storage = {
    CFG, init, loadAll, saveTemplate, deleteTemplate, saveSettings, setPdfUpload, setPdfUrl, removePdf, getPdfBytes,
    archive, listArchive, getArchiveRecord, exportJson, importJson, normalizeTemplate, normalizeSettings,
    get mode() { return state.mode; },
    get message() { return state.message; },
    get needsSetup() { return state.needsSetup; },
  };
})(window.EA = window.EA || {});
