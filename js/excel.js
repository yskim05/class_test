(function () {
  // Pure-JS offline XLSX + CSV + TSV parser (zero external dependencies)

  async function decompressDeflateRaw(uint8) {
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(uint8);
    writer.close();
    const buf = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(buf);
  }

  function readUint16LE(view, offset) {
    return view.getUint16(offset, true);
  }

  function readUint32LE(view, offset) {
    return view.getUint32(offset, true);
  }

  async function unzipXlsx(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const view = new DataView(arrayBuffer);

    // Find End of Central Directory (0x06054b50)
    let eocdOffset = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
      if (readUint32LE(view, i) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) throw new Error('올바른 .xlsx 파일이 아닙니다.');

    const cdEntries = readUint16LE(view, eocdOffset + 10);
    const cdOffset = readUint32LE(view, eocdOffset + 16);

    const files = {};
    let ptr = cdOffset;
    const decoder = new TextDecoder('utf-8');

    for (let i = 0; i < cdEntries; i++) {
      if (readUint32LE(view, ptr) !== 0x02014b50) break;
      const compression = readUint16LE(view, ptr + 10);
      const compSize = readUint32LE(view, ptr + 20);
      const nameLen = readUint16LE(view, ptr + 28);
      const extraLen = readUint16LE(view, ptr + 30);
      const commentLen = readUint16LE(view, ptr + 32);
      const localHeaderOffset = readUint32LE(view, ptr + 42);
      const name = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
      ptr += 46 + nameLen + extraLen + commentLen;

      if (
        name === 'xl/sharedStrings.xml' ||
        name === 'xl/worksheets/sheet1.xml' ||
        name.startsWith('xl/worksheets/sheet')
      ) {
        const lNameLen = readUint16LE(view, localHeaderOffset + 26);
        const lExtraLen = readUint16LE(view, localHeaderOffset + 28);
        const dataStart = localHeaderOffset + 30 + lNameLen + lExtraLen;
        const compBytes = bytes.subarray(dataStart, dataStart + compSize);

        let rawBytes;
        if (compression === 0) {
          rawBytes = compBytes;
        } else if (compression === 8) {
          rawBytes = await decompressDeflateRaw(compBytes);
        } else {
          continue;
        }
        files[name] = decoder.decode(rawBytes);
      }
    }
    return files;
  }

  function colLettersToIndex(letters) {
    let idx = 0;
    for (let i = 0; i < letters.length; i++) {
      idx = idx * 26 + (letters.charCodeAt(i) - 64);
    }
    return idx - 1;
  }

  function parseXlsxXml(files) {
    const parser = new DOMParser();
    const sharedStrings = [];

    if (files['xl/sharedStrings.xml']) {
      const ssDoc = parser.parseFromString(files['xl/sharedStrings.xml'], 'application/xml');
      const siList = ssDoc.getElementsByTagName('si');
      for (let i = 0; i < siList.length; i++) {
        const tNodes = siList[i].getElementsByTagName('t');
        let text = '';
        for (let j = 0; j < tNodes.length; j++) {
          text += tNodes[j].textContent || '';
        }
        sharedStrings.push(text);
      }
    }

    const sheetKey = files['xl/worksheets/sheet1.xml']
      ? 'xl/worksheets/sheet1.xml'
      : Object.keys(files).find((k) => k.startsWith('xl/worksheets/sheet'));

    if (!sheetKey) throw new Error('엑셀 시트를 찾을 수 없습니다.');

    const sheetDoc = parser.parseFromString(files[sheetKey], 'application/xml');
    const rowNodes = sheetDoc.getElementsByTagName('row');
    const rows = [];

    for (let i = 0; i < rowNodes.length; i++) {
      const cells = rowNodes[i].getElementsByTagName('c');
      const rowArr = [];
      for (let j = 0; j < cells.length; j++) {
        const c = cells[j];
        const ref = c.getAttribute('r') || '';
        const colMatch = ref.match(/^[A-Z]+/);
        const colIdx = colMatch ? colLettersToIndex(colMatch[0]) : j;
        const type = c.getAttribute('t');
        let val = '';

        if (type === 'inlineStr') {
          const t = c.getElementsByTagName('t')[0];
          val = t ? t.textContent : '';
        } else {
          const v = c.getElementsByTagName('v')[0];
          const raw = v ? v.textContent : '';
          if (type === 's') {
            val = sharedStrings[Number(raw)] ?? '';
          } else {
            val = raw;
          }
        }
        rowArr[colIdx] = (val || '').trim();
      }
      if (rowArr.some((cell) => cell && cell.length > 0)) {
        rows.push(rowArr);
      }
    }
    return rows;
  }

  function parseCsvLine(line, delimiter) {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function parseDelimitedText(text) {
    const clean = text.replace(/^\uFEFF/, '').trim();
    if (!clean) return [];
    const lines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length === 0) return [];
    const delimiter = lines[0].includes('\t') ? '\t' : ',';
    return lines.map((line) => parseCsvLine(line, delimiter));
  }

  function rowsToStudents(rows, defaultPin = '1234') {
    if (!rows || rows.length === 0) return [];

    let startIdx = 0;
    const first = rows[0].map((c) => (c || '').toLowerCase());
    const hasHeader = first.some((c) => c.includes('번호') || c.includes('이름') || c.includes('성명') || c.includes('pin'));
    if (hasHeader) startIdx = 1;

    const parsed = [];
    for (let i = startIdx; i < rows.length; i++) {
      const r = rows[i];
      const numRaw = (r[0] || '').trim();
      const nameRaw = (r[1] || '').trim();
      const pinRaw = (r[2] || '').trim();

      if (!nameRaw && !numRaw) continue;
      const number = Number(numRaw);
      if (!Number.isSafeInteger(number) || number <= 0 || !nameRaw) throw Error((i+1)+"행의 번호와 이름을 확인하세요.");

      if (pinRaw && !/^\d{1,4}$/.test(pinRaw)) throw Error((i+1)+"행의 PIN을 확인하세요.");
      const pin = pinRaw ? pinRaw.padStart(4,'0') : defaultPin;
      parsed.push({ number, name: nameRaw, pin });
    }
    return parsed;
  }

  async function parseStudentFile(file, defaultPin = '1234') {
    const name = file.name.toLowerCase();
    if (name.endsWith('.xlsx')) {
      const buf = await file.arrayBuffer();
      const files = await unzipXlsx(buf);
      const rows = parseXlsxXml(files);
      return rowsToStudents(rows, defaultPin);
    }

    // CSV or TXT
    const buf = await file.arrayBuffer();
    let text = new TextDecoder('utf-8').decode(buf);
    if (text.includes('\uFFFD')) {
      try {
        text = new TextDecoder('euc-kr').decode(buf);
      } catch (e) {
        // ignore fallback error
      }
    }
    const rows = parseDelimitedText(text);
    return rowsToStudents(rows, defaultPin);
  }

  function parseStudentPaste(text, defaultPin = '1234') {
    const rows = parseDelimitedText(text);
    return rowsToStudents(rows, defaultPin);
  }

  function downloadCsvTemplate() {
    const csv = '\uFEFF번호,이름,PIN(4자리)\n1,김민준,1234\n2,이서연,1234\n3,박도윤,5678\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '학생일괄등록_양식.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadBackupJson(state) {
    const json = JSON.stringify(state, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const dateStr = new Date().toISOString().slice(0, 10);
    a.download = `학급경제_백업__${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  window.TangExcel = {
    parseStudentFile,
    parseStudentPaste,
    downloadCsvTemplate,
    downloadBackupJson
  };
})();

