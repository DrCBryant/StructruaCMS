# 0004. Stage and journal full-site restoration

Export the current site data as a gzip-compressed TAR archive with a manifest containing every included file's size and SHA-256 digest. Include site configuration, pages and revisions, media metadata, original images, and responsive image variants. Omit sign-in throttling, active sessions, locks, and temporary files.

Restore only through an authenticated CSRF-protected administrator request. Treat the uploaded archive as untrusted: allow only canonical site, page, media, and manifest paths; reject links and unexpected entries; bound compressed, expanded, and per-file sizes; verify hashes and application schemas; and confirm media references before installation.

Extract and validate in a private staging directory. Under the exclusive storage lock, journal the old site paths, move the previous site aside, and install staged site, pages, and media. Mark the journal committed only after all paths are installed. On startup, roll back an interrupted prepared restore or finish cleanup for a committed restore. Keep this logic in the storage layer so readers cannot observe a mixed site.

PDF documents use the existing private media blob mechanism and are exported and restored with their metadata. Accept only bounded files with recognized PDF headers and trailers, and serve them as attachments with a fixed filename and nosniff. These envelope checks do not parse or sanitize PDF contents. Media pickers separate images from documents, and page and reusable-layout references prevent deletion. Other document formats and document editing remain future work.

PCM WAV audio uses the same private blob storage, with bounded RIFF chunk parsing and format checks on upload and restore. Only mono or stereo uncompressed PCM at supported sample rates and bit depths is accepted. Audio is served same-origin with byte-range support. MP3 uploads require PHP Fileinfo. The MP3 intake checks skip a bounded ID3v2 tag, require an MPEG Layer III frame signature and use Fileinfo to identify the remaining stream. Upload and restore share MIME detection and the 5 MiB ceiling. Restore requires the detected MIME to match the stored value. These checks classify media without decoding audio.

Contact submissions are exported as separately validated private records and installed with the rest of the site through the restore journal. Backups with the legacy embedded inbox remain supported.

Document, audio and video replacement keeps the existing media ID, descriptive metadata and MIME type. The active upload limit and media version are checked under the exclusive lock. The storage layer switches the blob version only after the replacement is written. The next backup contains the active replacement blob.
