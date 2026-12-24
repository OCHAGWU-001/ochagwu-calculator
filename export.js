// OCHAGWU Calculator tape/solutions export: real PDF, Word (.docx) and Excel (.xlsx), generated offline, no libraries.
(function (g) {
  'use strict';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  // --- stored (uncompressed) ZIP writer for OOXML ---
  var CRC_TABLE = null;
  function crc32(bytes) {
    if (!CRC_TABLE) { CRC_TABLE = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC_TABLE[n] = c >>> 0; } }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function zipStore(files) { // files: [{name, data:Uint8Array}]
    var enc = new TextEncoder(), chunks = [], central = [], offset = 0;
    function u16(v) { return [v & 255, (v >> 8) & 255]; }
    function u32(v) { return [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var name = enc.encode(f.name), crc = crc32(f.data);
      var local = new Uint8Array([].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21),
        u32(crc), u32(f.data.length), u32(f.data.length), u16(name.length), u16(0)));
      chunks.push(local, name, f.data);
      central.push(new Uint8Array([].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21),
        u32(crc), u32(f.data.length), u32(f.data.length), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset))), name);
      offset += local.length + name.length + f.data.length;
    });
    var cdSize = central.reduce(function (a, c) { return a + c.length; }, 0);
    var end = new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(cdSize), u32(offset), u16(0)));
    var out = new Uint8Array(offset + cdSize + end.length), p = 0;
    chunks.concat(central, [end]).forEach(function (c) { out.set(c, p); p += c.length; });
    return out;
  }
  function lines(title, steps, history) {
    var out = [title, 'By Isaac Ochagwu Ijachi', ''];
    if (steps && steps.length) { out.push('Latest working:'); steps.forEach(function (s, i) { out.push((i + 1) + '. ' + s); }); out.push(''); }
    out.push('History tape:');
    if (history && history.length) history.forEach(function (h, i) { out.push((i + 1) + '. ' + h); });
    else out.push('(no calculations yet)');
    return out;
  }
  function buildPdf(title, steps, history) {
    var ls = lines(title, steps, history), per = 46, pages = [];
    for (var i = 0; i < ls.length; i += per) pages.push(ls.slice(i, i + per));
    if (!pages.length) pages = [[]];
    var objs = [], offsets = [];
    function pdfEsc(s) { return s.replace(/[^\x20-\x7E]/g, function (c) { return c === '✓' ? '(ok)' : c === '✗' ? '(x)' : c === '≠' ? '!=' : c === '×' ? 'x' : c === '÷' ? '/' : c === 'π' ? 'pi' : '?'; }).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)'); }
    var contentIds = pages.map(function (_, i) { return 4 + i * 2; });
    objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    objs[2] = '<< /Type /Pages /Kids [' + pages.map(function (_, i) { return (3 + i * 2) + ' 0 R'; }).join(' ') + '] /Count ' + pages.length + ' >>';
    pages.forEach(function (page, i) {
      objs[3 + i * 2] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ' + contentIds[i] + ' 0 R /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> /F2 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> >> >> >>';
      var stream = page.map(function (l, j) {
        return 'BT /' + (j === 0 && i === 0 ? 'F2 18' : 'F1 12') + ' Tf 48 ' + (790 - j * 16) + ' Td (' + pdfEsc(l) + ') Tj ET';
      }).join('\n');
      objs[contentIds[i]] = '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream';
    });
    var pdf = '%PDF-1.4\n', enc = new TextEncoder();
    for (var id = 1; id < objs.length; id++) { offsets[id] = pdf.length; pdf += id + ' 0 obj\n' + objs[id] + '\nendobj\n'; }
    var xref = pdf.length, count = objs.length;
    pdf += 'xref\n0 ' + count + '\n0000000000 65535 f \n';
    for (var k = 1; k < count; k++) pdf += String(offsets[k]).padStart(10, '0') + ' 00000 n \n';
    pdf += 'trailer\n<< /Size ' + count + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
    return enc.encode(pdf);
  }
  function buildDocx(title, steps, history) {
    var enc = new TextEncoder();
    var paras = lines(title, steps, history).map(function (l, i) {
      return '<w:p><w:r>' + (i === 0 ? '<w:rPr><w:b/><w:sz w:val="36"/></w:rPr>' : '') + '<w:t xml:space="preserve">' + esc(l) + '</w:t></w:r></w:p>';
    }).join('');
    return zipStore([
      { name: '[Content_Types].xml', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>') },
      { name: '_rels/.rels', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>') },
      { name: 'word/document.xml', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + paras + '</w:body></w:document>') }
    ]);
  }
  function rows(steps, history) {
    var out = [['#', 'Equation / working', 'Result']];
    (history || []).forEach(function (h, i) {
      var idx = h.lastIndexOf(' = ');
      out.push([String(i + 1), idx > 0 ? h.slice(0, idx) : h, idx > 0 ? h.slice(idx + 3) : '']);
    });
    if (steps && steps.length) { out.push(['', 'Latest working', '']); steps.forEach(function (s, i) { out.push(['S' + (i + 1), s, '']); }); }
    if (out.length === 1) out.push(['', '(no calculations yet)', '']);
    return out;
  }
  function buildXlsx(title, steps, history) {
    var enc = new TextEncoder();
    var sheetRows = rows(steps, history).map(function (r, ri) {
      return '<row r="' + (ri + 1) + '">' + r.map(function (c, ci) {
        return '<c r="' + 'ABC'[ci] + (ri + 1) + '" t="inlineStr"><is><t xml:space="preserve">' + esc(c) + '</t></is></c>';
      }).join('') + '</row>';
    }).join('');
    return zipStore([
      { name: '[Content_Types].xml', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>') },
      { name: '_rels/.rels', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>') },
      { name: 'xl/workbook.xml', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Calculator tape" sheetId="1" r:id="rId1"/></sheets></workbook>') },
      { name: 'xl/_rels/workbook.xml.rels', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>') },
      { name: 'xl/worksheets/sheet1.xml', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="8"/><col min="2" max="2" width="60"/><col min="3" max="3" width="30"/></cols><sheetData>' + sheetRows + '</sheetData></worksheet>') }
    ]);
  }
  g.OchagwuExport = { buildPdf: buildPdf, buildDocx: buildDocx, buildXlsx: buildXlsx, lines: lines, rows: rows };
  if (typeof module !== 'undefined') module.exports = g.OchagwuExport;
})(typeof window !== 'undefined' ? window : globalThis);
