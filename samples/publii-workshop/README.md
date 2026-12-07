# Can I change my class time and keep the booking links?

A small shop might publish class times on its own site and take bookings elsewhere. I made a fictional workshop to test the handoff in Publii 0.48.3 on Windows.

I restored the site backup into a second folder, changed the class from 10:00 to 11:00, and generated a new preview. The original site still showed 10:00. Both booking links in the restored page kept their original addresses.

| Before the edit | After the edit |
| --- | --- |
| ![Workshop page showing 10:00 and two booking links](before.png) | ![Workshop page showing 11:00 and the same booking links](after.png) |

[Get a quote for your workshop page](https://agenticweb.tools/f/CEXnuc9tCD) or [email me](mailto:yangchaoxin1221@gmail.com?subject=Workshop%20page%20enquiry). Send your public class page and one thing you want to update yourself, such as a date or a booking link. I can then tell you what I can change and give you a fixed price.

## Try the ready-made page

[Download the sample workshop for Publii (50 KB)](https://github.com/yangchaoxin-shawn/yangchaoxin-shawn/raw/refs/heads/main/samples/publii-workshop/workshop-trial.tar)

1. In Publii, choose **Add new website → Install from backup** and select the downloaded file. Give the sample a new, unused name so your own site stays separate.
2. In the new site's **Settings**, choose the included **Simple** theme from your Publii installation and save.
3. Open **Pages → Workshops**, change **10:00** to **11:00**, then save and preview. Copy the two booking link addresses. One should end in `/book/group` and the other in `/book/individual`. They point to example.org for this exercise.

The download contains one fictional page. You can try the edit locally without a hosting account. [Publii’s illustrated backup guide](https://getpublii.com/docs/website-backups.html)

## Build the same example yourself

In a test site, create a page named **Workshops**, select the Markdown editor, and paste these two paragraphs.

```markdown
Saturday class starts at 10:00.

[Group booking](https://example.org/book/group) or [Individual booking](https://example.org/book/individual)
```

Save and preview the page. Change the time to **11:00**, then save and preview again. Right-click each booking link and copy its address. The group link should still end in `/book/group`, and the individual link in `/book/individual`. Both addresses are placeholders.

The screenshots are from the generated pages. I tested backup, restoration, editing and preview through Publii’s application code. A live booking or payment would need a separate check on the actual booking service. [Publii’s page editor guide](https://getpublii.com/docs/creating-and-editing-pages.html)

