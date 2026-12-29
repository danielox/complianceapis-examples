/**
 * Google Sheets Apps Script for 25-row chunked batch screening via ComplianceAPIs.
 * Store RAPIDAPI_KEY in Project Settings -> Script Properties before running.
 * Columns: A=Name, B=Entity Type, C=Birth Year, D=Country (ISO-2)
 * Outputs: E=Risk Level, F=Top Score, G=Disposition Hint, H=Audit ID
 */

function normalizeEntityType_(raw) {
  var val = String(raw || "").trim().toLowerCase();
  if (val === "individual" || val === "person") return "Individual";
  if (val === "organization" || val === "company" || val === "org") return "Organization";
  if (val === "vessel" || val === "ship") return "Vessel";
  if (val === "aircraft") return "Aircraft";
  return "Any";
}

function screenSheetInBatches() {
  var apiKey = PropertiesService.getScriptProperties().getProperty("RAPIDAPI_KEY");
  if (!apiKey) {
    throw new Error("Set RAPIDAPI_KEY in Apps Script -> Project Settings -> Script Properties.");
  }

  var sheet = SpreadsheetApp.getActiveSheet();
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return;

  var rows = sheet.getRange(2, 1, lastRow - 1, 4).getValues();
  var currentYear = new Date().getUTCFullYear();
  var CHUNK_SIZE = 25;

  for (var start = 0; start < rows.length; start += CHUNK_SIZE) {
    var chunk = [];
    var rowNumbers = [];

    for (var i = start; i < Math.min(start + CHUNK_SIZE, rows.length); i++) {
      var name = String(rows[i][0] || "").trim();
      if (name.length < 2) continue;

      var item = {
        case_id: "row-" + (i + 2),
        name: name,
        entity_type: normalizeEntityType_(rows[i][1]),
        min_score: 0.65,
      };
      var year = parseInt(rows[i][2], 10);
      if (!isNaN(year) && year >= 1880 && year <= currentYear) {
        item.birth_year = year;
      }
      var country = String(rows[i][3] || "").trim();
      if (country.length >= 2) {
        item.country = country;
      }
      chunk.push(item);
      rowNumbers.push(i + 2);
    }

    if (chunk.length === 0) continue;

    var response = UrlFetchApp.fetch(
      "https://compliance-data-provider.p.rapidapi.com/v1/screen/batch",
      {
        method: "post",
        contentType: "application/json",
        headers: {
          "x-rapidapi-key": apiKey,
          "x-rapidapi-host": "compliance-data-provider.p.rapidapi.com",
        },
        payload: JSON.stringify({ entities: chunk }),
        muteHttpExceptions: true,
      }
    );

    if (response.getResponseCode() !== 200) {
      throw new Error("Batch HTTP " + response.getResponseCode() + ": " + response.getContentText());
    }

    var body = JSON.parse(response.getContentText());
    var results = body.results || [];
    for (var j = 0; j < results.length; j++) {
      var r = results[j];
      var topMatch = (r.matches && r.matches[0]) || null;
      var hint = topMatch ? topMatch.match_explanation.disposition_hint : "CLEAR";
      var score = topMatch ? topMatch.score : 0;
      sheet
        .getRange(rowNumbers[j], 5, 1, 4)
        .setValues([[r.risk_level, score, hint, body.audit_id || ""]]);
    }
  }
}
