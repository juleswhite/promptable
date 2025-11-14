import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  blue: '\x1b[34m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  magenta: '\x1b[35m',
  red: '\x1b[31m',
  gray: '\x1b[90m'
};

export function colorize(text, color) {
  return `${colors[color] || ''}${text}${colors.reset}`;
}

export function printHeader(title, subtitle) {
  console.log(colorize('═'.repeat(80), 'cyan'));
  console.log(colorize(title, 'bright'));
  if (subtitle) {
    console.log(colorize(subtitle, 'dim'));
  }
  console.log(colorize('═'.repeat(80), 'cyan') + '\n');
}

export function printSection(title, content) {
  console.log(colorize(`\n▶ ${title}`, 'blue'));
  console.log(colorize('─'.repeat(80), 'gray'));
  if (content) {
    console.log(content);
  }
}

export function printNextStep(message, command) {
  console.log(
    colorize('\n💡 Next Step:', 'yellow') +
    ' ' + message + ' ' +
    colorize(command, 'bright') + '\n'
  );
}

export function readMarkdown(docsDir, filename) {
  try {
    return readFileSync(join(docsDir, filename), 'utf-8');
  } catch (err) {
    console.error(colorize(`Error reading ${filename}: ${err.message}`, 'red'));
    return null;
  }
}

export function extractSection(content, sectionTitle) {
  if (!content) return null;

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

export class PromptableCLI {
  constructor(config = {}) {
    this.config = {
      title: config.title || 'Documentation',
      subtitle: config.subtitle || '',
      docsDir: config.docsDir || process.cwd(),
      packageCommand: config.packageCommand || 'npx your-package',
      ...config
    };

    this.commands = new Map();
    this.aliases = new Map();
  }

  addCommand(name, handler, options = {}) {
    this.commands.set(name, {
      handler,
      description: options.description || '',
      aliases: options.aliases || []
    });

    // Register aliases
    for (const alias of (options.aliases || [])) {
      this.aliases.set(alias, name);
    }

    return this;
  }

  getCommand(name) {
    return this.commands.get(name) || this.commands.get(this.aliases.get(name));
  }

  printCommandList() {
    printSection('📖 Available Commands', '');

    for (const [name, cmd] of this.commands) {
      const aliasList = cmd.aliases.length > 0
        ? `, ${cmd.aliases.join(', ')}`
        : '';
      console.log(
        `  ${colorize(name + aliasList, 'bright').padEnd(50)} ${cmd.description}`
      );
    }
  }

  run(args = process.argv.slice(2)) {
    const commandName = args[0] || '--llm';
    const cmd = this.getCommand(commandName);

    if (!cmd) {
      console.log(colorize(`Unknown command: ${commandName}`, 'yellow'));
      console.log(colorize('Run with --help to see available commands\n', 'gray'));
      const defaultCmd = this.getCommand('--llm');
      if (defaultCmd) {
        defaultCmd.handler(this);
      }
      return;
    }

    cmd.handler(this);
  }

  // Helper method to create standard help command
  createHelpCommand() {
    return (cli) => {
      printHeader(cli.config.title + ' - Help', 'All available commands');
      cli.printCommandList();
      printNextStep('Run', `${cli.config.packageCommand} --llm`);
    };
  }

  // Helper method to create standard getting started command
  createGetStartedCommand(sections) {
    return (cli) => {
      printHeader(cli.config.title, cli.config.subtitle);

      for (const section of sections) {
        printSection(section.title, section.content);
      }

      cli.printCommandList();

      if (sections.nextStep) {
        printNextStep(sections.nextStep.message, sections.nextStep.command);
      }
    };
  }

  // Helper method to create markdown section command
  createMarkdownCommand(filename, sectionTitle, nextStep) {
    return (cli) => {
      printHeader(cli.config.title);

      const content = readMarkdown(cli.config.docsDir, filename);
      if (!content) return;

      const section = extractSection(content, sectionTitle);
      if (section) {
        console.log(section);
      } else {
        console.log(colorize(`Section "${sectionTitle}" not found in ${filename}`, 'yellow'));
      }

      if (nextStep) {
        printNextStep(nextStep.message, nextStep.command);
      }
    };
  }

  // Helper method to output full markdown file
  createFullDocCommand(filename) {
    return (cli) => {
      const content = readMarkdown(cli.config.docsDir, filename);
      if (content) {
        console.log(content);
      }
    };
  }
}

// Quick setup function for simple use cases
export function createPromptable(config) {
  return new PromptableCLI(config);
}

// Export utilities
export { colors };
