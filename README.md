# JUHE Consent Bundle for Contao

Consent banner for Contao 5.7 and 6 by JUHE IT-solutions. It asks visitors
before any optional service loads, blocks iframes and external scripts on
the server until consent is given, and keeps a consent log without personal
data.

## Requirements

PHP 8.3 or newer (tested up to PHP 8.6), Contao 5.7 LTS or 6.0.

## Installation

```sh
composer require juhe-it-solutions/contao-consent-bundle
```

Then update the database (Contao Manager or `contao:migrate`), create a
banner under "System > Consent (cookies)" and select it in the root page. In the
banner's group list, "Notwendige Gruppe anlegen" adds the essential group and
the service that describes the stored choice. Add the optional groups and
services (or the shipped provider presets) yourself.

To update, update the package and the database the same way and clear the
cache. Read `CHANGELOG.md` first when the website overrides templates.

## Documentation

- [Installation and updating](docs/installation.md)
- [Banner and settings](docs/banner-and-settings.md): card or bar, settings
  dialog, openers, privacy signals, withdrawal
- [Blocking and services](docs/blocking-and-services.md): server-side
  blocking, placeholders, code after consent, provider presets
- [Consent log, CSP and cache](docs/log-csp-cache.md)
- [Accessibility](docs/accessibility.md)
- [Storage](docs/storage.md)
- [JavaScript API](docs/javascript-api.md)
- [Styling and templates](docs/styling-and-templates.md)
- [Translations](docs/translations.md)
- [Testing](docs/testing.md)

## Thanks

Reports and fixes from the community make this bundle better. Thank you:

- [tonsinn](https://github.com/tonsinn): Safari widgets that are custom
  elements stayed empty; report and fix
  ([#2](https://github.com/jochi44/contao-consent-bundle/issues/2),
  [#3](https://github.com/jochi44/contao-consent-bundle/pull/3), 1.1.8)
- [jonnysp](https://github.com/jonnysp): Firefox's reader view showed the
  banner instead of the page
  ([#4](https://github.com/jochi44/contao-consent-bundle/issues/4), 1.1.8)

## Disclaimer

Use at your own risk. The bundle is provided "as is", without any warranty,
and is not legal advice. It is a tool: whether a website meets the GDPR, the
ePrivacy rules or other laws depends on how it is configured and on the
services the site uses. The website operator stays responsible for the
banner texts, the services and their blocked hosts, the privacy policy and
checking that nothing loads before consent. If in doubt, ask a lawyer or
your data protection officer. Liability is limited as far as the law allows
and as set out in the license.

## License

LGPL-3.0-or-later, the license Contao itself uses. See LICENSE.
