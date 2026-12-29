---
name: site-copilot
description: Build a floating corner AI assistant with full website knowledge and MCP tool integration.
---

- UI: Use `@assistant-ui/react` `AssistantModalPrimitive` for a compact bottom-right icon button (`size-11`) opening a floating `400x500` popover—never a full-screen overlay.
- Context: Send the user's current `pathname` with every chat request.
- Site Knowledge: Provide a `searchSiteContent` tool indexing all site routes, docs, and products, plus a system prompt summary of site structure.
- MCP: Connect via `@ai-sdk/mcp` (`createMCPClient`), merge `await mcpClient.tools()` into `streamText`, and close the client in `onFinish`/`onError`.
- UX: Keep replies concise with clickable markdown links to internal website routes.
