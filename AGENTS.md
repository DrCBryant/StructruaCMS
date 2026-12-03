# Structura CMS engineering

Read STATUS.md, ROADMAP.md, and relevant architecture decisions before implementation. Work in vertical slices. Commit each verified slice. Exercise each changed behavior through its normal entry point and keep status accurate. Treat PHP templates and extension code as trusted application code. Treat all incoming request and content data as untrusted. Keep production runtime dependencies confined to PHP and deploy the entire release inside public_html with Apache .htaccess protection.
