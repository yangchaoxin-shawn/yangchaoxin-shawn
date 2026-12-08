# When a WordPress quote form says it sent the request

A customer can get a success message while the quote goes to an old inbox. In this sample I made two labelled submissions through Contact Form 7, changed the notification recipient once, and checked the destination WordPress handed to its mail function.

| Test | Form result | Notification destination |
| --- | --- | --- |
| QUOTE-BEFORE | Success | `old@example.test` |
| QUOTE-AFTER | Success | `quotes@example.test` |

There was one notification per submission. This ran on WordPress 7.1.5, Contact Form 7 6.2.6 and PHP 8.3.37. I captured the outgoing message inside WordPress using synthetic data. For a live handoff, the last check is to find the same test label in your actual inbox.

For a form that repeatedly loses quote requests, the first things I need are the page URL, when you last missed an enquiry, and which inbox should get it. A redacted example is enough to discuss the work.

[Contact Form 7 mail settings](https://contactform7.com/setting-up-mail/)
