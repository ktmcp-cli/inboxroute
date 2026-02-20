import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { getConfig, setConfig, isConfigured } from './config.js';
import {
  listCampaigns,
  getCampaign,
  createCampaign,
  sendCampaign,
  listContacts,
  addContact,
  getStats
} from './api.js';

const program = new Command();

// ============================================================
// Helpers
// ============================================================

function printSuccess(message) {
  console.log(chalk.green('✓') + ' ' + message);
}

function printError(message) {
  console.error(chalk.red('✗') + ' ' + message);
}

function printTable(data, columns) {
  if (!data || data.length === 0) {
    console.log(chalk.yellow('No results found.'));
    return;
  }

  const widths = {};
  columns.forEach(col => {
    widths[col.key] = col.label.length;
    data.forEach(row => {
      const val = String(col.format ? col.format(row[col.key], row) : (row[col.key] ?? ''));
      if (val.length > widths[col.key]) widths[col.key] = val.length;
    });
    widths[col.key] = Math.min(widths[col.key], 40);
  });

  const header = columns.map(col => col.label.padEnd(widths[col.key])).join('  ');
  console.log(chalk.bold(chalk.cyan(header)));
  console.log(chalk.dim('─'.repeat(header.length)));

  data.forEach(row => {
    const line = columns.map(col => {
      const val = String(col.format ? col.format(row[col.key], row) : (row[col.key] ?? ''));
      return val.substring(0, widths[col.key]).padEnd(widths[col.key]);
    }).join('  ');
    console.log(line);
  });

  console.log(chalk.dim(`\n${data.length} result(s)`));
}

function printJson(data) {
  console.log(JSON.stringify(data, null, 2));
}

async function withSpinner(message, fn) {
  const spinner = ora(message).start();
  try {
    const result = await fn();
    spinner.stop();
    return result;
  } catch (error) {
    spinner.stop();
    throw error;
  }
}

function requireAuth() {
  if (!isConfigured()) {
    printError('API key not configured.');
    console.log('\nRun the following to configure:');
    console.log(chalk.cyan('  mailsquad config set --api-key YOUR_API_KEY'));
    console.log('\nGet your API key at: https://mailsquad.com/');
    process.exit(1);
  }
}

// ============================================================
// Program metadata
// ============================================================

program
  .name('mailsquad')
  .description(chalk.bold('Mailsquad CLI') + ' - Email marketing from your terminal')
  .version('1.0.0');

// ============================================================
// CONFIG
// ============================================================

const configCmd = program.command('config').description('Manage CLI configuration');

configCmd
  .command('set')
  .description('Set configuration values')
  .option('--api-key <key>', 'Mailsquad API key')
  .option('--base-url <url>', 'API base URL (default: https://api.mailsquad.com)')
  .action((options) => {
    if (options.apiKey) {
      setConfig('apiKey', options.apiKey);
      printSuccess('API key set');
    }
    if (options.baseUrl) {
      setConfig('baseUrl', options.baseUrl);
      printSuccess('Base URL set to: ' + options.baseUrl);
    }
    if (!options.apiKey && !options.baseUrl) {
      printError('No options provided. Use --api-key or --base-url');
    }
  });

configCmd
  .command('show')
  .description('Show current configuration')
  .action(() => {
    const apiKey = getConfig('apiKey');
    const baseUrl = getConfig('baseUrl');
    console.log(chalk.bold('\nMailsquad CLI Configuration\n'));
    console.log('API Key:  ', apiKey ? chalk.green(apiKey.substring(0, 6) + '...' + apiKey.slice(-4)) : chalk.red('not set'));
    console.log('Base URL: ', baseUrl ? chalk.cyan(baseUrl) : chalk.dim('https://api.mailsquad.com (default)'));
    console.log('');
  });

// ============================================================
// CAMPAIGNS
// ============================================================

const campaignsCmd = program.command('campaigns').description('Manage email campaigns');

campaignsCmd
  .command('list')
  .description('List all campaigns')
  .option('--status <status>', 'Filter by status (draft/scheduled/sent)')
  .option('--limit <n>', 'Limit results')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();

    try {
      const params = {};
      if (options.status) params.status = options.status;
      if (options.limit) params.limit = options.limit;

      const data = await withSpinner('Fetching campaigns...', () => listCampaigns(params));

      if (options.json) {
        printJson(data);
        return;
      }

      const campaigns = data.campaigns || data || [];
      if (!Array.isArray(campaigns)) {
        printError('Unexpected API response format');
        return;
      }

      printTable(campaigns, [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Campaign Name' },
        { key: 'status', label: 'Status', format: (v) => {
          if (v === 'sent') return chalk.green(v);
          if (v === 'scheduled') return chalk.yellow(v);
          return chalk.gray(v);
        }},
        { key: 'created_at', label: 'Created', format: (v) => v ? new Date(v).toLocaleDateString() : '' }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

campaignsCmd
  .command('get <id>')
  .description('Get campaign details')
  .option('--json', 'Output as JSON')
  .action(async (id, options) => {
    requireAuth();

    try {
      const data = await withSpinner(`Fetching campaign ${id}...`, () => getCampaign(id));

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nCampaign Details\n'));
      console.log('ID:       ', chalk.cyan(data.id));
      console.log('Name:     ', chalk.bold(data.name));
      console.log('Subject:  ', data.subject || chalk.dim('(no subject)'));
      console.log('Status:   ', data.status === 'sent' ? chalk.green(data.status) : chalk.yellow(data.status));
      console.log('Created:  ', data.created_at ? new Date(data.created_at).toLocaleString() : '');
      if (data.sent_at) {
        console.log('Sent:     ', new Date(data.sent_at).toLocaleString());
      }
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

campaignsCmd
  .command('create')
  .description('Create a new campaign')
  .requiredOption('--name <name>', 'Campaign name')
  .requiredOption('--subject <subject>', 'Email subject')
  .option('--from <email>', 'From email address')
  .option('--html <html>', 'HTML content')
  .option('--text <text>', 'Plain text content')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();

    try {
      const campaignData = {
        name: options.name,
        subject: options.subject
      };
      if (options.from) campaignData.from = options.from;
      if (options.html) campaignData.html = options.html;
      if (options.text) campaignData.text = options.text;

      const data = await withSpinner('Creating campaign...', () => createCampaign(campaignData));

      if (options.json) {
        printJson(data);
        return;
      }

      printSuccess(`Campaign created: ${data.id || data.campaign_id}`);
      console.log('Name:    ', chalk.cyan(data.name || options.name));
      console.log('Subject: ', data.subject || options.subject);
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

campaignsCmd
  .command('send <id>')
  .description('Send a campaign')
  .option('--schedule <date>', 'Schedule for later (ISO 8601 date)')
  .option('--json', 'Output as JSON')
  .action(async (id, options) => {
    requireAuth();

    try {
      const params = {};
      if (options.schedule) params.scheduled_at = options.schedule;

      const data = await withSpinner(`Sending campaign ${id}...`, () => sendCampaign(id, params));

      if (options.json) {
        printJson(data);
        return;
      }

      if (options.schedule) {
        printSuccess(`Campaign scheduled for: ${options.schedule}`);
      } else {
        printSuccess('Campaign sent successfully');
      }
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// CONTACTS
// ============================================================

const contactsCmd = program.command('contacts').description('Manage email contacts');

contactsCmd
  .command('list')
  .description('List all contacts')
  .option('--list <list>', 'Filter by list ID')
  .option('--limit <n>', 'Limit results')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();

    try {
      const params = {};
      if (options.list) params.list = options.list;
      if (options.limit) params.limit = options.limit;

      const data = await withSpinner('Fetching contacts...', () => listContacts(params));

      if (options.json) {
        printJson(data);
        return;
      }

      const contacts = data.contacts || data || [];
      if (!Array.isArray(contacts)) {
        printError('Unexpected API response format');
        return;
      }

      printTable(contacts, [
        { key: 'id', label: 'ID' },
        { key: 'email', label: 'Email' },
        { key: 'name', label: 'Name' },
        { key: 'status', label: 'Status', format: (v) => {
          if (v === 'subscribed') return chalk.green(v);
          if (v === 'unsubscribed') return chalk.red(v);
          return chalk.gray(v);
        }},
        { key: 'created_at', label: 'Added', format: (v) => v ? new Date(v).toLocaleDateString() : '' }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

contactsCmd
  .command('add')
  .description('Add a new contact')
  .requiredOption('--email <email>', 'Contact email')
  .option('--name <name>', 'Contact name')
  .option('--list <list>', 'List ID to add to')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();

    try {
      const contactData = {
        email: options.email
      };
      if (options.name) contactData.name = options.name;
      if (options.list) contactData.list_id = options.list;

      const data = await withSpinner('Adding contact...', () => addContact(contactData));

      if (options.json) {
        printJson(data);
        return;
      }

      printSuccess(`Contact added: ${options.email}`);
      if (data.id) console.log('ID: ', chalk.cyan(data.id));
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// STATS
// ============================================================

program
  .command('stats [campaignId]')
  .description('Get campaign statistics')
  .option('--json', 'Output as JSON')
  .action(async (campaignId, options) => {
    requireAuth();

    try {
      const data = await withSpinner(
        campaignId ? `Fetching stats for campaign ${campaignId}...` : 'Fetching overall stats...',
        () => getStats(campaignId)
      );

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nCampaign Statistics\n'));
      if (campaignId) {
        console.log('Campaign ID: ', chalk.cyan(campaignId));
      }
      console.log('Sent:        ', chalk.cyan(data.sent || 0));
      console.log('Delivered:   ', chalk.green(data.delivered || 0));
      console.log('Opens:       ', chalk.yellow(data.opens || 0));
      console.log('Clicks:      ', chalk.magenta(data.clicks || 0));
      console.log('Bounces:     ', chalk.red(data.bounces || 0));
      if (data.open_rate !== undefined) {
        console.log('Open Rate:   ', (data.open_rate * 100).toFixed(2) + '%');
      }
      if (data.click_rate !== undefined) {
        console.log('Click Rate:  ', (data.click_rate * 100).toFixed(2) + '%');
      }
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// Parse
// ============================================================

program.parse(process.argv);

if (process.argv.length <= 2) {
  program.help();
}
