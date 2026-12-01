# Security

LearnRome is a static site: HTML, CSS, JavaScript and images. It has no accounts, no forms,
no cookies, no analytics and no user data of any kind, and nothing runs on a server.

## Reporting a problem

Use GitHub's private form. On this repository's **Security** tab, choose **Report a
vulnerability**, or go straight to
<https://github.com/deanOcoin/learnrome.org/security/advisories/new>. Please don't open a
public issue for something that could be used against visitors before it is fixed.

Worth reporting:

- a way to run a script or inject markup on learnrome.org, in the app or in a reading page
  under `/events/`
- a link to learnrome.org that sends a visitor somewhere else, or shows them words the site
  didn't write
- a link that makes the page hang or crash for whoever opens it
- a weakness in the response headers or the content security policy that can be put to use
- a problem in the build or the release: a dependency, a workflow, or a way for the published
  files to differ from what this repository builds

Please don't:

- load test the site or flood it with requests
- test against other people's accounts or data. There are none here, so a finding that needs
  them belongs to some other site
- try social engineering on the maintainer or the hosts

This is a one-person project, so allow a few days for an answer on the advisory. Only the
latest release, the one live at <https://learnrome.org>, is supported.
