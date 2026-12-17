# Nmap Mobile App 1.0.1

**[Open the report viewer in your browser](https://vijayassrao.github.io/nmap-report/)** — try the included synthetic report without installing anything. The viewer reads existing reports locally and does not run scans.


Independent mobile report viewer for existing Nmap XML. No affiliation with the Nmap Project. The app makes no requests to listed hosts. Keep real XML and generated PDFs out of public repositories.

[User guide](Guide.md) · [Sample PDF](downloads/v1.0.1/Sample-report.pdf) · [Standalone HTML](downloads/v1.0.1/Nmap-Mobile-App.html) · [Version history](CHANGELOG.md)

To use the standalone app, open the HTML link, choose **Download raw file**, and open the saved file in a browser. For home screen installation, see the guide.

## Getting started

Open index.html locally for basic use. For offline installation, serve the app files from a dedicated HTTPS origin. On Android Chrome choose Install app or Add to Home Screen. In iPhone Safari choose Share, then Add to Home Screen. For local development run `python3 -m http.server 3000 --bind 127.0.0.1` in this directory and visit http://127.0.0.1:3000.

1. Start with Studio network, a fictional example. Tap a host to expand its details.
2. Tap Import XML and select a trusted UTF-8 Nmap XML file up to 5 MB. Reload to clear it. Import replaces the previous report and form. Very dense reports may exceed mobile memory.
3. Search names, addresses, ports, OS estimates or service descriptions. Combine with the status menu. Status is historical. Only explicit open port entries count toward the total.
4. Under Report, enter a title, author and summary. By default the PDF covers every host. Select the filter checkbox to restrict it. Uncheck details for aggregate counts and notes only. Review the title, notes and included records before sharing.
5. Save PDF downloads a local file. Share PDF uses the native share sheet when available, otherwise it downloads the file for sharing from Files. Generated files remain on your device. Non-Latin text uses the device's available fonts and may render as images.
6. Open Guide for help. After the initial online load the installed app caches static assets only. Re-import reports after reloading.

## Feature coverage

| Feature family | App support |
| --- | --- |
| XML reports | Reads host records from nmaprun. Other output formats are unsupported. |
| Host inventory | First hostname, addresses and recorded state |
| Ports and protocols | Individual port states and grouped counts |
| Service information | Name, product and version when present |
| Operating system | First recorded OS match |
| Historical metadata | Start time and counts calculated from imported records |
| Report management | Search, status filter, narrative, scope, PDF download and sharing |
| Topology and script results | Not displayed. The radar is decorative. |
| Active collection and script execution | Excluded |

Based on the [Nmap XML documentation](https://nmap.org/book/output-formats-xml-output.html). No Nmap engine or scripts are bundled. PDF export uses pdf-lib 1.17.1 under the MIT license in PDF-LICENSE.md.

## Releases

Maintain this repository for future requests. Update the version in the guide and service worker cache, test offline loading and both PDF scopes, record changes in CHANGELOG.md and create a new semantic version tag for each release. Preserve existing tags.
