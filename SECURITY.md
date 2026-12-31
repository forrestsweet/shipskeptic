# Security policy

## Supported versions

Security fixes are provided for the latest released minor version.

| Version | Supported |
| --- | --- |
| 0.4.x | Yes |

## Reporting a vulnerability

Use the repository's
[private security advisory form](https://github.com/forrestsweet/shipskeptic/security/advisories/new).
Do not include a live credential, private key, customer record, or private
repository excerpt. Reproduce the issue with synthetic data when possible.

Please include:

- the affected version;
- a minimal reproduction or repository layout;
- the observed impact;
- any condition required to trigger it.

## Security model

ShipSkeptic is a local review helper, not a security scanner. Its intended
boundaries are:

- no network requests;
- no execution or import of target repository code;
- no edits to the target repository;
- no traversal of symbolic links under the target root;
- bounded reads for relevant text files;
- root-anchored content and directory reads through `dir_fd`, `O_DIRECTORY`,
  and `O_NOFOLLOW`; platforms without those guarantees fail closed and target
  content is not read;
- redaction of common secret-like strings from command evidence;
- no subprocesses and no Git invocation; tag refs are read directly from
  `.git/packed-refs` and `.git/refs/tags` with the same root-anchored,
  no-follow file reads.

Reviewing an untrusted repository still involves parsing its text. Use a
disposable environment when the content or local toolchain is not trusted.
