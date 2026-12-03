# Security

Extract the complete release inside public_html. Enable the supplied Apache rules before setup and restrict storage to the PHP account. Restrict initial access to setup at the hosting layer until the administrator has been created. Use HTTPS for production and configure the web server to convey that state to PHP.

Site backups contain the administrator password hash, private drafts, and uploaded media. Store downloaded backups in a private location. Restore accepts only authenticated, CSRF-protected uploads, validates TAR paths and file checksums, and writes into private staging storage before the locked swap.

Report security findings privately to the site operator or repository maintainer. Include affected version, impact, and reproduction details through a private channel.
