## What is a Promptable Package?

An npm package with a **`--llm` flag** that outputs documentation LLMs can read:

```bash
npx your-package --llm
```

That's it. LLMs can discover and navigate your docs automatically.
No need for external documentation, the package is self-documenting to the LLM.

Is the LLM struggling to figure out how to use the latest version of your package that it wasn't trained on? 
No worries, the users of your library can just point the LLM at its promptable documentation that is
self-contained. 
---

## Make One in 2 Minutes

**1. Install:**
```bash
npm install @juleswhite/promptable
```

**2. Create `bin/cli.js`:**
```javascript
#!/usr/bin/env node
import { createPromptable } from '@juleswhite/promptable';

const cli = createPromptable({
  title: 'My Package',
  docsDir: './docs',
  packageCommand: 'npx my-package'
});

cli.addCommand('--llm',
  cli.createFullDocCommand('INDEX.md'),
  { description: 'Getting started', aliases: ['--start'] }
);

cli.run();
```

**3. Create `docs/INDEX.md`:**
```markdown
# My Package
Quick overview and usage guide...
```

**4. Configure `package.json`:**
```json
{
  "name": "my-package",
  "type": "module",
  "bin": "./bin/cli.js",
  "scripts": {
    "promptable": "node ./bin/cli.js --llm",
    "promptable:api": "node ./bin/cli.js --api",
    "promptable:examples": "node ./bin/cli.js --examples"
  }
}
```

**5. Test locally:**
```bash
chmod +x bin/cli.js
npm run promptable              # Local: runs immediately
npm run promptable:api          # No npm link needed!
```

**6. Test as package:**
```bash
npm link
npx my-package --llm            # Works for users
```

**Done.** Your package is now promptable locally AND via npx.

---

## Why?

**Problem:** Documentation is too large for LLM context windows.

**Solution:** Chunk it into commands. Each `--flag` outputs one focused topic (≤2000 lines).

```bash
npx my-package --llm          # Overview
npx my-package --api          # API reference
npx my-package --examples     # Code examples
```

LLMs navigate progressively. Humans can too.

---

## Add More Commands

```javascript
// Extract markdown sections
cli.addCommand('--api',
  cli.createMarkdownCommand('GUIDE.md', 'API Reference'),
  { description: 'API documentation' }
);

// Custom handlers
cli.addCommand('--examples', (cli) => {
  printHeader('Examples');
  console.log('Example 1: Basic usage...');
}, {
  description: 'Code examples'
});

// Full markdown file
cli.addCommand('--full',
  cli.createFullDocCommand('GUIDE.md'),
  { description: 'Complete guide' }
);
```

**Helpers available:**
- `printHeader(title, subtitle)` - Colored header
- `printSection(title, content)` - Section with separator
- `printNextStep(message, command)` - Navigation hint
- `colorize(text, color)` - ANSI colors
- `readMarkdown(dir, file)` - Read markdown
- `extractSection(content, title)` - Extract section

---

## MCP Server Integration

Your promptable package works as an MCP server automatically. Just add to Claude Desktop config:

**macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows:** `%APPDATA%/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "your-package-name": {
      "command": "npx",
      "args": ["-y", "your-package-name@latest"],
      "env": {"MCP_MODE": "true"}
    }
  }
}
```

Claude can now query your docs directly. No copy-paste needed.

---

## Learn More

```bash
npx @juleswhite/promptable --api          # Complete API reference
npx @juleswhite/promptable --example      # Full example
npx @juleswhite/promptable --mcp          # MCP details
npx @juleswhite/promptable --full         # Complete spec
```

**Core concepts:**
- `--llm` flag is the standard (all packages must support it)
- Output ≤2000 lines per command (context window friendly)
- Progressive navigation (each command suggests next step)
- Works as both npx tool and MCP server

---

## Documentation Convention

**`docs/INDEX.md`** should be your main entry point (this file is an example). Include:
- What the package does (one sentence)
- How to make one (quick steps)
- How to use it (examples)
- How to add it as MCP server

Keep it focused. Link to other commands for details.

---

## API Quick Reference

**Create CLI:**
- `createPromptable(config)` - Returns PromptableCLI instance
- `cli.addCommand(name, handler, options)` - Add command
- `cli.run(args?)` - Execute CLI

**Command builders:**
- `cli.createFullDocCommand(file)` - Output full markdown
- `cli.createMarkdownCommand(file, section, nextStep?)` - Extract section
- `cli.createHelpCommand()` - Standard help

**Helpers:**
- `printHeader(title, subtitle?)` - Colored header
- `printSection(title, content?)` - Section with separator
- `printNextStep(message, command)` - Navigation hint
- `colorize(text, color)` - ANSI colors (cyan, blue, green, yellow, etc.)

```

---

## That's It

You now know how to build promptable packages. Questions?

```bash
npx @juleswhite/promptable --help    # See all commands
npx @juleswhite/promptable --full    # Complete specification
```

**Examples:**
- `@majkapp/plugin-ui` - UI component library
- `@juleswhite/promptable` - This package

MIT © Jules White
