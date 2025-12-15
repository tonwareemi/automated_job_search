import { searchBusinesses, filterBusinessesWithEmailNoWebsite } from './services/serpapi';
import { verifyEmailConnection, sendEmailsToBusinesses } from './services/email';
import { generateReportData, saveReport } from './services/report';
import { Business, SearchParams } from './types/business';
import { config } from './config';

interface RunOptions {
  query?: string;
  location?: string;
  limit?: number;
  sendEmails?: boolean;
  delayBetweenEmails?: number;
}

/**
 * Main function to orchestrate the entire process
 */
async function run(options: RunOptions = {}): Promise<void> {
  console.log('=== Automated Business Email Outreach Platform ===\n');

  try {
    // Parse command line arguments or use defaults
    const query = options.query || process.argv[2] || config.search.defaultKeywords;
    const location = options.location || process.argv[3] || config.search.defaultLocation;
    const limit = options.limit || parseInt(process.argv[4] || '20', 10);
    const shouldSendEmails = options.sendEmails !== undefined ? options.sendEmails : true;
    const delayBetweenEmails = options.delayBetweenEmails || 2000;

    console.log(`Search Query: ${query}`);
    console.log(`Location: ${location}`);
    console.log(`Limit: ${limit} businesses\n`);

    // Step 1: Verify email connection
    if (shouldSendEmails) {
      console.log('Verifying email connection...');
      const emailReady = await verifyEmailConnection();
      if (!emailReady) {
        console.error('Email service is not available. Exiting...');
        process.exit(1);
      }
      console.log('');
    }

    // Step 2: Search for businesses
    console.log('Searching for businesses using SerpAPI...');
    const searchParams: SearchParams = {
      query,
      location,
      limit,
    };

    let allBusinesses: Business[] = [];
    try {
      allBusinesses = await searchBusinesses(searchParams);
      console.log(`Found ${allBusinesses.length} businesses\n`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`Error searching businesses: ${errorMessage}`);
      throw error;
    }

    if (allBusinesses.length === 0) {
      console.log('No businesses found. Exiting...');
      return;
    }

    // Step 3: Filter businesses with email but no website
    console.log('Filtering businesses with email but no website...');
    const filteredBusinesses = filterBusinessesWithEmailNoWebsite(allBusinesses);
    console.log(`Found ${filteredBusinesses.length} businesses with email but no website\n`);

    if (filteredBusinesses.length === 0) {
      console.log('No businesses match the criteria (email but no website).');
      console.log('Generating report with all found businesses...\n');
    }

    // Step 4: Send emails
    let businessesAfterEmail: Business[] = filteredBusinesses.length > 0 ? filteredBusinesses : allBusinesses;
    
    if (shouldSendEmails && filteredBusinesses.length > 0) {
      console.log(`Sending emails to ${filteredBusinesses.length} businesses...`);
      console.log(`Delay between emails: ${delayBetweenEmails}ms\n`);
      
      try {
        businessesAfterEmail = await sendEmailsToBusinesses(
          filteredBusinesses,
          delayBetweenEmails
        );
        console.log('\nEmail sending completed!\n');
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error(`Error sending emails: ${errorMessage}`);
        // Continue to generate report even if emails fail
      }
    } else if (!shouldSendEmails) {
      console.log('Skipping email sending (disabled)\n');
    }

    // Step 5: Generate and save report
    console.log('Generating report...');
    const searchQueryString = location ? `${query} in ${location}` : query;
    const reportData = generateReportData(
      searchQueryString,
      allBusinesses,
      businessesAfterEmail
    );

    try {
      const reportPath = await saveReport(reportData);
      console.log('\n=== Summary ===');
      console.log(`Total businesses found: ${reportData.totalBusinessesFound}`);
      console.log(`Businesses with email (no website): ${reportData.businessesWithEmailNoWebsite}`);
      if (shouldSendEmails) {
        console.log(`Emails sent successfully: ${reportData.emailsSent}`);
        console.log(`Emails failed: ${reportData.emailsFailed}`);
      }
      console.log(`\nReport saved to: ${reportPath}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`Error generating report: ${errorMessage}`);
      throw error;
    }

    console.log('\n=== Process completed successfully ===');
  } catch (error) {
    console.error('\n=== Error occurred ===');
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(errorMessage);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (error) => {
  console.error('Unhandled promise rejection:', error);
  process.exit(1);
});

// Run if this file is executed directly
if (require.main === module) {
  run().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

export { run };

