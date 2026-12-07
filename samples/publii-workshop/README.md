# Can I change my class time and keep the booking links?

A small shop might publish class times on its own site and take bookings elsewhere. I made a fictional workshop to test the handoff in Publii 0.48.3 on Windows.

I restored the site backup into a second folder, changed the class from 10:00 to 11:00, and generated a new preview. The original site still showed 10:00. Both booking links in the restored page kept their original addresses.

| Before the edit | After the edit |
| --- | --- |
| ![Workshop page showing 10:00 and two booking links](before.png) | ![Workshop page showing 11:00 and the same booking links](after.png) |

If you run workshops and want to keep your current booking service, [send me your class page](mailto:yangchaoxin1221@gmail.com?subject=Workshop%20page%20enquiry). Tell me one thing you wish you could update yourself. I can check the page and give you a price for that change.

## Try the edit in Publii

In a test site, create a page named **Workshops**, select the Markdown editor, and paste these two paragraphs.

```markdown
Saturday class starts at 10:00.

[Group booking](https://example.org/book/group) or [Individual booking](https://example.org/book/individual)
```

Save and preview the page. Change the time to **11:00**, then save and preview again. Right-click each booking link and copy its address. The group link should still end in `/book/group`, and the individual link in `/book/individual`. Both addresses are placeholders.

The screenshots are from the generated pages. I tested backup, restoration, editing and preview through Publii’s application code. A live booking or payment would need a separate check on the actual booking service. [Publii’s page editor guide](https://getpublii.com/docs/creating-and-editing-pages.html)

