import { Tabs, TabsContent, TabsList, TabsTrigger } from "nibble-ui";
import { CodeBlock } from "./CodeBlock";

const REGISTRY_BASE = "https://trungtien-org.github.io/nibble-ui/r";

export interface InstallTabsProps {
  itemName?: string;
  defaultTab?: "shadcn" | "cli" | "npm";
  className?: string;
}

export function InstallTabs({
  itemName,
  defaultTab = "shadcn",
  className = "",
}: InstallTabsProps) {
  const shadcnCmd = itemName
    ? `npx shadcn@latest add ${REGISTRY_BASE}/${itemName}.json`
    : `npx shadcn@latest add ${REGISTRY_BASE}/nibble-provider.json ${REGISTRY_BASE}/button.json`;
  const cliCmd = itemName
    ? `npx @nibble-ui/cli add ${itemName}`
    : "npx @nibble-ui/cli init && npx @nibble-ui/cli add button pixel-window";
  const npmCmd = "npm install nibble-ui";

  return (
    <Tabs defaultValue={defaultTab} className={className}>
      <TabsList>
        <TabsTrigger value="shadcn">shadcn CLI</TabsTrigger>
        <TabsTrigger value="cli">Nibble CLI</TabsTrigger>
        <TabsTrigger value="npm">npm</TabsTrigger>
      </TabsList>
      <TabsContent value="shadcn" className="mt-2">
        <CodeBlock code={shadcnCmd} compact />
      </TabsContent>
      <TabsContent value="cli" className="mt-2">
        <CodeBlock code={cliCmd} compact />
      </TabsContent>
      <TabsContent value="npm" className="mt-2">
        <CodeBlock code={npmCmd} compact />
      </TabsContent>
    </Tabs>
  );
}
