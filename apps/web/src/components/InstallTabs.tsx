import { Tabs, TabsContent, TabsList, TabsTrigger } from "nibble-ui";
import { CodeBlock } from "./CodeBlock";

export interface InstallTabsProps {
  itemName?: string;
  defaultTab?: "cli" | "shadcn" | "npm";
  className?: string;
}

export function InstallTabs({
  itemName,
  defaultTab = "cli",
  className = "",
}: InstallTabsProps) {
  const cliCmd = itemName
    ? `npx nibble-ui add ${itemName}`
    : "npx nibble-ui init && npx nibble-ui add button pixel-window";
  const shadcnCmd = itemName
    ? `npx shadcn@latest add @nibble-ui/${itemName}`
    : "npx shadcn@latest add @nibble-ui/nibble-provider";
  const npmCmd = "npm i nibble-ui";

  return (
    <Tabs defaultValue={defaultTab} className={className}>
      <TabsList>
        <TabsTrigger value="cli">CLI</TabsTrigger>
        <TabsTrigger value="shadcn">shadcn CLI</TabsTrigger>
        <TabsTrigger value="npm">npm</TabsTrigger>
      </TabsList>
      <TabsContent value="cli" className="mt-2">
        <CodeBlock code={cliCmd} compact />
      </TabsContent>
      <TabsContent value="shadcn" className="mt-2">
        <CodeBlock code={shadcnCmd} compact />
      </TabsContent>
      <TabsContent value="npm" className="mt-2">
        <CodeBlock code={npmCmd} compact />
      </TabsContent>
    </Tabs>
  );
}
