/**
 * Amemi CRM - send a welcome email to every new Artist (Account).
 * Logic lives in AccountEmailer.
 */
trigger AccountTrigger on Account (after insert) {
    AccountEmailer.queueWelcomeEmails(Trigger.new);
}
