import * as vscode from "vscode";
import { PackageExplorer } from "../components/package/packageExplorer";
import { ProxyProvider } from "../components/proxy/proxyProvider";

export default class NextJsProxyView implements vscode.TreeDataProvider<vscode.TreeItem> {
    private _packageExplorer: PackageExplorer;
    private _proxyProvider: ProxyProvider;

    private _onDidChangeTreeData: vscode.EventEmitter<
        vscode.TreeItem | undefined | null | void
    > = new vscode.EventEmitter<vscode.TreeItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<
        vscode.TreeItem | undefined | null | void
    > = this._onDidChangeTreeData.event;

    constructor(private workspaceRoot: string) {
        this._packageExplorer = new PackageExplorer(workspaceRoot);
        this._proxyProvider = new ProxyProvider(this._packageExplorer, workspaceRoot);
    }

    getTreeItem(element: vscode.TreeItem): vscode.TreeItem | Thenable<vscode.TreeItem> {
        return element;
    }

    getChildren(element?: vscode.TreeItem | undefined): vscode.ProviderResult<vscode.TreeItem[]> {
        const proxyData = this._proxyProvider.verifyIfProxyExist();

        const items: NextJsProxyItem[] = [];

        // Show proxy file status with expected filename
        const expectedFileName = proxyData.proxyFileType ? `${proxyData.proxyFileType}.ts` : "unknown";
        items.push(
            new NextJsProxyItem(
                "Proxy File: ",
                proxyData.proxyFile ? `${proxyData.proxyFile} ✓` : "Not found",
                proxyData.proxyFile 
                    ? `Found proxy file: ${proxyData.proxyFile}` 
                    : `Expected filename: ${expectedFileName}`
            )
        );

        // Show next.config status
        items.push(
            new NextJsProxyItem(
                "Config File: ",
                proxyData.hasNextConfig ? "Found ✓" : "Not found",
                proxyData.hasNextConfig 
                    ? "next.config.js/mjs/ts file exists" 
                    : "No next.config file found"
            )
        );

        // Show rewrites/redirects configuration
        items.push(
            new NextJsProxyItem(
                "Proxy Rules: ",
                proxyData.hasRewrites ? "Configured ✓" : "Not configured",
                proxyData.hasRewrites 
                    ? "Rewrites or redirects found in next.config" 
                    : "No proxy configuration detected in next.config"
            )
        );

        return Promise.resolve(items);
    }

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }
}

export class NextJsProxyItem extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly description: string,
        public readonly tooltip?: string
    ) {
        super(label);
        this.tooltip = tooltip || undefined;
        this.description = description;
    }
}
