/**
 * Niti Demo / Trial Request Collector — Google Sheets Apps Script
 *
 * Setup (2 minutes, zero database / zero backend server):
 * 1. Create a Google Sheet and open Extensions -> Apps Script.
 * 2. Paste this script, save, and click Deploy -> New deployment -> Web app.
 * 3. Set "Execute as: Me" and "Who has access: Anyone".
 * 4. Copy the Web App URL and set it as WEBHOOK_URL in Vercel (or .env).
 */
function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Request ID",
        "Submitted At (UTC)",
        "Full Name",
        "Email",
        "Organization",
        "Role / Profession",
        "Heard From",
        "Referral Detail",
        "Primary Use Case",
        "Desired Features",
        "Custom Feature Notes",
      ]);
      sheet.getRange(1, 1, 1, 11).setFontWeight("bold");
    }

    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var features = Array.isArray(body.desiredFeatures)
      ? body.desiredFeatures.join(", ")
      : "";

    sheet.appendRow([
      body.id || "",
      body.submittedAt || new Date().toISOString(),
      body.fullName || "",
      body.email || "",
      body.organization || "",
      body.role || "",
      body.referralSource || "",
      body.referralDetail || "",
      body.primaryUseCase || "",
      features,
      body.customFeatures || "",
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, id: body.id || "saved" }),
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) }),
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
