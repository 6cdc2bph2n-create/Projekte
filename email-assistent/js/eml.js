/* EA.eml – MIME-konforme .eml-Entwürfe (X-Unsent: 1) mit HTML-Text und PDF-Anhängen */
(function (EA) {
  'use strict';
  const U = EA.util;
  const CRLF = '\r\n';

  const isAscii = (s) => /^[\x20-\x7E]*$/.test(s);

  /** RFC 2047: Header-Wert als UTF-8 B-Encoded-Words, je Wort max. 45 Byte Nutzlast */
  function encodeWord(text) {
    text = String(text || '');
    if (isAscii(text)) return text;
    const words = [];
    let chunk = '';
    let bytes = 0;
    for (const ch of text) {
      const n = U.utf8(ch).length;
      if (bytes + n > 45) { words.push(chunk); chunk = ''; bytes = 0; }
      chunk += ch; bytes += n;
    }
    if (chunk) words.push(chunk);
    return words.map((w) => `=?UTF-8?B?${U.utf8ToBase64(w)}?=`).join(CRLF + ' ');
  }

  /** "Max Müller <max@x.de>; b@y.de" → Liste von {name, email} */
  function parseAddressList(input) {
    if (Array.isArray(input)) input = input.join(';');
    return String(input || '')
      .split(/[;,\n]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => {
        const m = /^(.*?)\s*<([^>]+)>$/.exec(s);
        if (m) return { name: m[1].replace(/^"|"$/g, '').trim(), email: m[2].trim() };
        return { name: '', email: s };
      });
  }

  function formatAddress(a) {
    if (!a.name) return a.email;
    const name = isAscii(a.name) ? (/[(),.:;<>@\[\]"\\]/.test(a.name) ? `"${a.name.replace(/["\\]/g, '\\$&')}"` : a.name) : encodeWord(a.name);
    return `${name} <${a.email}>`;
  }
  const formatAddressList = (list) => list.map(formatAddress).join(',' + CRLF + ' ');

  function wrap76(b64) {
    const lines = [];
    for (let i = 0; i < b64.length; i += 76) lines.push(b64.slice(i, i + 76));
    return lines.join(CRLF);
  }

  /** Dateiname für Content-Disposition: ASCII-Fallback + RFC 2231 */
  function fileNameParams(fileName) {
    const ascii = fileName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7E]/g, '_').replace(/"/g, "'");
    if (isAscii(fileName)) return { ct: `name="${ascii}"`, cd: `filename="${ascii}"` };
    const enc = encodeURIComponent(fileName).replace(/['()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
    return { ct: `name="${ascii}"`, cd: `filename="${ascii}";${CRLF} filename*=UTF-8''${enc}` };
  }

  function boundary(tag) {
    return `----=_EA_${tag}_${U.uuid().replace(/-/g, '')}`;
  }

  /** Vollständiges HTML-Dokument für den E-Mail-Text */
  function htmlDocument(bodyHtml) {
    return '<!DOCTYPE html><html><head><meta http-equiv="Content-Type" content="text/html; charset=utf-8">' +
      '<style>body{font-family:Aptos,Calibri,Arial,sans-serif;font-size:11pt;color:#1f2328;line-height:1.45}' +
      'p{margin:0 0 10pt}ul,ol{margin:0 0 10pt}table{border-collapse:collapse}td,th{border:1px solid #d0d7de;padding:4px 8px;text-align:left;vertical-align:top}</style>' +
      `</head><body>${bodyHtml}</body></html>`;
  }

  /**
   * mail: { to, cc, bcc, subject, html, attachments:[{fileName, mime, bytes:Uint8Array}] }
   * Rückgabe: String mit CRLF-Zeilenenden
   */
  function build(mail) {
    const to = parseAddressList(mail.to);
    const cc = parseAddressList(mail.cc);
    const bcc = parseAddressList(mail.bcc);
    const atts = (mail.attachments || []).filter((a) => a && a.bytes && a.bytes.length);
    const html = htmlDocument(mail.html || '');
    const text = U.htmlToText(mail.html || '');

    const h = [];
    h.push('X-Unsent: 1');
    if (to.length) h.push('To: ' + formatAddressList(to));
    if (cc.length) h.push('Cc: ' + formatAddressList(cc));
    if (bcc.length) h.push('Bcc: ' + formatAddressList(bcc));
    h.push('Subject: ' + encodeWord(mail.subject || ''));
    h.push('MIME-Version: 1.0');
    h.push('X-Mailer: E-Mail-Assistent');

    const altB = boundary('alt');
    const alt = [
      `--${altB}`,
      'Content-Type: text/plain; charset="utf-8"',
      'Content-Transfer-Encoding: base64',
      '',
      wrap76(U.utf8ToBase64(text)),
      `--${altB}`,
      'Content-Type: text/html; charset="utf-8"',
      'Content-Transfer-Encoding: base64',
      '',
      wrap76(U.utf8ToBase64(html)),
      `--${altB}--`,
      '',
    ].join(CRLF);

    if (!atts.length) {
      h.push(`Content-Type: multipart/alternative; boundary="${altB}"`);
      return h.join(CRLF) + CRLF + CRLF + alt;
    }

    const mixB = boundary('mix');
    h.push(`Content-Type: multipart/mixed; boundary="${mixB}"`);
    const parts = [
      'Dies ist eine Nachricht im MIME-Format.',
      `--${mixB}`,
      `Content-Type: multipart/alternative; boundary="${altB}"`,
      '',
      alt,
    ];
    atts.forEach((a) => {
      const p = fileNameParams(a.fileName || 'anhang.pdf');
      parts.push(`--${mixB}`);
      parts.push(`Content-Type: ${a.mime || 'application/pdf'}; ${p.ct}`);
      parts.push('Content-Transfer-Encoding: base64');
      parts.push(`Content-Disposition: attachment; ${p.cd}`);
      parts.push('');
      parts.push(wrap76(U.bytesToBase64(a.bytes)));
    });
    parts.push(`--${mixB}--`);
    parts.push('');
    return h.join(CRLF) + CRLF + CRLF + parts.join(CRLF);
  }

  const toBlob = (emlString) => new Blob([emlString], { type: 'message/rfc822' });

  function fileName(parts) {
    return U.safeFileName(parts.filter(Boolean).join('_'), 'email') + '.eml';
  }

  EA.eml = { build, toBlob, fileName, parseAddressList, encodeWord, formatAddress };
})(window.EA = window.EA || {});
