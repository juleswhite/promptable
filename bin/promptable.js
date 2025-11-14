#!/usr/bin/env node

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import {
  createPromptable,
  printHeader,
  printSection,
  printNextStep,
  colorize
} from '../lib/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const docsDir = join(__dirname, '..', 'docs');

const cli = createPromptable({
  title: '📦 Promptable Package Framework',
  subtitle: 'Build self-documenting, LLM-friendly npm packages',
  docsDir,
  packageCommand: 'npx @juleswhite/promptable'
});

// --llm (default entry point) - reads from INDEX.md by convention
cli.addCommand('--llm', cli.createFullDocCommand('INDEX.md'), {
  description: 'Getting started with promptable packages (default)',
  aliases: ['--get-started', '--start']
});

// --help
cli.addCommand('--help', cli.createHelpCommand(), {
  description: 'Show all available commands',
  aliases: ['-h']
});

// --mcp (MCP Server Integration)
cli.addCommand('--mcp', cli.createMarkdownCommand(
  'INDEX.md',
  'MCP Server Integration',
  {
    message: 'Learn the --llm standard:',
    command: 'npx @juleswhite/promptable --standard'
  }
), {
  description: 'MCP server integration for Claude Desktop',
  aliases: ['--mcp-server', '--claude']
});

// --standard (LLM Discovery Convention section)
cli.addCommand('--standard', cli.createMarkdownCommand(
  'PROMPTABLE_PACKAGE.md',
  'LLM Discovery Convention',
  {
    message: 'Learn integration patterns:',
    command: 'npx @juleswhite/promptable --patterns'
  }
), {
  description: 'The --llm flag standard for LLM discoverability',
  aliases: ['--convention', '--discovery']
});

// --patterns (Integration Patterns section)
cli.addCommand('--patterns', cli.createMarkdownCommand(
  'PROMPTABLE_PACKAGE.md',
  'Integration Patterns',
  {
    message: 'See implementation guide:',
    command: 'npx @juleswhite/promptable --guide'
  }
), {
  description: 'Four integration patterns for different package types',
  aliases: ['--integration']
});

// --guide (Step-by-Step Implementation)
cli.addCommand('--guide', cli.createMarkdownCommand(
  'PROMPTABLE_PACKAGE.md',
  'Step-by-Step Implementation Guide',
  {
    message: 'Learn design principles:',
    command: 'npx @juleswhite/promptable --principles'
  }
), {
  description: 'Step-by-step guide to building a promptable package',
  aliases: ['--implementation', '--howto']
});

// --principles (Design Principles)
cli.addCommand('--principles', cli.createMarkdownCommand(
  'PROMPTABLE_PACKAGE.md',
  'Design Principles',
  {
    message: 'View framework API:',
    command: 'npx @juleswhite/promptable --api'
  }
), {
  description: 'Design principles for promptable packages',
  aliases: ['--design']
});

// --api (Framework API reference)
cli.addCommand('--api', (cli) => {
  printHeader('📚 Promptable Framework API Reference');

  printSection('🔧 Core Functions', `
  ${colorize('createPromptable(config)', 'bright')}
    Creates a new PromptableCLI instance

    ${colorize('config:', 'yellow')}
      - title: string         Main title for headers
      - subtitle: string      Subtitle for headers
      - docsDir: string       Path to markdown docs
      - packageCommand: string  Base command for navigation

  ${colorize('PromptableCLI Methods:', 'bright')}
    ${colorize('.addCommand(name, handler, options)', 'cyan')}
      - name: string          Command name (e.g., '--colors')
      - handler: Function     Command handler (cli) => {}
      - options.description   Command description
      - options.aliases       Array of alias strings

    ${colorize('.run(args)', 'cyan')}
      Execute CLI with args (default: process.argv.slice(2))

    ${colorize('.getCommand(name)', 'cyan')}
      Get command by name or alias

    ${colorize('.printCommandList()', 'cyan')}
      Print all available commands
  `);

  printSection('🎨 Helper Functions', `
  ${colorize('printHeader(title, subtitle)', 'bright')}
    Print colored header with separator lines

  ${colorize('printSection(title, content)', 'bright')}
    Print section with colored title and separator

  ${colorize('printNextStep(message, command)', 'bright')}
    Print next step suggestion with highlighted command

  ${colorize('colorize(text, color)', 'bright')}
    Colorize text with ANSI codes
    Colors: cyan, blue, green, yellow, magenta, red, gray, bright, dim

  ${colorize('readMarkdown(docsDir, filename)', 'bright')}
    Read markdown file from docs directory

  ${colorize('extractSection(content, sectionTitle)', 'bright')}
    Extract section from markdown content by heading
  `);

  printSection('🔨 Command Builders', `
  ${colorize('.createHelpCommand()', 'bright')}
    Creates standard help command

  ${colorize('.createGetStartedCommand(sections)', 'bright')}
    Creates standard getting started command

  ${colorize('.createMarkdownCommand(filename, section, nextStep)', 'bright')}
    Creates command that extracts markdown section

  ${colorize('.createFullDocCommand(filename)', 'bright')}
    Creates command that outputs entire markdown file
  `);

  printSection('📝 Example Usage', `
  ${colorize('import', 'magenta')} { createPromptable } ${colorize('from', 'magenta')} ${colorize('"@juleswhite/promptable"', 'green')};

  ${colorize('const', 'magenta')} cli = createPromptable({
    title: ${colorize('"My Package"', 'green')},
    subtitle: ${colorize('"Package description"', 'green')},
    docsDir: ${colorize('"/path/to/docs"', 'green')},
    packageCommand: ${colorize('"npx my-package"', 'green')}
  });

  cli.addCommand(${colorize('"--llm"', 'green')}, (cli) => {
    ${colorize('// Custom handler', 'gray')}
    printHeader(cli.config.title);
    cli.printCommandList();
  }, {
    description: ${colorize('"Getting started"', 'green')},
    aliases: [${colorize('"--start"', 'green')}]
  });

  cli.addCommand(${colorize('"--help"', 'green')}, cli.createHelpCommand(), {
    description: ${colorize('"Show help"', 'green')}
  });

  cli.run();
  `);

  printNextStep('See complete example:', 'npx @juleswhite/promptable --example');
}, {
  description: 'Framework API reference and usage',
  aliases: ['--reference', '--docs']
});

// --example (Complete example)
cli.addCommand('--example', (cli) => {
  printHeader('📝 Complete Example: Building a Promptable Package');

  printSection('📁 Project Structure', `
  my-package/
  ├── bin/
  │   └── cli.js              # Main executable
  ├── lib/
  │   └── index.js            # Your package code
  ├── docs/
  │   └── GUIDE.md            # Documentation
  ├── package.json
  └── README.md
  `);

  printSection('📦 package.json', `
  {
    ${colorize('"name"', 'cyan')}: ${colorize('"my-package"', 'green')},
    ${colorize('"type"', 'cyan')}: ${colorize('"module"', 'green')},
    ${colorize('"bin"', 'cyan')}: {
      ${colorize('"my-package"', 'cyan')}: ${colorize('"./bin/cli.js"', 'green')}
    },
    ${colorize('"files"', 'cyan')}: [${colorize('"bin"', 'green')}, ${colorize('"lib"', 'green')}, ${colorize('"docs"', 'green')}],
    ${colorize('"dependencies"', 'cyan')}: {
      ${colorize('"@juleswhite/promptable"', 'cyan')}: ${colorize('"^1.0.0"', 'green')}
    }
  }
  `);

  printSection('🔧 bin/cli.js', `
  ${colorize('#!/usr/bin/env node', 'gray')}

  ${colorize('import', 'magenta')} { createPromptable } ${colorize('from', 'magenta')} ${colorize('"@juleswhite/promptable"', 'green')};
  ${colorize('import', 'magenta')} { fileURLToPath } ${colorize('from', 'magenta')} ${colorize('"url"', 'green')};
  ${colorize('import', 'magenta')} { dirname, join } ${colorize('from', 'magenta')} ${colorize('"path"', 'green')};

  ${colorize('const', 'magenta')} __filename = fileURLToPath(${colorize('import', 'magenta')}.meta.url);
  ${colorize('const', 'magenta')} __dirname = dirname(__filename);
  ${colorize('const', 'magenta')} docsDir = join(__dirname, ${colorize('"../docs"', 'green')});

  ${colorize('const', 'magenta')} cli = createPromptable({
    title: ${colorize('"My Package"', 'green')},
    subtitle: ${colorize('"A great package"', 'green')},
    docsDir,
    packageCommand: ${colorize('"npx my-package"', 'green')}
  });

  ${colorize('// Add --llm command (required)', 'gray')}
  cli.addCommand(${colorize('"--llm"', 'green')}, (cli) => {
    printHeader(cli.config.title, cli.config.subtitle);
    cli.printCommandList();
  }, {
    description: ${colorize('"Getting started"', 'green')},
    aliases: [${colorize('"--start"', 'green')}]
  });

  ${colorize('// Add help command', 'gray')}
  cli.addCommand(${colorize('"--help"', 'green')}, cli.createHelpCommand());

  ${colorize('// Add markdown-based commands', 'gray')}
  cli.addCommand(${colorize('"--guide"', 'green')},
    cli.createMarkdownCommand(${colorize('"GUIDE.md"', 'green')}, ${colorize('"Getting Started"', 'green')}),
    { description: ${colorize('"Usage guide"', 'green')} }
  );

  ${colorize('// Run the CLI', 'gray')}
  cli.run();
  `);

  printSection('🚀 Usage', `
  ${colorize('# Make executable', 'gray')}
  chmod +x bin/cli.js

  ${colorize('# Test locally', 'gray')}
  npm link
  npx my-package --llm

  ${colorize('# Publish', 'gray')}
  npm publish
  `);

  printNextStep('View full specification:', 'npx @juleswhite/promptable --full');
}, {
  description: 'Complete example of a promptable package',
  aliases: ['--demo']
});

// --why (Why section from guide)
cli.addCommand('--why', cli.createMarkdownCommand(
  'PROMPTABLE_PACKAGE.md',
  'Why Build Promptable Packages',
  {
    message: 'Learn the standard:',
    command: 'npx @juleswhite/promptable --standard'
  }
), {
  description: 'Why build promptable packages',
  aliases: ['--rationale']
});

// --testing
cli.addCommand('--testing', cli.createMarkdownCommand(
  'PROMPTABLE_PACKAGE.md',
  'Testing Your Promptable Package',
  {
    message: 'Learn about publishing:',
    command: 'npx @juleswhite/promptable --publishing'
  }
), {
  description: 'How to test your promptable package',
  aliases: ['--test']
});

// --publishing
cli.addCommand('--publishing', cli.createMarkdownCommand(
  'PROMPTABLE_PACKAGE.md',
  'Publishing to npm',
  {
    message: 'See best practices:',
    command: 'npx @juleswhite/promptable --best-practices'
  }
), {
  description: 'How to publish to npm',
  aliases: ['--publish']
});

// --best-practices
cli.addCommand('--best-practices', cli.createMarkdownCommand(
  'PROMPTABLE_PACKAGE.md',
  'Best Practices',
  {
    message: 'View complete guide:',
    command: 'npx @juleswhite/promptable --full'
  }
), {
  description: 'Best practices for promptable packages',
  aliases: ['--practices']
});

// --full (complete documentation)
cli.addCommand('--full', cli.createFullDocCommand('PROMPTABLE_PACKAGE.md'), {
  description: 'Complete promptable package specification (large)',
  aliases: ['--all', '--complete']
});

// Run the CLI
cli.run();
