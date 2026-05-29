import { lstatSync, readdirSync, readFileSync } from "fs";
import { AppStructureProvider } from "../../provider/AppStructureProvider";
import { PackageExplorer } from "../package/packageExplorer";
import path = require("path");

const proxyFileNameByVersion = {
    "16": "proxy",
    "12.2": "middleware"
}

export interface ProxyData {
    proxyFile: string | null;
    proxyFileType: string | null;
    hasNextConfig: boolean;
    hasRewrites: boolean;
}

/**
 * It will handle the proxy detection
 * 
 * Docs : https://nextjs.org/docs/app/getting-started/proxy
 * Docs : https://nextjs.org/docs/app/api-reference/file-conventions/middleware
 */
export class ProxyProvider {
    private packageJsonProvider: PackageExplorer;
    private workspace: string;

    constructor(packageJsonProvider: PackageExplorer, workspace: string) {
        this.packageJsonProvider = packageJsonProvider;
        this.workspace = workspace;
    }

    /**
     * Parse version string and return major.minor as number for comparison
     */
    private parseVersion(version: string): number {
        // Extract major.minor from version string (e.g., "16.0.1" -> 16.0)
        const match = version.match(/^(\d+)\.(\d+)/);
        if (match) {
            return parseFloat(`${match[1]}.${match[2]}`);
        }
        return 0;
    }

    /**
     * Get the expected proxy filename based on Next.js version
     */
    getProxyFileNameByVersion(): string | null {
        const nextJsDetail = this.packageJsonProvider.dependencies.filter((d) => d.name === "next")[0];

        if (!nextJsDetail) return null;

        const version = this.parseVersion(nextJsDetail.version);

        // Next.js 16+ uses "proxy"
        if (version >= 16) {
            return proxyFileNameByVersion["16"];
        }
        // Next.js 12.2 to 15.x uses "middleware"
        else if (version >= 12.2) {
            return proxyFileNameByVersion["12.2"];
        }

        return null;
    }

    /**
     * Get the path of the proxy file (based on version)
     */
    getProxyFile(): string | null {
        const listDir = readdirSync(this.workspace);
        const proxyFileName = this.getProxyFileNameByVersion();

        if (!proxyFileName) return null;

        // Check for proxy file at root level (with .ts and .js extensions)
        if (listDir.includes(`${proxyFileName}.ts`)) {
            return path.join(this.workspace, `${proxyFileName}.ts`);
        }
        if (listDir.includes(`${proxyFileName}.js`)) {
            return path.join(this.workspace, `${proxyFileName}.js`);
        }

        // Check for proxy file in src folder
        const srcDir = listDir.find(e => e === "src");
        if (srcDir) {
            const srcPath = path.join(this.workspace, "src");
            try {
                const srcContents = readdirSync(srcPath);
                if (srcContents.includes(`${proxyFileName}.ts`)) {
                    return path.join(srcPath, `${proxyFileName}.ts`);
                }
                if (srcContents.includes(`${proxyFileName}.js`)) {
                    return path.join(srcPath, `${proxyFileName}.js`);
                }
            } catch (e) {
                // src directory may not exist or not readable
            }
        }

        return null;
    }

    /**
     * Check if next.config.js or next.config.mjs exists
     */
    getNextConfigFile(): string | null {
        const listDir = readdirSync(this.workspace);
        
        if (listDir.includes("next.config.js")) {
            return path.join(this.workspace, "next.config.js");
        }
        if (listDir.includes("next.config.mjs")) {
            return path.join(this.workspace, "next.config.mjs");
        }
        if (listDir.includes("next.config.ts")) {
            return path.join(this.workspace, "next.config.ts");
        }

        return null;
    }

    /**
     * Check if next.config has rewrites or redirects (proxy configuration)
     */
    hasProxyConfig(): boolean {
        const nextConfigFile = this.getNextConfigFile();
        
        if (!nextConfigFile) return false;

        try {
            const content = readFileSync(nextConfigFile, "utf-8");
            // Check for rewrites or redirects configuration
            return content.includes("rewrites") || content.includes("redirects");
        } catch (e) {
            return false;
        }
    }

    /**
     * Verify and return proxy configuration status
     * @returns 
     */
    verifyIfProxyExist(): ProxyData {
        const proxyFile = this.getProxyFile();
        const proxyFileName = this.getProxyFileNameByVersion();
        const nextConfigFile = this.getNextConfigFile();
        const hasRewrites = this.hasProxyConfig();

        return {
            proxyFile: proxyFile ? path.basename(proxyFile) : null,
            proxyFileType: proxyFileName,
            hasNextConfig: nextConfigFile !== null,
            hasRewrites: hasRewrites
        };
    }
}
