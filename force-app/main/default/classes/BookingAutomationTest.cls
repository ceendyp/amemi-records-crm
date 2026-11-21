/**
 * Tests for the two Booking flows:
 *  - Prevent Double Booking (before-save, custom error)
 *  - Complete Booking After Session (after-save on Recording Session)
 * Includes positive and negative cases.
 */
@IsTest
private class BookingAutomationTest {

    private static Date tomorrow() {
        return Date.today().addDays(1);
    }

    @TestSetup
    static void setup() {
        Account a = AmemiTestDataFactory.artist('Studio Tester', 'studio@example.com');
        insert a;
        insert AmemiTestDataFactory.booking(a.Id, tomorrow(), 10, 12, 'Vocal Booth');
    }

    private static Id artistId() {
        return [SELECT Id FROM Account WHERE Name = 'Studio Tester'].Id;
    }

    // ---------- Prevent Double Booking ----------

    @IsTest
    static void overlappingBookingIsBlocked() {
        Booking__c clash = AmemiTestDataFactory.booking(artistId(), tomorrow(), 11, 13, 'Vocal Booth');
        Test.startTest();
        Database.SaveResult sr = Database.insert(clash, false);
        Test.stopTest();
        Assert.isFalse(sr.isSuccess(), '11:00-13:00 overlaps 10:00-12:00 in the same room');
        Assert.isTrue(sr.getErrors()[0].getMessage().contains('Double booking'), sr.getErrors()[0].getMessage());
    }

    @IsTest
    static void backToBackBookingIsAllowed() {
        Booking__c next = AmemiTestDataFactory.booking(artistId(), tomorrow(), 12, 14, 'Vocal Booth');
        Test.startTest();
        insert next;
        Test.stopTest();
        Assert.areEqual(2, [SELECT COUNT() FROM Booking__c]);
    }

    @IsTest
    static void sameTimeOtherRoomIsAllowed() {
        Booking__c other = AmemiTestDataFactory.booking(artistId(), tomorrow(), 10, 12, 'Live Room');
        Test.startTest();
        insert other;
        Test.stopTest();
        Assert.areEqual(2, [SELECT COUNT() FROM Booking__c]);
    }

    @IsTest
    static void cancelledBookingDoesNotBlock() {
        Booking__c existing = [SELECT Id FROM Booking__c LIMIT 1];
        existing.Booking_Status__c = 'Cancelled';
        update existing;
        Booking__c replacement = AmemiTestDataFactory.booking(artistId(), tomorrow(), 10, 12, 'Vocal Booth');
        Test.startTest();
        insert replacement;
        Test.stopTest();
        Assert.areEqual(2, [SELECT COUNT() FROM Booking__c]);
    }

    @IsTest
    static void movingIntoTakenSlotIsBlocked() {
        Booking__c later = AmemiTestDataFactory.booking(artistId(), tomorrow(), 15, 17, 'Vocal Booth');
        insert later;
        later.Start_Time__c = Time.newInstance(9, 0, 0, 0);
        later.End_Time__c = Time.newInstance(11, 0, 0, 0);
        Test.startTest();
        Database.SaveResult sr = Database.update(later, false);
        Test.stopTest();
        Assert.isFalse(sr.isSuccess(), 'Editing a booking into a taken slot must also be blocked');
    }

    // ---------- Complete Booking After Session ----------

    @IsTest
    static void completedSessionCompletesBooking() {
        Booking__c b = [SELECT Id FROM Booking__c LIMIT 1];
        Song__c song = AmemiTestDataFactory.insertSong('Glass Garden');
        Recording_Session__c rs = AmemiTestDataFactory.session(song.Id, b.Id);
        insert rs;

        Test.startTest();
        rs.Session_Status__c = 'Completed';
        update rs;
        Test.stopTest();

        Assert.areEqual('Completed', [SELECT Booking_Status__c FROM Booking__c WHERE Id = :b.Id].Booking_Status__c);
    }

    @IsTest
    static void cancelledBookingStaysCancelled() {
        Booking__c b = [SELECT Id FROM Booking__c LIMIT 1];
        b.Booking_Status__c = 'Cancelled';
        update b;
        Song__c song = AmemiTestDataFactory.insertSong('Paper Moon');
        Recording_Session__c rs = AmemiTestDataFactory.session(song.Id, b.Id);
        rs.Session_Status__c = 'Completed';

        Test.startTest();
        insert rs;
        Test.stopTest();

        Assert.areEqual('Cancelled', [SELECT Booking_Status__c FROM Booking__c WHERE Id = :b.Id].Booking_Status__c);
    }
}
