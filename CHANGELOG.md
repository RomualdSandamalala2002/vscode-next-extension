# Change Log

All notable changes to the "next-extension" extension will be documented in this file.

Check [Keep a Changelog](http://keepachangelog.com/) for recommendations on how to structure this file.

## [0.0.1]

- Initial release

### Added

- Display all the routes and API routes of the Next.js project (src or app directory) (Basic functionality)

## [0.1.0]

### Added

- Detect route and API route from any application structure (App router or Pages router)

### Changes

- Update README

## [0.1.1]

### Added

- When the route is clicked, it open the file.

### Changes

- Clear some unused methods in `TreeItem` element

## [0.1.2]

### Changes

- Change the license from GPL to MIT

## [0.1.3]

### Added

- Extension icon for the VS Code Marketplace
- Preview images (screenshots) in README showing Overview, Route view, and API Route view panels

### Changes

- Update README with installation and feature information
- Update version to 0.1.3 in package.json
- Update dependencies (js-yaml from 4.1.0 to 4.1.1)

## [0.1.4-alpha]

### Added

- **Proxy Detection Panel**: New "Proxy" view in activity bar to detect Next.js proxy configuration
- Proxy status detection showing:
  - Middleware file detection (version-aware: `proxy.ts` for Next.js 16+, `middleware.ts` for 12.2-15.x)
  - next.config file presence
  - Rewrites and redirects configuration detection

### Changes

- Version bumped to 0.1.4-alpha
- Removed obsolete `PackageJsonProvider.ts` and `RouteTreeProvider.ts` files

### Security

- Updated all dev dependencies for security patches:
  - webpack 5.101.3 → 5.107.2
  - http-proxy-agent 4.0.1 → 7.0.2
  - https-proxy-agent 5.0.1 → 7.0.6
  - agent-base 6 → 7.1.4
  - @vscode/test-electron 2.3.3 → 2.5.2
  - acorn 8.15.0 → 8.16.0
  - browserslist 4.26.2 → 4.28.2
  - terser 5.44.0 → 5.48.0
  - semver 7.5.4 → 7.8.1
  - And various other transitive dependencies
