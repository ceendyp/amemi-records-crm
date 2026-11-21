/**
 * Amemi CRM - welcome email for new Artists.
 *
 * The trigger collects the new Account Ids and hands them to a @future method,
 * so sending email never slows down or blocks the save.
 *
 * Addresses ending in @example.com are skipped: they belong to the fictional
 * demo data and would only use up the org's daily email limit.
 */
public with sharing class AccountEmailer {

    public static final String SKIPPED_DOMAIN = '@example.com';
    public static final String SENDER_NAME = 'Amemi Records';

    public static void queueWelcomeEmails(List<Account> artists) {
        Set<Id> artistIds = new Set<Id>();
        for (Account artist : artists) {
            if (shouldEmail(artist.Email__c)) {
                artistIds.add(artist.Id);
            }
        }
        // A @future method cannot be called from another @future or batch job.
        if (artistIds.isEmpty() || System.isFuture() || System.isBatch()) {
            return;
        }
        sendWelcomeEmails(artistIds);
    }

    @TestVisible
    private static Boolean shouldEmail(String email) {
        return String.isNotBlank(email) && !email.toLowerCase().endsWith(SKIPPED_DOMAIN);
    }

    @future
    public static void sendWelcomeEmails(Set<Id> artistIds) {
        List<Messaging.SingleEmailMessage> messages = new List<Messaging.SingleEmailMessage>();
        for (Account artist : [SELECT Id, Name, Email__c FROM Account WHERE Id IN :artistIds]) {
            if (!shouldEmail(artist.Email__c)) {
                continue;
            }
            messages.add(buildWelcomeEmail(artist));
        }
        if (messages.isEmpty()) {
            return;
        }
        try {
            // allOrNone = false: one bad address does not stop the others.
            Messaging.sendEmail(messages, false);
        } catch (Exception e) {
            // Most likely the daily email limit. The Account is already saved, so just log it.
            System.debug(LoggingLevel.WARN, 'Amemi welcome email not sent: ' + e.getMessage());
        }
    }

    @TestVisible
    private static Messaging.SingleEmailMessage buildWelcomeEmail(Account artist) {
        Messaging.SingleEmailMessage message = new Messaging.SingleEmailMessage();
        message.setToAddresses(new List<String>{ artist.Email__c });
        message.setSenderDisplayName(SENDER_NAME);
        message.setSubject('Welcome to Amemi Records, ' + artist.Name + '!');
        message.setPlainTextBody(
            'Hi ' + artist.Name + ',\n\n' +
            'Welcome to the Amemi Records family! Your artist profile is now set up in our CRM.\n' +
            'Our team will contact you soon about your first studio booking.\n\n' +
            'Warm regards,\nAmemi Records'
        );
        message.setSaveAsActivity(false);
        return message;
    }
}
