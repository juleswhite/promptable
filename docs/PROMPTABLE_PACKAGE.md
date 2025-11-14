# Promptable Package Guide

## What is a Promptable Package?

A **Promptable Package** is an npm package designed for seamless interaction with Large Language Models (LLMs). It provides self-documenting CLI commands via `npx` that output structured, context-sized documentation optimized for LLM consumption and human readability.

**Key Characteristics:**
- ✅ Self-documenting via `npx` executable
- ✅ Output sized for LLM context windows ("hefty README" per command)
- ✅ Progressive navigation with guided learning paths
- ✅ Structured knowledge extraction from markdown docs
- ✅ Color-coded, human-readable terminal output
- ✅ Command chaining suggestions (breadcrumb navigation)
- ✅ Discoverable via standard `--llm` flag

---

## LLM Discovery Convention

**Standard:** All promptable packages MUST respond to `--llm` flag:

```bash
npx your-package --llm
npx @scope/your-package --llm
```

**Expected behavior:**
- Outputs condensed getting-started guide (≤2000 lines)
- Lists all available documentation commands
- Suggests next steps for exploration
- Returns exit code 0 on success

**Detection pattern for LLMs:**
```bash
# LLMs can test if a package is promptable:
npx some-package --llm 2>&1
# If exit code 0 and output contains navigation → promptable
# If "unknown option" error → not promptable
```

**Documentation Convention:**
- `docs/INDEX.md` SHOULD be the main entry point returned by `--llm`
- Use `cli.createFullDocCommand('INDEX.md')` for the `--llm` handler
- INDEX.md should contain: overview, quick start, MCP integration, and navigation to other commands

---

## MCP Server Integration

Promptable packages can be used as **MCP (Model Context Protocol) servers** for Claude Desktop and other MCP clients.

### Configuration Format

Add to Claude Desktop config (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS, `%APPDATA%/Claude/claude_desktop_config.json` on Windows):

```json
{
  "mcpServers": {
    "your-package-docs": {
      "command": "npx",
      "args": [
        "-y",
        "your-package@latest"
      ],
      "env": {
        "MCP_MODE": "true"
      }
    }
  }
}
```

### Example: @juleswhite/promptable as MCP Server

```json
{
  "mcpServers": {
    "promptable-docs": {
      "command": "npx",
      "args": [
        "-y",
        "@juleswhite/promptable"
      ],
      "env": {
        "MCP_MODE": "true"
      }
    }
  }
}
```

### Benefits

When configured as an MCP server:
1. **Direct LLM Access** - Claude can query your documentation automatically
2. **Structured Responses** - Gets context-sized, well-formatted output
3. **Progressive Discovery** - Navigation suggestions guide exploration
4. **No Manual Copy-Paste** - Seamless integration into conversation
5. **Always Up-to-Date** - Uses latest published version

### MCP vs NPX Usage

**NPX (Direct terminal):**
```bash
npx your-package --llm
npx your-package --api
npx your-package --examples
```

**MCP (Through Claude Desktop):**
- User: "How do I use XYZ package?"
- Claude queries the MCP server automatically
- Gets structured documentation
- Presents it naturally in conversation

### Implementing MCP Support

Your promptable package automatically works as an MCP server! Just:
1. Follow the `--llm` standard
2. Create INDEX.md with overview and MCP config instructions
3. Users add your package to their MCP config
4. Done!

No additional code needed.

---

## Why Build Promptable Packages?

### The Problem

Traditional documentation has several issues for LLM-assisted development:

1. **Too Large**: Full docs exceed LLM context windows
2. **Poor Navigation**: No clear path from A → B → C
3. **Not Queryable**: Can't ask "just show me X"
4. **Static**: Doesn't adapt to user's learning path
5. **Format Mismatch**: HTML/website docs don't paste well into prompts

### The Solution

Promptable packages solve this by:

1. **Chunking intelligently**: Each command outputs a focused topic
2. **Guiding navigation**: Each output suggests next logical step
3. **Being queryable**: `npx your-package --topic` gets exactly what you need
4. **Adapting**: Users choose their own path through the knowledge
5. **Being paste-friendly**: Clean markdown/terminal output perfect for LLM prompts

### Use Cases

- 📚 **Component libraries** - Design systems, UI kits (like @majkapp/plugin-ui)
- 🎨 **Style guides** - Brand guidelines, aesthetic documentation
- 🛠️ **Developer tools** - SDK usage, API references
- 📖 **Framework docs** - Getting started guides, best practices
- 🧩 **Configuration guides** - Complex setup instructions
- 🎓 **Educational content** - Tutorials, learning paths

---

## Architecture Overview

```
your-package/
├── bin/
│   └── your-cli.js          # Main CLI executable
├── docs/
│   ├── GUIDE.md             # Primary documentation
│   ├── EXAMPLES.md          # Code examples
│   └── REFERENCE.md         # Technical reference
├── package.json             # With "bin" field
└── README.md                # Quick start
```

**Flow:**
```
User/LLM → npx your-package [command] → CLI parses → Extract section → Format output → Return
```

---

## Step-by-Step Implementation Guide

### Step 1: Create the CLI Executable

Create `bin/your-cli.js`:

```javascript
#!/usr/bin/env node

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const docsDir = join(__dirname, '..');

// ANSI color codes for pretty output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  blue: '\x1b[34m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  gray: '\x1b[90m'
};

function colorize(text, color) {
  return `${colors[color]}${text}${colors.reset}`;
}

function printHeader(title, subtitle = '') {
  console.log('\n' + colorize('═'.repeat(80), 'cyan'));
  console.log(colorize(title, 'bright'));
  if (subtitle) {
    console.log(colorize(subtitle, 'dim'));
  }
  console.log(colorize('═'.repeat(80), 'cyan') + '\n');
}

function printSection(title, content) {
  console.log(colorize(`\n▶ ${title}`, 'blue'));
  console.log(colorize('─'.repeat(80), 'gray'));
  console.log(content);
}

function readDoc(filename) {
  try {
    return readFileSync(join(docsDir, filename), 'utf-8');
  } catch (err) {
    console.error(colorize(`Error reading ${filename}: ${err.message}`, 'yellow'));
    return null;
  }
}

function extractSection(content, sectionTitle) {
  const lines = content.split('\n');
  const sectionRegex = new RegExp(`^#{1,3}\\s+${sectionTitle}`, 'i');

  let startIdx = -1;
  let endIdx = lines.length;
  let sectionLevel = 0;

  // Find section start
  for (let i = 0; i < lines.length; i++) {
    if (sectionRegex.test(lines[i])) {
      startIdx = i;
      sectionLevel = (lines[i].match(/^#+/)?.[0]?.length || 0);
      break;
    }
  }

  if (startIdx === -1) return null;

  // Find section end (next section of same or higher level)
  for (let i = startIdx + 1; i < lines.length; i++) {
    const match = lines[i].match(/^(#+)\s+/);
    if (match && match[1].length <= sectionLevel) {
      endIdx = i;
      break;
    }
  }

  return lines.slice(startIdx, endIdx).join('\n');
}

// Command handlers
function printGetStarted() {
  printHeader('🚀 Your Package - Getting Started');

  console.log(colorize('Welcome!', 'green') + ' This guide helps you get up and running.\n');

  printSection('Quick Start Path', `
  ${colorize('1.', 'yellow')} Start: ${colorize('npx your-package --get-started', 'bright')}
  ${colorize('2.', 'yellow')} Learn: ${colorize('npx your-package --basics', 'bright')}
  ${colorize('3.', 'yellow')} Build: ${colorize('npx your-package --examples', 'bright')}
  `);

  console.log(colorize('\n💡 Next:', 'yellow') + ' Run ' + colorize('npx your-package --basics', 'bright') + '\n');
}

function printHelp() {
  printHeader('📖 Help - Available Commands');

  printSection('Commands', `
  ${colorize('--help, -h', 'bright')}        Show this help
  ${colorize('--get-started', 'bright')}     Quick start (default)
  ${colorize('--basics', 'bright')}          Core concepts
  ${colorize('--examples', 'bright')}        Code examples
  ${colorize('--reference', 'bright')}       Full reference
  `);

  console.log();
}

// Main CLI router
const args = process.argv.slice(2);
const command = args[0] || '--get-started';

switch (command.toLowerCase()) {
  case '--help':
  case '-h':
    printHelp();
    break;
  case '--get-started':
    printGetStarted();
    break;
  // Add more commands...
  default:
    console.log(colorize(`Unknown command: ${command}`, 'yellow'));
    printGetStarted();
}
```

### Step 2: Configure package.json

```json
{
  "name": "your-package",
  "version": "1.0.0",
  "type": "module",
  "bin": "./bin/your-cli.js",
  "scripts": {
    "promptable": "node ./bin/your-cli.js --llm",
    "promptable:api": "node ./bin/your-cli.js --api",
    "promptable:examples": "node ./bin/your-cli.js --examples"
  },
  "files": [
    "bin",
    "docs",
    "README.md",
    "GUIDE.md"
  ],
  "keywords": [
    "promptable",
    "llm-friendly",
    "self-documenting"
  ]
}
```

**Important fields:**
- `"type": "module"` - Enable ES modules
- `"bin": "./path/to/cli.js"` - String form creates binary with package name (RECOMMENDED)
- `"scripts"` - **NEW:** Add npm run scripts for local testing and IDE integration
- `"files"` - Include docs in published package

**Why npm scripts?**
- ✅ Test locally without `npm link`
- ✅ Show up in IDE script runners
- ✅ Listed in `npm run` output
- ✅ Easy for developers to discover
- ✅ Works in monorepos immediately

**Usage:**
```bash
npm run promptable              # Local testing (no npm link!)
npm run promptable:api          # Specific command
npx your-package --llm          # Published package (for users)
```

**Bin Configuration Patterns:**

**Pattern 1: Simple (Recommended)**
```json
{
  "name": "my-package",
  "bin": "./bin/cli.js"
}
```
Result: `npx my-package` works automatically

**Pattern 2: Scoped Packages**
```json
{
  "name": "@scope/my-package",
  "bin": "./bin/cli.js"
}
```
Result: `npx @scope/my-package` works automatically

**Pattern 3: Custom Command Name**
```json
{
  "name": "my-package",
  "bin": {
    "my-custom-cmd": "./bin/cli.js"
  }
}
```
Result: `npx my-custom-cmd` (package name won't work)

**IMPORTANT:** Always use Pattern 1 or 2 (string form) for promptable packages to ensure `npx package-name --llm` works correctly!

### Step 3: Make Executable

```bash
chmod +x bin/your-cli.js
```

### Step 4: Test Locally

```bash
# Test directly
node bin/your-cli.js --help

# Test via npm link
npm link
npx your-command --help
```

---

## Integration Patterns

### Pattern 1: Standalone Documentation Package (Recommended for Libraries)

For packages that are primarily libraries (not executables), use a dedicated documentation binary:

**package.json:**
```json
{
  "name": "@scope/my-library",
  "bin": {
    "my-library": "./bin/docs-cli.js"
  }
}
```

**Usage:**
```bash
npx @scope/my-library --llm
npx @scope/my-library --colors
```

**Example:** `@majkapp/plugin-ui` - UI component library with aesthetic documentation CLI

---

### Pattern 2: Integrated Documentation (For Existing Executables)

For packages with existing CLI tools, integrate documentation as a subcommand:

**Main CLI (bin/main.js):**
```javascript
#!/usr/bin/env node

const args = process.argv.slice(2);

// Detect --llm flag (REQUIRED for promptable standard)
if (args.includes('--llm')) {
  const { showLLMGuide } = await import('./llm-docs.js');
  showLLMGuide();
  process.exit(0);
}

// Your existing CLI logic
switch (args[0]) {
  case 'build':
    // ... build logic
    break;
  case 'test':
    // ... test logic
    break;
  default:
    showHelp();
}
```

**LLM Documentation Module (bin/llm-docs.js):**
```javascript
export function showLLMGuide() {
  console.log('Getting Started with My Tool');
  console.log('Commands:');
  console.log('  --llm               This getting started guide');
  console.log('  --llm-examples      Usage examples');
  console.log('  --llm-api           API reference');
  // ... more
}
```

**Usage:**
```bash
npx your-tool build           # Normal usage
npx your-tool --llm           # LLM documentation
npx your-tool --llm-examples  # Specific docs
```

---

### Pattern 3: Package Name Aliases (Multi-access)

Provide multiple access points for different user preferences:

**package.json:**
```json
{
  "name": "@majkapp/plugin-ui",
  "bin": {
    "plugin-ui": "./bin/docs-cli.js",
    "majk-plugin-ui": "./bin/docs-cli.js",
    "majk-aesthetic": "./bin/docs-cli.js"
  }
}
```

**Benefits:**
- `npx @majkapp/plugin-ui --llm` - Package name (works automatically)
- `npx majk-plugin-ui --llm` - Scoped name without @
- `npx majk-aesthetic --llm` - Descriptive command name

**When to use:** Libraries or tools where users might not remember exact package name

---

### Pattern 4: Flag Convention (Universal Standard)

**REQUIRED:** All promptable packages must support these flags:

```bash
--llm              # Main entry point (getting started guide)
--llm-help         # List all available LLM documentation commands
```

**Optional but recommended:**
```bash
--llm-examples     # Code examples
--llm-api          # API reference
--llm-guides       # Topic-specific guides
--llm-config       # Configuration reference
```

**Implementation:**
```javascript
const llmFlags = {
  '--llm': showGettingStarted,
  '--llm-help': listAllCommands,
  '--llm-examples': showExamples,
  '--llm-api': showAPIReference
};

const arg = args.find(a => a.startsWith('--llm'));
if (arg && llmFlags[arg]) {
  llmFlags[arg]();
  process.exit(0);
}
```

---

### Choosing the Right Pattern

| Package Type | Recommended Pattern | Example |
|--------------|---------------------|---------|
| Component library | Pattern 1 (Standalone) | `@majkapp/plugin-ui` |
| CLI tool | Pattern 2 (Integrated) | `webpack --llm` |
| Framework | Pattern 2 (Integrated) | `vite --llm-config` |
| SDK | Pattern 1 (Standalone) | `@aws-sdk/client-s3` |
| Build tool | Pattern 2 (Integrated) | `rollup --llm-plugins` |

**All patterns MUST support `--llm` flag for LLM discoverability.**

---

## Design Principles

### 1. Output Size Guidelines

Target "hefty README" size per command for optimal LLM consumption:

- **Small** (< 500 lines): Overview, quick starts, summaries
- **Medium** (500-1000 lines): Concept explanations, component lists
- **Large** (1000-2000 lines): Detailed examples, full guides
- **Huge** (2000+ lines): Complete references (use sparingly)

**Why?**
- Fits comfortably in LLM context windows
- User can read without scrolling fatigue
- Focused on single topic/concept

### 2. Progressive Navigation

Each command should suggest the next logical step:

```javascript
console.log(
  colorize('\n💡 Next:', 'yellow') +
  ' Run ' +
  colorize('npx your-package --next-command', 'bright')
);
```

**Create learning paths:**
```
--get-started → --basics → --examples → --advanced → --reference
```

### 3. Structured Output Format

Use consistent formatting:

```
═══════════════════════════════════════
Header: What This Section Covers
═══════════════════════════════════════

▶ Section 1
─────────────────────────────────────
Content here...

▶ Section 2
─────────────────────────────────────
More content...

💡 Next: What to do next
```

### 4. Command Naming Convention

Use clear, predictable names:

- `--get-started` - Always the default/entry point
- `--help, -h` - Standard help
- `--topic` - Single noun for concepts
- `--topics` - Plural for lists
- `--example-name` - Specific examples
- `--full` - Complete unabridged output

### 5. Smart Section Extraction

Extract relevant markdown sections dynamically:

```javascript
function extractSection(markdown, sectionTitle) {
  // Find section by heading
  // Extract until next same-level heading
  // Return clean markdown
}
```

This allows:
- Single source of truth (markdown files)
- CLI dynamically extracts relevant parts
- No duplication between docs and CLI

---

## Advanced Patterns

### Pattern 1: Hierarchical Commands

Support nested topics:

```bash
npx your-package --components          # List all components
npx your-package --components-button   # Button component details
npx your-package --components-table    # Table component details
```

### Pattern 2: Search/Filter

Allow topic search:

```bash
npx your-package --search "authentication"
# Returns all sections mentioning authentication
```

### Pattern 3: Multiple Doc Sources

Combine multiple markdown files:

```javascript
function getContent(topic) {
  const guide = readDoc('GUIDE.md');
  const examples = readDoc('EXAMPLES.md');

  if (topic in guide) return extractSection(guide, topic);
  if (topic in examples) return extractSection(examples, topic);
}
```

### Pattern 4: Interactive Mode

Optionally support interactive CLI:

```javascript
import inquirer from 'inquirer';

async function interactive() {
  const { topic } = await inquirer.prompt([{
    type: 'list',
    name: 'topic',
    message: 'What would you like to learn about?',
    choices: ['Basics', 'Examples', 'Advanced']
  }]);

  printTopic(topic);
}
```

### Pattern 5: LLM Context Optimization

Add metadata for LLM tools:

```javascript
function printWithMetadata(content, metadata) {
  console.log('<!-- LLM_CONTEXT_START');
  console.log(JSON.stringify(metadata));
  console.log('-->');
  console.log(content);
  console.log('<!-- LLM_CONTEXT_END -->');
}

printWithMetadata(content, {
  topic: 'components',
  related: ['widgets', 'examples'],
  size: 'medium',
  next_suggested: '--examples'
});
```

---

## Testing Your Promptable Package

### Test Checklist

- [ ] All commands output valid content
- [ ] No command exceeds 2000 lines (unless --full)
- [ ] Each command suggests next step
- [ ] Help lists all available commands
- [ ] Colors render correctly in terminal
- [ ] Markdown extracts cleanly
- [ ] Section extraction handles edge cases
- [ ] Works via `npx` after publishing
- [ ] File paths resolve correctly
- [ ] Error messages are helpful

### Test Script

```bash
#!/bin/bash

echo "Testing promptable package..."

commands=(
  "--help"
  "--get-started"
  "--basics"
  "--examples"
)

for cmd in "${commands[@]}"; do
  echo "Testing: $cmd"
  node bin/your-cli.js $cmd > /dev/null
  if [ $? -eq 0 ]; then
    echo "✓ $cmd works"
  else
    echo "✗ $cmd failed"
  fi
done

echo "Done!"
```

### Line Count Check

```bash
# Ensure outputs are reasonable size
for cmd in --basics --examples --reference; do
  lines=$(node bin/your-cli.js $cmd | wc -l)
  echo "$cmd: $lines lines"
done
```

---

## Publishing Your Promptable Package

### Pre-Publish Checklist

1. **Update package.json**
   - Increment version
   - Add "promptable" keyword
   - Verify bin configuration
   - Check files array includes docs

2. **Add badges to README.md**
   ```markdown
   # Your Package

   [![npm version](https://img.shields.io/npm/v/your-package.svg)](https://www.npmjs.com/package/your-package)
   [![Promptable](https://img.shields.io/badge/LLM-Promptable-blue)](https://github.com/your-org/PROMPTABLE_PACKAGE.md)

   A promptable package for [your purpose].

   ## Quick Start

   ```bash
   npx your-package --get-started
   ```
   ```

3. **Test installation**
   ```bash
   npm pack
   npm install -g ./your-package-1.0.0.tgz
   your-command --help
   npm uninstall -g your-package
   ```

4. **Publish**
   ```bash
   npm publish --access public
   ```

### Post-Publish

1. **Test npx** (wait ~5 minutes for npm cache)
   ```bash
   npx your-package --help
   ```

2. **Update documentation**
   - Add to README: "This is a promptable package"
   - Link to this guide
   - Add usage examples

3. **Share**
   - Tweet with #PromptablePackage
   - Post to relevant communities
   - Write blog post

---

## Best Practices

### DO ✅

- **Use semantic command names** - Clear, predictable
- **Suggest next steps** - Guide the learning path
- **Extract from markdown** - Single source of truth
- **Color-code output** - Enhance readability
- **Size outputs appropriately** - ~1000 lines max (usually)
- **Test with LLMs** - Actually paste output into Claude/GPT
- **Version your CLI** - Track changes to command structure
- **Document all commands** - In --help output

### DON'T ❌

- **Output gigantic walls of text** - Respect context limits
- **Use inconsistent formatting** - Stick to your structure
- **Forget navigation cues** - Always suggest next steps
- **Hard-code docs in CLI** - Extract from markdown
- **Ignore colors** - They improve UX significantly
- **Skip testing** - Test every command thoroughly
- **Overcomplicate** - Keep commands simple and focused
- **Forget error handling** - Handle missing files gracefully

---

## Real-World Example: @majkapp/plugin-ui

The `@majkapp/plugin-ui` package implements this pattern:

```bash
# Get started
npx @majkapp/plugin-ui aesthetic --get-started

# Learn about colors
npx @majkapp/plugin-ui aesthetic --colors

# See components
npx @majkapp/plugin-ui aesthetic --components

# Build widgets
npx @majkapp/plugin-ui aesthetic --widgets

# Full reference
npx @majkapp/plugin-ui aesthetic --full
```

**Features:**
- 14 focused commands
- Progressive navigation (each suggests next step)
- Color-coded output
- Extracts from AESTHETIC.md and BUILDING_WIDGETS.md
- Sizes: 100-2000 lines per command
- Perfect for LLM consumption

**Source:** [majk-plugin-ui/bin/majk-aesthetic.js](./majk-plugin-ui/bin/majk-aesthetic.js)

---

## Advanced: LLM Tool Integration

### MCP (Model Context Protocol) Integration

Promptable packages can integrate with MCP:

```javascript
// tools.json
{
  "tools": [
    {
      "name": "get_documentation",
      "description": "Get documentation for a specific topic",
      "parameters": {
        "topic": {
          "type": "string",
          "description": "Documentation topic to retrieve"
        }
      }
    }
  ]
}
```

### OpenAI Function Calling

```javascript
const functions = [
  {
    name: "get_package_docs",
    description: "Retrieve documentation from a promptable package",
    parameters: {
      type: "object",
      properties: {
        command: {
          type: "string",
          description: "Command to execute (e.g., --colors, --examples)",
          enum: ["--colors", "--components", "--examples", "--widgets"]
        }
      },
      required: ["command"]
    }
  }
];
```

### Anthropic Tool Use

```javascript
const tools = [
  {
    name: "query_package_docs",
    description: "Query documentation from @majkapp/plugin-ui aesthetic guide",
    input_schema: {
      type: "object",
      properties: {
        topic: {
          type: "string",
          description: "Topic to query: colors, components, widgets, examples, etc.",
          enum: ["colors", "components", "widgets", "examples", "theme", "layouts"]
        }
      },
      required: ["topic"]
    }
  }
];
```

---

## Community & Standards

### Promptable Package Standard

We're establishing a standard for promptable packages:

**Requirements:**
1. ✅ Provides `npx` CLI with `--help` and `--get-started`
2. ✅ Each command outputs ≤ 2000 lines (except explicit --full)
3. ✅ Progressive navigation with next-step suggestions
4. ✅ Extracts from markdown documentation
5. ✅ Human-readable AND LLM-friendly output

**Recommended:**
- 🎨 Color-coded terminal output
- 📊 Structured sections with headers
- 🔗 Command chaining suggestions
- 📏 Size metadata in --help
- 🏷️ "promptable" npm keyword

### Badge

Add to your README:

```markdown
[![Promptable Package](https://img.shields.io/badge/LLM-Promptable-blue)](https://github.com/gaiin-platform/majk-plugins/blob/main/PROMPTABLE_PACKAGE.md)
```

### Registry

Submit your promptable package to the registry (coming soon):
- https://promptable-packages.dev (proposed)
- List of verified promptable packages
- Best practices showcase
- Community examples

---

## FAQ

### Q: How is this different from interactive CLIs?

**A:** Interactive CLIs (like `npm init`) require user input. Promptable packages are **query-based** - you specify what you want via flags, making them perfect for LLM tool use and script automation.

### Q: Why not just use README.md?

**A:** READMEs are great for GitHub, but:
- Often too long for LLM context
- No progressive navigation
- Can't query specific topics
- Not optimized for terminal output
- Can't suggest next steps dynamically

### Q: Can I use this with non-LLM users?

**A:** Absolutely! The color-coded, structured output is great for humans too. Many developers prefer `npx your-package --topic` over searching docs sites.

### Q: What about versioning?

**A:** Version your CLI just like your package. Consider:
- Adding `--version` command
- Noting CLI changes in CHANGELOG
- Keeping command names stable (add new, deprecate old)

### Q: How do I handle large reference docs?

**A:** Options:
1. Split into multiple commands (`--api-part1`, `--api-part2`)
2. Offer search: `--search "authentication"`
3. Provide `--full` for complete output with size warning
4. Link to online docs for comprehensive reference

### Q: Can I charge for promptable packages?

**A:** Yes! Consider:
- Free tier: Basic commands (--get-started, --basics)
- Paid tier: Advanced commands (--advanced, --full-reference)
- License key via environment variable
- Use npm private packages for paid content

---

## Contributing to the Standard

This is an emerging pattern. Help us refine it:

1. **Build promptable packages** - Share your implementations
2. **Provide feedback** - What works? What doesn't?
3. **Share use cases** - Where is this most valuable?
4. **Contribute tools** - CLI generators, testing tools, validators
5. **Write about it** - Blog posts, tutorials, case studies

**Discussion:** Open issues at [gaiin-platform/majk-plugins](https://github.com/gaiin-platform/majk-plugins/issues)

---

## Appendix: Full Template

See [promptable-package-template](https://github.com/gaiin-platform/promptable-package-template) for:
- Complete working example
- Copy-paste starter code
- Test suite
- Publishing workflow
- Documentation templates

---

## Resources

- **Example:** [@majkapp/plugin-ui](https://www.npmjs.com/package/@majkapp/plugin-ui)
- **Source:** [majk-plugin-ui/bin/majk-aesthetic.js](./majk-plugin-ui/bin/majk-aesthetic.js)
- **Discussion:** [GitHub Issues](https://github.com/gaiin-platform/majk-plugins/issues)
- **Template:** [promptable-package-template](https://github.com/gaiin-platform/promptable-package-template) (coming soon)

---

## License

This guide is released under MIT License. Use freely, attribute where appropriate.

---

**Built with ❤️ for the LLM-assisted development community.**

*Last updated: November 2025*
