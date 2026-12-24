function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonResponse({ ok: true, status: 'ready' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  var hasLock = false;

  try {
    hasLock = lock.tryLock(10000);
    if (!hasLock) {
      return jsonResponse({ ok: false, error: 'Hệ thống đang bận, vui lòng thử lại.' });
    }

    var rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var data = JSON.parse(rawBody);

    // Honeypot chống bot: trả ok nhưng không ghi dòng spam
    if (data.website && String(data.website).trim() !== '') {
      return jsonResponse({ ok: true });
    }

    var name = String(data.name || '').trim().slice(0, 120);
    var attending = String(data.attending || '').trim().slice(0, 100);
    var message = String(data.message || '').trim().slice(0, 1000);

    if (!name) {
      return jsonResponse({ ok: false, error: 'Thiếu tên khách mời.' });
    }
    if (!attending) {
      return jsonResponse({ ok: false, error: 'Thiếu lựa chọn tham dự.' });
    }

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Thời gian', 'Tên khách', 'Tham dự', 'Lời nhắn']);
      sheet.getRange(1, 1, 1, 4).setFontWeight('bold');
    }

    var timestamp = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm:ss');
    sheet.appendRow([timestamp, name, attending, message]);

    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    if (hasLock) {
      lock.releaseLock();
    }
  }
}
