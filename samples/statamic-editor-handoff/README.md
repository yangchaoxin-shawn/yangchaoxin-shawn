# Editing two pages in Statamic

Paper Room Bindery is a fictional bookbinding studio. Its two visit pages share a layout, but have different opening hours. Here is what the person maintaining the site sees when the Saturday session moves from 10 am–noon to 1–3 pm.

![The Statamic editor showing the new Saturday hours with the entry still saved as a draft](editor.png)

Open **Collections → Studio visits → Open Bindery**, change **Opening hours**, then choose **Save Draft**. **Live Preview** lets you read the change before publishing. The separate **Repair Desk** entry keeps its Thursday hours. For another visit, create an entry in the same collection and fill in the visit name, introduction and hours.

![The published Open Bindery page with its updated hours](published-page.png)

## What I tested

On a local installation of Statamic CMS 6.44.2 with Laravel 13.45.0, I changed the hours in a browser, saved the draft, refreshed and read the new value back. The other entry's file stayed byte-for-byte identical during the isolation test. Both drafts could preview unsaved hours while their regular URLs returned 404 to a signed-out visitor. I also created and published a third entry through the control panel HTTP endpoints and checked all three rendered pages.

The source below includes the two starting drafts, their blueprint and their shared Antlers template. To try them on a fresh Statamic 6 staging site, copy the files from `content/` and `resources/` into the matching directories. The screenshots come from a local Pro trial with a test editor. Compatibility with an existing site, its add-ons and any CMS upgrade needs a separate check.
