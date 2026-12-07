# Connect the website to Google Sheets (about 5 minutes)

1. Go to sheets.google.com and create a new blank spreadsheet. Name it "Kosmokusina".
2. In the sheet, click **Extensions**, then **Apps Script**.
3. Delete the sample code, paste in everything from `Code.gs`, and click the save icon.
4. Click **Deploy**, then **New deployment**. Click the gear icon and choose **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy** and approve the permissions when Google asks (you may need to click "Advanced", then "Go to project").
6. Copy the **Web app URL** (it ends in `/exec`).
7. In your GitHub repo, open `js/main.js`, click the pencil icon, and replace `PASTE_YOUR_APPS_SCRIPT_URL_HERE` with that URL. Commit.

New signups appear in a **Signups** tab and preorders in an **Orders** tab, created automatically on the first submission.

If you change `Code.gs` later, choose **Deploy**, **Manage deployments**, edit the deployment and pick **New version**, so the live URL runs the new code.

Also set your GCash number and name at the top of `js/main.js`, and upload your GCash QR code to the `assets` folder as `gcash-qr.png` (optional).
