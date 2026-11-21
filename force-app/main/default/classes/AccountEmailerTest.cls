/**
 * Tests for AccountTrigger / AccountEmailer.
 * Positive: a real-looking address queues one @future welcome email.
 * Negative: @example.com and blank emails are skipped.
 */
@IsTest
private class AccountEmailerTest {

    @IsTest
    static void newArtistQueuesWelcomeEmail() {
        Test.startTest();
        insert AmemiTestDataFactory.artist('Luna Kite', 'luna.kite@amemirecords.test');
        Assert.areEqual(1, Limits.getFutureCalls(), 'One welcome email job should be queued');
        Test.stopTest(); // runs the @future method
    }

    @IsTest
    static void exampleDomainIsSkipped() {
        Test.startTest();
        insert AmemiTestDataFactory.artist('Demo Artist', 'demo@example.com');
        Assert.areEqual(0, Limits.getFutureCalls(), '@example.com must not trigger an email');
        Test.stopTest();
    }

    @IsTest
    static void bulkInsertQueuesOneJob() {
        List<Account> artists = new List<Account>();
        for (Integer i = 0; i < 200; i++) {
            artists.add(AmemiTestDataFactory.artist('Artist ' + i, 'artist' + i + '@amemirecords.test'));
        }
        Test.startTest();
        insert artists;
        Assert.areEqual(1, Limits.getFutureCalls(), '200 artists should still use a single @future call');
        Test.stopTest();
    }

    @IsTest
    static void shouldEmailRules() {
        Assert.isTrue(AccountEmailer.shouldEmail('hello@amemirecords.test'));
        Assert.isFalse(AccountEmailer.shouldEmail('someone@EXAMPLE.com'), 'Domain check ignores case');
        Assert.isFalse(AccountEmailer.shouldEmail(''));
        Assert.isFalse(AccountEmailer.shouldEmail(null));
    }

    @IsTest
    static void welcomeEmailContent() {
        Account a = new Account(Name = 'Mori Echo', Email__c = 'mori@amemirecords.test');
        Messaging.SingleEmailMessage m = AccountEmailer.buildWelcomeEmail(a);
        Assert.areEqual('mori@amemirecords.test', m.getToAddresses()[0]);
        Assert.isTrue(m.getSubject().contains('Mori Echo'));
        Assert.areEqual('Amemi Records', m.getSenderDisplayName());
    }
}
