/**
 * Negative and positive tests for every Amemi CRM validation rule,
 * plus the "Bypass Validation for Data Migration" custom permission.
 */
@IsTest
private class ValidationRulesTest {

    private static String firstError(Database.SaveResult sr) {
        return sr.isSuccess() ? '' : sr.getErrors()[0].getMessage();
    }

    // ---------- Artist (Account) ----------

    @IsTest
    static void phoneMustBeTwelveDigits() {
        Account bad = AmemiTestDataFactory.artist('Phone Short', 'short@example.com');
        bad.Phone = '08123456789'; // 11 digits
        Database.SaveResult sr = Database.insert(bad, false);
        Assert.isTrue(firstError(sr).contains('12 digits'), firstError(sr));

        Account letters = AmemiTestDataFactory.artist('Phone Letters', 'letters@example.com');
        letters.Phone = '0812345678ab';
        Assert.isFalse(Database.insert(letters, false).isSuccess(), 'Letters are not allowed');

        Account good = AmemiTestDataFactory.artist('Phone Ok', 'ok@example.com');
        good.Phone = '081234567890';
        Assert.isTrue(Database.insert(good, false).isSuccess(), '12 digits is valid');
    }

    @IsTest
    static void contractStartCannotBeInFuture() {
        Account a = AmemiTestDataFactory.artist('Future Contract', 'future@example.com');
        a.Contract_Start_Date__c = Date.today().addDays(5);
        Assert.isTrue(firstError(Database.insert(a, false)).contains('future'));
    }

    @IsTest
    static void contractEndMustBeAfterStart() {
        Account a = AmemiTestDataFactory.artist('Backwards Contract', 'back@example.com');
        a.Contract_Start_Date__c = Date.today().addDays(-10);
        a.Contract_End_Date__c = Date.today().addDays(-20);
        Assert.isTrue(firstError(Database.insert(a, false)).contains('End Date'));
    }

    @IsTest
    static void activeArtistNeedsEmail() {
        Account a = new Account(Name = 'No Email', Status__c = 'Active');
        Assert.isTrue(firstError(Database.insert(a, false)).contains('email'));
        Account inactive = new Account(Name = 'Retired Act', Status__c = 'Inactive');
        Assert.isTrue(Database.insert(inactive, false).isSuccess(), 'Inactive artists may have no email');
    }

    // ---------- Booking ----------

    private static Id artistId() {
        Account a = AmemiTestDataFactory.artist('Booking Rules Artist', 'rules@example.com');
        insert a;
        return a.Id;
    }

    @IsTest
    static void studioDateCannotBeInPast() {
        Booking__c b = AmemiTestDataFactory.booking(artistId(), Date.today().addDays(-1), 10, 12, 'Vocal Booth');
        Assert.isTrue(firstError(Database.insert(b, false)).contains('past'));
    }

    @IsTest
    static void newBookingMustBePending() {
        Booking__c b = AmemiTestDataFactory.booking(artistId(), Date.today().addDays(2), 10, 12, 'Vocal Booth');
        b.Booking_Status__c = 'Approved';
        Assert.isTrue(firstError(Database.insert(b, false)).contains('Pending'));
    }

    @IsTest
    static void endTimeMustBeAfterStartTime() {
        Booking__c b = AmemiTestDataFactory.booking(artistId(), Date.today().addDays(2), 12, 10, 'Vocal Booth');
        Assert.isTrue(firstError(Database.insert(b, false)).contains('End Time'));
    }

    @IsTest
    static void sessionDurationMustBePositive() {
        Song__c song = AmemiTestDataFactory.insertSong('Zero Minutes');
        Recording_Session__c rs = AmemiTestDataFactory.session(song.Id, null);
        rs.Session_Duration__c = 0;
        Assert.isTrue(firstError(Database.insert(rs, false)).contains('greater than 0'));
    }

    // ---------- Data migration bypass ----------

    @IsTest
    static void bypassPermissionAllowsHistoricalBookings() {
        Id artist = artistId();
        User admin = new User(Id = UserInfo.getUserId());
        PermissionSet ps = [SELECT Id FROM PermissionSet WHERE Name = 'Data_Migration_Bypass'];
        // Setup object (PermissionSetAssignment) in its own runAs block to avoid MIXED_DML_OPERATION.
        System.runAs(admin) {
            insert new PermissionSetAssignment(AssigneeId = admin.Id, PermissionSetId = ps.Id);
        }

        System.runAs(admin) {
            Booking__c old = AmemiTestDataFactory.booking(artist, Date.today().addDays(-30), 10, 12, 'Live Room');
            old.Booking_Status__c = 'Completed';
            Assert.isTrue(Database.insert(old, false).isSuccess(), 'Migration user can load a past, completed booking');
        }
    }
}
