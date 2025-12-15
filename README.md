# Automated Business Email Outreach Platform

An automated TypeScript/Node.js platform that searches for businesses without websites (but with email addresses) using SerpAPI, sends outreach emails via Nodemailer, and generates detailed JSON reports.

## Features

- 🔍 **Business Search**: Uses SerpAPI to find local businesses by location and keywords
- 📧 **Email Automation**: Sends personalized outreach emails using Nodemailer
- 📊 **Report Generation**: Creates detailed JSON reports with search results and email status
- 🎯 **Smart Filtering**: Automatically filters businesses with email addresses but no websites
- ⚡ **Rate Limiting**: Built-in delays between emails to avoid spam filters
- 🔒 **Secure Configuration**: Environment variables for sensitive credentials

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- SerpAPI account and API key ([Get one here](https://serpapi.com/))
- SMTP email account (Gmail, Outlook, or custom SMTP server)

## Installation

1. Clone or navigate to the project directory:
   ```bash
   cd automated_job_search
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory (copy from `.env.example` if available):
   ```bash
   cp .env.example .env
   ```

4. Configure your `.env` file with your credentials:
   ```env
   # SerpAPI Configuration
   SERPAPI_KEY=your_serpapi_key_here

   # SMTP Configuration
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_email@gmail.com
   SMTP_PASS=your_app_password_here
   EMAIL_FROM=your_email@gmail.com

   # Search Configuration (optional)
   DEFAULT_SEARCH_LOCATION=New York, NY
   DEFAULT_SEARCH_KEYWORDS=local business
   ```

## Configuration

### SerpAPI Setup

1. Sign up for a SerpAPI account at [serpapi.com](https://serpapi.com/)
2. Get your API key from the dashboard
3. Add it to your `.env` file as `SERPAPI_KEY`

### Email Setup

#### Gmail Setup

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a password for "Mail"
3. Use the app password as `SMTP_PASS` in your `.env`

#### Custom SMTP Setup

Configure these variables in your `.env`:
- `SMTP_HOST`: Your SMTP server hostname
- `SMTP_PORT`: SMTP port (usually 587 for TLS, 465 for SSL)
- `SMTP_USER`: Your SMTP username
- `SMTP_PASS`: Your SMTP password
- `EMAIL_FROM`: The email address to send from

## Usage

### Build the Project

Compile TypeScript to JavaScript:
```bash
npm run build
```

### Run the Application

#### Basic Usage

Run with default settings (uses environment variables for search):
```bash
npm start
```

Or use the development mode (runs TypeScript directly):
```bash
npm run dev
```

#### Advanced Usage

You can pass command line arguments:
```bash
npm start "plumbers" "New York, NY" 10
```

Arguments:
1. **Query/Keywords**: Search keywords (e.g., "plumbers", "restaurants")
2. **Location**: Location to search in (e.g., "New York, NY", "Los Angeles, CA")
3. **Limit**: Maximum number of businesses to process (default: 20)

#### Example Commands

```bash
# Search for plumbers in New York (limit 10)
npm start "plumbers" "New York, NY" 10

# Search for restaurants in Los Angeles (limit 20)
npm start "restaurants" "Los Angeles, CA" 20

# Search with default settings from .env
npm start
```

## Project Structure

```
automated_job_search/
├── src/
│   ├── config.ts              # Configuration management
│   ├── index.ts               # Main entry point
│   ├── services/
│   │   ├── serpapi.ts        # SerpAPI search service
│   │   ├── email.ts          # Nodemailer email service
│   │   └── report.ts         # JSON report generator
│   ├── types/
│   │   └── business.ts       # TypeScript interfaces
│   └── templates/
│       └── email-template.ts  # Email template handler
├── reports/                   # Generated JSON reports
├── dist/                      # Compiled JavaScript (after build)
├── .env                       # Environment variables (not in git)
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Report Format

Reports are saved in the `reports/` directory with timestamped filenames:
- Format: `report_YYYY-MM-DD_HH-MM-SS.json`

Example report structure:
```json
{
  "searchQuery": "plumbers in New York, NY",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "totalBusinessesFound": 10,
  "businessesWithEmailNoWebsite": 5,
  "emailsSent": 5,
  "emailsFailed": 0,
  "businesses": [
    {
      "name": "ABC Plumbing",
      "email": "contact@abcplumbing.com",
      "phone": "+1-555-1234",
      "address": "123 Main St, New York, NY",
      "website": null,
      "hasWebsite": false,
      "emailSent": true,
      "emailSentAt": "2024-01-15T10:30:15.000Z",
      "emailStatus": "success"
    }
  ]
}
```

## Customization

### Email Template

Edit `src/templates/email-template.ts` to customize the email content. The template function receives a `Business` object and can personalize the email accordingly.

### Search Parameters

Modify search behavior in `src/services/serpapi.ts`. You can adjust:
- Search engine type
- Result filtering logic
- Data extraction methods

### Email Rate Limiting

Adjust the delay between emails in the main orchestrator (`src/index.ts`) or pass it as an option.

## Error Handling

The application includes comprehensive error handling for:
- API rate limits and retries
- Invalid email addresses
- SMTP connection failures
- File system errors for reports
- Missing environment variables

## Troubleshooting

### "Missing required environment variable" Error

Ensure all required variables are set in your `.env` file. Check `src/config.ts` for required variables.

### Email Sending Fails

1. Verify SMTP credentials are correct
2. For Gmail, ensure you're using an App Password (not your regular password)
3. Check if your SMTP server requires specific ports or security settings
4. Verify network/firewall settings allow SMTP connections

### No Businesses Found

1. Check your SerpAPI key is valid and has credits
2. Try different search keywords or locations
3. Review SerpAPI rate limits and quotas
4. Check the console output for specific error messages

### SerpAPI Errors

1. Verify your API key is correct and active
2. Check your SerpAPI account for available credits
3. Review SerpAPI documentation for query format requirements

## Development

### Scripts

- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run the compiled JavaScript
- `npm run dev` - Run TypeScript directly with ts-node
- `npm run clean` - Remove compiled files

### Adding Features

1. Business search logic: `src/services/serpapi.ts`
2. Email functionality: `src/services/email.ts`
3. Report generation: `src/services/report.ts`
4. Main workflow: `src/index.ts`

## License

MIT

## Disclaimer

- Always comply with email marketing regulations (CAN-SPAM, GDPR, etc.)
- Respect rate limits and terms of service for all APIs
- Ensure you have permission to send emails to recipients
- Use responsibly and ethically

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review error messages in the console
3. Verify all configuration settings
4. Check API service status and documentation

